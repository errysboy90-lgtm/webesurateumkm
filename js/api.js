/**
 * API Client Module
 * Main HTTP client wrapper with request/response interceptors, error handling, and retry logic
 *
 * Usage:
 *   import api from './api.js';
 *   const response = await api.get('/api/surat_masuk');
 *   const created = await api.post('/api/surat_masuk', { nomor: '001/SM/2024' });
 *   const updated = await api.put('/api/surat_masuk/1', { status: 'processed' });
 *   await api.delete('/api/surat_masuk/1');
 */

import { config } from './config.js';

class APIClient {
  constructor(baseURL, options = {}) {
    this.baseURL = baseURL;
    this.defaultTimeout = options.timeout || config.API_OPTIONS.REQUEST_TIMEOUT;
    this.retryAttempts = options.retryAttempts || config.API_OPTIONS.RETRY_ATTEMPTS;
    this.retryDelay = options.retryDelay || config.API_OPTIONS.RETRY_DELAY;

    // Token management
    this.token = this.getStoredToken();
    this.refreshToken = this.getStoredRefreshToken();

    // Interceptors
    this.interceptors = {
      request: [],
      response: [],
      error: [],
    };

    // Global error handlers
    this.errorHandlers = new Map();

    // Request queue for handling concurrent requests
    this.requestQueue = [];
    this.isRefreshing = false;
  }

  /**
   * Store token in localStorage
   */
  setToken(token, refreshToken = null) {
    this.token = token;
    localStorage.setItem(config.STORAGE_KEYS.AUTH_TOKEN, token);

    if (refreshToken) {
      this.refreshToken = refreshToken;
      localStorage.setItem(config.STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    }
  }

  /**
   * Get stored auth token
   */
  getStoredToken() {
    return localStorage.getItem(config.STORAGE_KEYS.AUTH_TOKEN) || null;
  }

  /**
   * Get stored refresh token
   */
  getStoredRefreshToken() {
    return localStorage.getItem(config.STORAGE_KEYS.REFRESH_TOKEN) || null;
  }

  /**
   * Clear authentication tokens
   */
  clearTokens() {
    this.token = null;
    this.refreshToken = null;
    localStorage.removeItem(config.STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(config.STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(config.STORAGE_KEYS.USER_DATA);
    localStorage.removeItem(config.STORAGE_KEYS.SESSION_ID);
  }

  /**
   * Register a request interceptor
   * Interceptor receives (config) and must return modified config or throw to cancel
   */
  addRequestInterceptor(interceptor) {
    this.interceptors.request.push(interceptor);
    return () => {
      const index = this.interceptors.request.indexOf(interceptor);
      if (index > -1) this.interceptors.request.splice(index, 1);
    };
  }

  /**
   * Register a response interceptor
   * Interceptor receives (response) and must return modified response or throw to handle error
   */
  addResponseInterceptor(interceptor) {
    this.interceptors.response.push(interceptor);
    return () => {
      const index = this.interceptors.response.indexOf(interceptor);
      if (index > -1) this.interceptors.response.splice(index, 1);
    };
  }

  /**
   * Register an error interceptor
   * Interceptor receives (error) and must return recovered response or rethrow
   */
  addErrorInterceptor(interceptor) {
    this.interceptors.error.push(interceptor);
    return () => {
      const index = this.interceptors.error.indexOf(interceptor);
      if (index > -1) this.interceptors.error.splice(index, 1);
    };
  }

  /**
   * Register a handler for specific HTTP status codes
   * Example: api.onError(401, () => redirectToLogin())
   */
  onError(statusCode, handler) {
    this.errorHandlers.set(statusCode, handler);
    return () => this.errorHandlers.delete(statusCode);
  }

  /**
   * Build request URL with query parameters if GET request
   */
  buildURL(endpoint, params = null) {
    const url = new URL(endpoint, this.baseURL);

    if (params && typeof params === 'object') {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          url.searchParams.append(key, value);
        }
      });
    }

    return url.toString();
  }

  /**
   * Build request config with headers and options
   */
  buildRequestConfig(options = {}) {
    const config = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      timeout: options.timeout || this.defaultTimeout,
    };

    // Add authentication header if token exists
    if (this.token) {
      config.headers['Authorization'] = `Bearer ${this.token}`;
    }

    // Add body for POST, PUT, PATCH
    if (options.body && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
      config.body = typeof options.body === 'string'
        ? options.body
        : JSON.stringify(options.body);
    }

    return config;
  }

  /**
   * Execute request with retry logic and exponential backoff
   */
  async executeRequest(url, config, attempt = 1) {
    try {
      // Run request interceptors
      let finalConfig = config;
      for (const interceptor of this.interceptors.request) {
        finalConfig = await interceptor(finalConfig);
      }

      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), finalConfig.timeout);

      try {
        const response = await fetch(url, {
          ...finalConfig,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Parse response
        const contentType = response.headers.get('content-type');
        let responseData;

        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
        } else if (contentType && contentType.includes('text')) {
          responseData = await response.text();
        } else {
          responseData = response;
        }

        // Check for HTTP errors
        if (!response.ok) {
          const error = new APIError(
            responseData?.message || config.ERROR_MESSAGES[response.status] || 'HTTP Error',
            response.status,
            responseData
          );

          // Run error interceptors
          for (const interceptor of this.interceptors.error) {
            try {
              return await interceptor(error);
            } catch (e) {
              // If interceptor re-throws, continue to next interceptor
              if (e === error) continue;
              throw e;
            }
          }

          throw error;
        }

        // Run response interceptors
        let finalResponse = { status: response.status, data: responseData };
        for (const interceptor of this.interceptors.response) {
          finalResponse = await interceptor(finalResponse);
        }

        return finalResponse.data;
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    } catch (error) {
      // Handle specific error types
      if (error instanceof APIError) {
        // Call registered error handler for this status code
        const handler = this.errorHandlers.get(error.statusCode);
        if (handler) {
          handler(error);
        }

        // Handle unauthorized (401) - trigger token refresh
        if (error.statusCode === 401) {
          return this.handleUnauthorized(url, config, attempt);
        }

        throw error;
      }

      // Handle network/timeout errors
      if (error.name === 'AbortError') {
        const error = new APIError(
          config.ERROR_MESSAGES.TIMEOUT_ERROR,
          0
        );
        throw error;
      }

      if (error instanceof TypeError) {
        const error = new APIError(
          config.ERROR_MESSAGES.NETWORK_ERROR,
          0
        );
        throw error;
      }

      // Retry logic for network/server errors (5xx)
      if (attempt < this.retryAttempts && this.shouldRetry(error)) {
        const delay = Math.min(
          this.retryDelay * Math.pow(2, attempt - 1),
          config.API_OPTIONS.MAX_RETRY_DELAY
        );

        await new Promise(resolve => setTimeout(resolve, delay));
        return this.executeRequest(url, config, attempt + 1);
      }

      throw error;
    }
  }

  /**
   * Determine if request should be retried
   */
  shouldRetry(error) {
    if (error instanceof APIError) {
      // Retry on 5xx server errors, 408 timeout, 429 rate limit
      return [408, 429, 500, 502, 503, 504].includes(error.statusCode);
    }
    // Retry on network errors
    return error.name === 'TypeError' || error.message.includes('network');
  }

  /**
   * Handle 401 unauthorized - attempt token refresh
   */
  async handleUnauthorized(url, config, attempt) {
    // If already refreshing, queue this request
    if (this.isRefreshing) {
      return new Promise((resolve, reject) => {
        this.requestQueue.push({ resolve, reject, url, config, attempt });
      });
    }

    // Attempt to refresh token
    this.isRefreshing = true;

    try {
      if (this.refreshToken) {
        const refreshConfig = this.buildRequestConfig({
          method: 'POST',
          body: { refresh_token: this.refreshToken },
        });

        const newTokenData = await this.executeRequest(
          this.buildURL(config.ENDPOINTS.auth.refresh),
          refreshConfig,
          1
        );

        this.setToken(newTokenData.token, newTokenData.refresh_token);

        // Retry original request with new token
        const retryConfig = this.buildRequestConfig(config);
        this.isRefreshing = false;

        // Process queued requests
        this.requestQueue.forEach(item => {
          this.executeRequest(item.url, item.config, item.attempt)
            .then(item.resolve)
            .catch(item.reject);
        });
        this.requestQueue = [];

        return this.executeRequest(url, retryConfig, attempt);
      }
    } catch (error) {
      // Token refresh failed - clear tokens and redirect to login
      this.clearTokens();
      this.isRefreshing = false;
      this.requestQueue = [];

      // Trigger 401 handler
      const handler = this.errorHandlers.get(401);
      if (handler) {
        handler(new APIError(config.ERROR_MESSAGES.UNAUTHORIZED, 401));
      }

      throw new APIError(config.ERROR_MESSAGES.UNAUTHORIZED, 401);
    }
  }

  /**
   * HTTP Methods
   */

  async get(endpoint, params = null, options = {}) {
    const url = this.buildURL(endpoint, params);
    const requestConfig = this.buildRequestConfig({
      method: 'GET',
      ...options,
    });
    return this.executeRequest(url, requestConfig);
  }

  async post(endpoint, data = null, options = {}) {
    const url = this.buildURL(endpoint);
    const requestConfig = this.buildRequestConfig({
      method: 'POST',
      body: data,
      ...options,
    });
    return this.executeRequest(url, requestConfig);
  }

  async put(endpoint, data = null, options = {}) {
    const url = this.buildURL(endpoint);
    const requestConfig = this.buildRequestConfig({
      method: 'PUT',
      body: data,
      ...options,
    });
    return this.executeRequest(url, requestConfig);
  }

  async patch(endpoint, data = null, options = {}) {
    const url = this.buildURL(endpoint);
    const requestConfig = this.buildRequestConfig({
      method: 'PATCH',
      body: data,
      ...options,
    });
    return this.executeRequest(url, requestConfig);
  }

  async delete(endpoint, options = {}) {
    const url = this.buildURL(endpoint);
    const requestConfig = this.buildRequestConfig({
      method: 'DELETE',
      ...options,
    });
    return this.executeRequest(url, requestConfig);
  }

  /**
   * Batch operations - send multiple requests and wait for all
   */
  async batch(requests) {
    return Promise.all(requests.map(req => {
      return this[req.method.toLowerCase()](req.endpoint, req.data, req.options);
    }));
  }

  /**
   * File upload with chunking support for large files
   */
  async uploadFile(endpoint, file, options = {}) {
    const { onProgress, chunkSize = config.API_OPTIONS.CHUNK_SIZE } = options;

    // Validate file size
    if (file.size > config.API_OPTIONS.MAX_FILE_SIZE) {
      throw new APIError(config.ERROR_MESSAGES.FILE_TOO_LARGE, 413);
    }

    // For small files, upload directly
    if (file.size <= chunkSize) {
      const formData = new FormData();
      formData.append('file', file);

      const url = this.buildURL(endpoint);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.defaultTimeout);

      try {
        const headers = {};
        if (this.token) {
          headers['Authorization'] = `Bearer ${this.token}`;
        }

        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: formData,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new APIError('File upload failed', response.status);
        }

        return await response.json();
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    }

    // For large files, upload in chunks
    const chunks = Math.ceil(file.size / chunkSize);
    const uploadId = Date.now().toString();

    for (let i = 0; i < chunks; i++) {
      const start = i * chunkSize;
      const end = Math.min(start + chunkSize, file.size);
      const chunk = file.slice(start, end);

      const formData = new FormData();
      formData.append('file', chunk);
      formData.append('uploadId', uploadId);
      formData.append('chunkIndex', i);
      formData.append('totalChunks', chunks);
      formData.append('filename', file.name);

      const url = this.buildURL(endpoint);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.defaultTimeout);

      try {
        const headers = {};
        if (this.token) {
          headers['Authorization'] = `Bearer ${this.token}`;
        }

        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: formData,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new APIError(`Chunk ${i + 1} upload failed`, response.status);
        }

        // Call progress callback
        if (onProgress) {
          onProgress({
            loaded: end,
            total: file.size,
            percent: Math.round((end / file.size) * 100),
          });
        }
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    }

    return { uploadId, chunks, filename: file.name };
  }
}

/**
 * Custom API Error class
 */
class APIError extends Error {
  constructor(message, statusCode, responseData = null) {
    super(message);
    this.name = 'APIError';
    this.statusCode = statusCode;
    this.responseData = responseData;
  }
}

// Create singleton instance
const api = new APIClient(config.API_BASE_URL);

// Export both the class and singleton instance
export { APIClient, APIError };
export default api;
