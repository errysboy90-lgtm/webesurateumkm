/**
 * Authentication Module
 * Handles login, logout, session management, permission checks, and token refresh
 *
 * Usage:
 *   import auth from './auth.js';
 *   await auth.login(email, password);
 *   auth.logout();
 *   if (auth.isAuthenticated()) { ... }
 *   if (auth.hasPermission('view_surat_masuk')) { ... }
 */

import api from './api.js';
import { config } from './config.js';

class AuthManager {
  constructor() {
    this.user = this.getStoredUser();
    this.sessionId = localStorage.getItem(config.STORAGE_KEYS.SESSION_ID) || null;
    this.onAuthChange = new Set(); // Callbacks for auth state changes
    this.onPermissionDenied = new Set(); // Callbacks for permission denied
  }

  /**
   * Login with email and password
   */
  async login(email, password) {
    try {
      const response = await api.post(config.ENDPOINTS.auth.login, {
        email,
        password,
      });

      // Store tokens and user data
      api.setToken(response.token, response.refresh_token);
      this.user = response.user;
      this.sessionId = response.session_id;

      localStorage.setItem(config.STORAGE_KEYS.USER_DATA, JSON.stringify(response.user));
      localStorage.setItem(config.STORAGE_KEYS.SESSION_ID, response.session_id);

      // Notify listeners
      this.notifyAuthChange();

      return response;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * Logout - clear tokens and user data
   */
  async logout() {
    try {
      // Notify backend of logout
      await api.post(config.ENDPOINTS.auth.logout, {
        session_id: this.sessionId,
      }).catch(() => {
        // Continue logout even if backend call fails
      });
    } finally {
      api.clearTokens();
      this.user = null;
      this.sessionId = null;
      localStorage.removeItem(config.STORAGE_KEYS.USER_DATA);
      localStorage.removeItem(config.STORAGE_KEYS.SESSION_ID);

      // Notify listeners
      this.notifyAuthChange();
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!api.token && !!this.user;
  }

  /**
   * Check if session is still valid
   */
  async verifySession() {
    try {
      const response = await api.get(config.ENDPOINTS.auth.verify);
      return response.valid === true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get current user data
   */
  getCurrentUser() {
    return this.user;
  }

  /**
   * Get user's role
   */
  getUserRole() {
    return this.user?.role || null;
  }

  /**
   * Get user's ID
   */
  getUserId() {
    return this.user?.id || null;
  }

  /**
   * Get user's permissions
   */
  getUserPermissions() {
    return this.user?.permissions || [];
  }

  /**
   * Check if user has specific permission
   */
  hasPermission(permission) {
    if (!this.isAuthenticated()) return false;

    const permissions = this.getUserPermissions();
    return Array.isArray(permissions) && permissions.includes(permission);
  }

  /**
   * Check if user has any of multiple permissions
   */
  hasAnyPermission(permissions) {
    if (!this.isAuthenticated()) return false;
    return permissions.some(perm => this.hasPermission(perm));
  }

  /**
   * Check if user has all of multiple permissions
   */
  hasAllPermissions(permissions) {
    if (!this.isAuthenticated()) return false;
    return permissions.every(perm => this.hasPermission(perm));
  }

  /**
   * Check if user has specific role
   */
  hasRole(role) {
    if (!this.isAuthenticated()) return false;
    return this.getUserRole() === role;
  }

  /**
   * Check if user is admin
   */
  isAdmin() {
    return this.hasRole('admin');
  }

  /**
   * Check if user can access resource (guard)
   */
  canAccess(requiredPermission) {
    const hasAccess = this.hasPermission(requiredPermission);

    if (!hasAccess) {
      // Notify listeners of permission denial
      this.notifyPermissionDenied(requiredPermission);
    }

    return hasAccess;
  }

  /**
   * Redirect to login page if not authenticated
   */
  redirectToLoginIfNeeded(loginPageUrl = '/login.html') {
    if (!this.isAuthenticated()) {
      window.location.href = loginPageUrl;
      return true;
    }
    return false;
  }

  /**
   * Store user data in localStorage
   */
  getStoredUser() {
    try {
      const stored = localStorage.getItem(config.STORAGE_KEYS.USER_DATA);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to parse stored user data:', error);
      return null;
    }
  }

  /**
   * Register callback for auth state changes
   */
  onAuthStateChange(callback) {
    this.onAuthChange.add(callback);

    // Return unsubscribe function
    return () => {
      this.onAuthChange.delete(callback);
    };
  }

  /**
   * Register callback for permission denied
   */
  onPermissionDeniedCallback(callback) {
    this.onPermissionDenied.add(callback);

    // Return unsubscribe function
    return () => {
      this.onPermissionDenied.delete(callback);
    };
  }

  /**
   * Notify listeners of auth change
   */
  notifyAuthChange() {
    this.onAuthChange.forEach(callback => {
      try {
        callback(this.isAuthenticated(), this.user);
      } catch (error) {
        console.error('Error in auth change callback:', error);
      }
    });

    // Dispatch custom event for other modules
    window.dispatchEvent(new CustomEvent('auth-state-changed', {
      detail: { authenticated: this.isAuthenticated(), user: this.user },
    }));
  }

  /**
   * Notify listeners of permission denied
   */
  notifyPermissionDenied(permission) {
    this.onPermissionDenied.forEach(callback => {
      try {
        callback(permission);
      } catch (error) {
        console.error('Error in permission denied callback:', error);
      }
    });

    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('permission-denied', {
      detail: { permission },
    }));
  }

  /**
   * Update user profile
   */
  async updateProfile(profileData) {
    try {
      const response = await api.put(
        config.ENDPOINTS.users.update.replace(':id', this.getUserId()),
        profileData
      );

      this.user = response.user || { ...this.user, ...profileData };
      localStorage.setItem(config.STORAGE_KEYS.USER_DATA, JSON.stringify(this.user));

      this.notifyAuthChange();
      return response;
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  }

  /**
   * Change password
   */
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await api.post(
        config.ENDPOINTS.users.changePassword.replace(':id', this.getUserId()),
        { current_password: currentPassword, new_password: newPassword }
      );

      return response;
    } catch (error) {
      console.error('Failed to change password:', error);
      throw error;
    }
  }
}

// Create singleton instance
const auth = new AuthManager();

// Set up 401 handler to logout on unauthorized
api.onError(401, () => {
  auth.logout();
});

// Set up response interceptor to refresh user data on successful requests
api.addResponseInterceptor(async (response) => {
  // Update user data if it's in the response
  if (response.data?.user) {
    auth.user = response.data.user;
    localStorage.setItem(config.STORAGE_KEYS.USER_DATA, JSON.stringify(auth.user));
  }
  return response;
});

export default auth;
export { AuthManager };
