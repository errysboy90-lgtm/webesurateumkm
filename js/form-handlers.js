/**
 * Form Handlers Module
 * Generic form submission handler with validation, loading state, and error handling
 *
 * Usage:
 *   import { handleFormSubmit } from './form-handlers.js';
 *
 *   const form = document.getElementById('form-tambah-surat');
 *   handleFormSubmit(form, {
 *     endpoint: '/api/surat_masuk',
 *     method: 'POST',
 *     validate: (formData) => {
 *       if (!formData.nomor) return 'Nomor surat harus diisi';
 *       return null;
 *     },
 *     onSuccess: (response) => {
 *       uiState.showToast('Surat berhasil ditambah', 'success');
 *       setTimeout(() => window.location.href = '/surat_masuk_list_view.html', 1500);
 *     },
 *     onError: (error) => {
 *       console.error('Error:', error);
 *     },
 *   });
 */

import api from './api.js';
import auth from './auth.js';
import { uiState } from './ui-state.js';
import { config } from './config.js';

/**
 * Parse form data into an object, handling checkboxes, radios, and files
 */
function getFormData(formElement) {
  const formData = new FormData(formElement);
  const data = {};

  // Process FormData entries
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      // Store files separately
      if (!data._files) data._files = {};
      data._files[key] = value;
    } else {
      // Handle multiple values for the same key (checkboxes)
      if (data[key] !== undefined) {
        if (Array.isArray(data[key])) {
          data[key].push(value);
        } else {
          data[key] = [data[key], value];
        }
      } else {
        data[key] = value;
      }
    }
  }

  return data;
}

/**
 * Validate form using HTML5 validation and custom validator
 */
function validateForm(formElement, customValidator = null) {
  const errors = [];

  // Check HTML5 validation
  const inputs = formElement.querySelectorAll('input, textarea, select');
  inputs.forEach(input => {
    if (!input.checkValidity()) {
      errors.push({
        field: input.name || input.id,
        message: input.validationMessage || 'Field tidak valid',
      });
    }
  });

  // Run custom validator if provided
  if (customValidator) {
    try {
      const formData = getFormData(formElement);
      const customError = customValidator(formData);

      if (customError) {
        if (typeof customError === 'string') {
          errors.push({ field: 'form', message: customError });
        } else if (Array.isArray(customError)) {
          errors.push(...customError);
        } else {
          errors.push(customError);
        }
      }
    } catch (error) {
      console.error('Custom validator error:', error);
      errors.push({ field: 'form', message: 'Validasi gagal' });
    }
  }

  return errors;
}

/**
 * Display form validation errors
 */
function displayValidationErrors(formElement, errors) {
  // Clear previous errors
  uiState.clearAllFieldErrors();

  errors.forEach(error => {
    if (error.field === 'form') {
      // Show general form error as toast
      uiState.showToast(error.message, 'error', 5000);
    } else {
      // Show field-level error
      const fieldElement = formElement.querySelector(
        `[name="${error.field}"], [id="${error.field}"]`
      );

      if (fieldElement) {
        uiState.showFieldError(
          `[name="${error.field}"], [id="${error.field}"]`,
          error.message
        );
      } else {
        // Fallback to toast if field not found
        uiState.showToast(error.message, 'warning', 5000);
      }
    }
  });
}

/**
 * Handle file uploads in form
 */
async function handleFileUploads(files, endpoint) {
  const uploadedFiles = {};

  for (const [fieldName, file] of Object.entries(files)) {
    try {
      // Show loading for file upload
      uiState.showLoadingOverlay(`Mengunggah ${file.name}...`);

      const result = await api.uploadFile(endpoint, file, {
        onProgress: (progress) => {
          uiState.showLoadingOverlay(
            `Mengunggah ${file.name}... ${progress.percent}%`
          );
        },
      });

      uploadedFiles[fieldName] = result;
    } catch (error) {
      uiState.hideLoadingOverlay();
      throw new Error(`Gagal mengunggah ${file.name}: ${error.message}`);
    }
  }

  uiState.hideLoadingOverlay();
  return uploadedFiles;
}

/**
 * Main form submission handler
 */
function handleFormSubmit(formElement, options = {}) {
  const {
    endpoint,
    method = 'POST',
    validate = null,
    transformData = null,
    fileUploadEndpoint = null,
    onSuccess = null,
    onError = null,
    onValidationError = null,
    redirectOnSuccess = null,
    redirectDelay = 1500,
    clearFormOnSuccess = true,
    disableButton = true,
  } = options;

  if (!endpoint) {
    console.error('handleFormSubmit: endpoint is required');
    return;
  }

  // Find submit button
  const submitButton = formElement.querySelector('button[type="submit"]');
  const originalButtonText = submitButton ? submitButton.textContent : null;

  /**
   * Form submit handler
   */
  const submitHandler = async (event) => {
    event.preventDefault();

    // Check authentication
    if (!auth.isAuthenticated()) {
      uiState.showToast(config.ERROR_MESSAGES.UNAUTHORIZED, 'error');
      auth.redirectToLoginIfNeeded();
      return;
    }

    // Validate form
    const validationErrors = validateForm(formElement, validate);
    if (validationErrors.length > 0) {
      displayValidationErrors(formElement, validationErrors);

      if (onValidationError) {
        onValidationError(validationErrors);
      }

      return;
    }

    // Clear previous errors
    uiState.clearAllFieldErrors();

    // Show loading state
    uiState.showLoadingOverlay('Memproses...');
    if (submitButton && disableButton) {
      submitButton.disabled = true;
      submitButton.textContent = method === 'POST' ? 'Mengirim...' : 'Menyimpan...';
    }

    try {
      let formData = getFormData(formElement);

      // Handle file uploads
      if (formData._files && Object.keys(formData._files).length > 0) {
        const uploadEndpoint = fileUploadEndpoint || endpoint;
        const uploadedFiles = await handleFileUploads(formData._files, uploadEndpoint);

        // Replace file objects with upload results
        Object.assign(formData, uploadedFiles);
        delete formData._files;
      }

      // Transform data if needed
      if (transformData) {
        formData = transformData(formData);
      }

      // Make API request
      let response;
      const apiMethod = method.toLowerCase();

      if (apiMethod === 'post') {
        response = await api.post(endpoint, formData);
      } else if (apiMethod === 'put') {
        response = await api.put(endpoint, formData);
      } else if (apiMethod === 'patch') {
        response = await api.patch(endpoint, formData);
      } else if (apiMethod === 'delete') {
        response = await api.delete(endpoint);
      } else {
        throw new Error(`Unsupported HTTP method: ${method}`);
      }

      // Hide loading
      uiState.hideLoadingOverlay();

      // Show success message
      const successMessage = response?.message || 'Berhasil diproses!';
      uiState.showToast(successMessage, 'success');

      // Clear form
      if (clearFormOnSuccess) {
        formElement.reset();
      }

      // Call success callback
      if (onSuccess) {
        onSuccess(response);
      }

      // Redirect if specified
      if (redirectOnSuccess) {
        setTimeout(() => {
          window.location.href = redirectOnSuccess;
        }, redirectDelay);
      }
    } catch (error) {
      uiState.hideLoadingOverlay();

      // Handle specific error types
      if (error.statusCode === 401) {
        uiState.showToast(config.ERROR_MESSAGES.UNAUTHORIZED, 'error');
        auth.redirectToLoginIfNeeded();
        return;
      }

      if (error.statusCode === 403) {
        uiState.showToast(config.ERROR_MESSAGES.FORBIDDEN, 'error');
        return;
      }

      // Show error message
      const errorMessage = error.responseData?.message || error.message || 'Terjadi kesalahan';
      uiState.showToast(errorMessage, 'error', 5000);

      // Display field-level errors from response
      if (error.responseData?.errors && typeof error.responseData.errors === 'object') {
        Object.entries(error.responseData.errors).forEach(([field, message]) => {
          uiState.showFieldError(
            `[name="${field}"], [id="${field}"]`,
            message
          );
        });
      }

      // Call error callback
      if (onError) {
        onError(error);
      }

      console.error('Form submission error:', error);
    } finally {
      // Restore button state
      if (submitButton && disableButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
    }
  };

  // Attach submit event listener
  formElement.addEventListener('submit', submitHandler);

  // Return unsubscribe function
  return () => {
    formElement.removeEventListener('submit', submitHandler);
  };
}

/**
 * Handle form button with loading state
 */
function handleFormButton(buttonElement, asyncFunction, options = {}) {
  const {
    showLoading = true,
    loadingText = 'Loading...',
    onSuccess = null,
    onError = null,
  } = options;

  const originalText = buttonElement.textContent;

  buttonElement.addEventListener('click', async (event) => {
    event.preventDefault();

    if (showLoading) {
      buttonElement.disabled = true;
      buttonElement.textContent = loadingText;
    }

    try {
      const result = await asyncFunction();

      if (onSuccess) {
        onSuccess(result);
      }
    } catch (error) {
      console.error('Button action error:', error);
      uiState.showToast(error.message || 'Terjadi kesalahan', 'error');

      if (onError) {
        onError(error);
      }
    } finally {
      if (showLoading) {
        buttonElement.disabled = false;
        buttonElement.textContent = originalText;
      }
    }
  });

  // Return cleanup function
  return () => {
    buttonElement.disabled = false;
    buttonElement.textContent = originalText;
  };
}

/**
 * Handle form input change events (real-time validation)
 */
function handleFormInputChange(formElement, options = {}) {
  const { validate = null, debounceMs = 300 } = options;

  const inputs = formElement.querySelectorAll('input, textarea, select');
  const debounceTimers = new Map();

  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      // Validate on blur
      if (input.checkValidity()) {
        uiState.clearFieldError(`[name="${input.name}"], [id="${input.id}"]`);
      } else {
        uiState.showFieldError(
          `[name="${input.name}"], [id="${input.id}"]`,
          input.validationMessage
        );
      }
    });

    input.addEventListener('input', () => {
      // Debounced custom validation
      if (validate) {
        clearTimeout(debounceTimers.get(input));

        const timer = setTimeout(() => {
          try {
            const formData = getFormData(formElement);
            const error = validate(formData, input.name);

            if (error) {
              uiState.showFieldError(
                `[name="${input.name}"], [id="${input.id}"]`,
                error
              );
            } else {
              uiState.clearFieldError(
                `[name="${input.name}"], [id="${input.id}"]`
              );
            }
          } catch (e) {
            console.error('Validation error:', e);
          }
        }, debounceMs);

        debounceTimers.set(input, timer);
      }
    });
  });

  // Return cleanup function
  return () => {
    debounceTimers.forEach(timer => clearTimeout(timer));
    debounceTimers.clear();
  };
}

export {
  handleFormSubmit,
  handleFormButton,
  handleFormInputChange,
  getFormData,
  validateForm,
  displayValidationErrors,
  handleFileUploads,
};
