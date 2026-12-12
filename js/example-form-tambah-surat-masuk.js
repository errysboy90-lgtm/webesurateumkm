/**
 * Example Integration: Form Tambah Surat Masuk
 *
 * This file demonstrates how to integrate form_tambah_surat_masuk.html
 * with the API integration framework.
 *
 * Copy this into <script type="module"> in the HTML file or as separate JS file.
 */

import api from './js/api.js';
import auth from './js/auth.js';
import { handleFormSubmit, handleFormInputChange } from './js/form-handlers.js';
import { uiState } from './js/ui-state.js';
import { config } from './js/config.js';
import {
  isValidEmail,
  formatDate,
  isOnline,
} from './js/utils.js';

/**
 * Initialize form handling on page load
 */
function initializeFormTambahSuratMasuk() {
  // Check authentication
  if (auth.redirectToLoginIfNeeded('/login.html')) {
    return;
  }

  // Check permission
  if (!auth.hasPermission('create_surat_masuk')) {
    uiState.showToast('Anda tidak memiliki akses untuk membuat surat', 'error');
    setTimeout(() => {
      window.location.href = '/dashboard.html';
    }, 2000);
    return;
  }

  // Get form element
  const form = document.getElementById('form-tambah-surat-masuk');
  if (!form) {
    console.error('Form element not found');
    return;
  }

  // Setup real-time field validation
  setupFieldValidation(form);

  // Setup form submission handler
  setupFormSubmission(form);

  // Setup auto-save to localStorage (optional)
  setupAutoSave(form);

  // Setup attachment file input
  setupFileInput(form);

  // Setup date picker
  setupDatePicker(form);

  console.log('Form tambah surat masuk initialized');
}

/**
 * Setup real-time validation on form fields
 */
function setupFieldValidation(form) {
  handleFormInputChange(form, {
    validate: (formData, fieldName) => {
      // Nomor surat validation
      if (fieldName === 'nomor_surat' && formData.nomor_surat) {
        if (formData.nomor_surat.trim().length < 3) {
          return 'Nomor surat minimal 3 karakter';
        }
      }

      // Pengirim validation
      if (fieldName === 'pengirim' && formData.pengirim) {
        if (formData.pengirim.trim().length < 3) {
          return 'Nama pengirim minimal 3 karakter';
        }
      }

      // Email pengirim validation (if email field exists)
      if (fieldName === 'email_pengirim' && formData.email_pengirim) {
        if (!isValidEmail(formData.email_pengirim)) {
          return 'Email tidak valid';
        }
      }

      // Perihal validation
      if (fieldName === 'perihal' && formData.perihal) {
        if (formData.perihal.trim().length < 5) {
          return 'Perihal minimal 5 karakter';
        }
      }

      return null;
    },
    debounceMs: 300,
  });

  // Add blur validation for required fields
  form.querySelectorAll('[required]').forEach(field => {
    field.addEventListener('blur', () => {
      if (!field.value.trim()) {
        uiState.showFieldError(
          `[name="${field.name}"]`,
          `${field.name} harus diisi`
        );
      }
    });
  });
}

/**
 * Setup form submission
 */
function setupFormSubmission(form) {
  handleFormSubmit(form, {
    endpoint: config.ENDPOINTS.suratMasuk.create,
    method: 'POST',

    // Client-side validation before submit
    validate: (formData) => {
      const errors = [];

      // Nomor surat (required)
      if (!formData.nomor_surat || !formData.nomor_surat.trim()) {
        errors.push({
          field: 'nomor_surat',
          message: 'Nomor surat harus diisi',
        });
      }

      // Pengirim (required)
      if (!formData.pengirim || !formData.pengirim.trim()) {
        errors.push({
          field: 'pengirim',
          message: 'Nama pengirim harus diisi',
        });
      }

      // Email pengirim (optional but validate if provided)
      if (formData.email_pengirim && !isValidEmail(formData.email_pengirim)) {
        errors.push({
          field: 'email_pengirim',
          message: 'Email pengirim tidak valid',
        });
      }

      // Perihal (required)
      if (!formData.perihal || !formData.perihal.trim()) {
        errors.push({
          field: 'perihal',
          message: 'Perihal surat harus diisi',
        });
      }

      // Tanggal surat (required)
      if (!formData.tanggal_surat) {
        errors.push({
          field: 'tanggal_surat',
          message: 'Tanggal surat harus diisi',
        });
      }

      // Check online status
      if (!isOnline()) {
        errors.push({
          field: 'form',
          message: 'Tidak ada koneksi internet. Periksa koneksi Anda.',
        });
      }

      return errors.length > 0 ? errors : null;
    },

    // Transform form data before sending
    transformData: (formData) => {
      return {
        nomor_surat: formData.nomor_surat.trim(),
        pengirim: formData.pengirim.trim(),
        email_pengirim: formData.email_pengirim?.trim() || null,
        perihal: formData.perihal.trim(),
        tanggal_surat: new Date(formData.tanggal_surat).toISOString(),
        keterangan: formData.keterangan?.trim() || null,
        status: 'draft',
      };
    },

    // File upload configuration
    fileUploadEndpoint: config.ENDPOINTS.eFaktur.upload,

    // Success callback
    onSuccess: (response) => {
      console.log('Surat berhasil ditambahkan:', response);

      // Show success message
      uiState.showToast('Surat masuk berhasil ditambahkan!', 'success');

      // Store in session for edit flow
      if (response.data?.id) {
        sessionStorage.setItem('lastCreatedSuratId', response.data.id);
      }

      // Redirect after 1.5 seconds
      setTimeout(() => {
        window.location.href = '/surat_masuk_list_view.html';
      }, 1500);
    },

    // Error callback
    onError: (error) => {
      console.error('Form submission error:', error);

      // Check for specific error types
      if (error.statusCode === 409) {
        // Conflict - Duplicate
        uiState.showToast('Nomor surat sudah terdaftar', 'error');
      } else if (error.statusCode === 413) {
        // Payload too large
        uiState.showToast('File terlalu besar, maksimal 10MB', 'error');
      }
    },

    // Validation error callback
    onValidationError: (errors) => {
      console.error('Validation errors:', errors);
    },

    // Don't redirect on success (we handle it in onSuccess)
    redirectOnSuccess: null,

    // Clear form on success
    clearFormOnSuccess: true,

    // Disable submit button during submission
    disableButton: true,
  });
}

/**
 * Setup auto-save to localStorage
 */
function setupAutoSave(form) {
  const storageKey = 'draft_surat_masuk';
  const autoSaveInterval = 10000; // 10 seconds

  // Load draft if exists
  const savedDraft = localStorage.getItem(storageKey);
  if (savedDraft) {
    try {
      const draft = JSON.parse(savedDraft);

      // Ask user if they want to restore draft
      uiState.showModal({
        title: 'Pulihkan Draf?',
        message: `Draf terakhir dari ${new Date(draft.savedAt).toLocaleString('id-ID')} ditemukan. Pulihkan?`,
        type: 'confirm',
        onConfirm: () => {
          // Restore form values
          Object.entries(draft.data).forEach(([key, value]) => {
            const field = form.querySelector(`[name="${key}"]`);
            if (field) {
              field.value = value;
            }
          });
          uiState.showToast('Draf berhasil dipulihkan', 'info');
        },
      });
    } catch (error) {
      console.error('Error loading draft:', error);
    }
  }

  // Auto-save every 10 seconds
  setInterval(() => {
    const formData = new FormData(form);
    const data = {};

    for (const [key, value] of formData.entries()) {
      if (!(value instanceof File)) {
        data[key] = value;
      }
    }

    localStorage.setItem(storageKey, JSON.stringify({
      data,
      savedAt: new Date().toISOString(),
    }));

    console.log('Auto-saved draft');
  }, autoSaveInterval);

  // Clear draft on successful submission
  form.addEventListener('submit', () => {
    setTimeout(() => {
      localStorage.removeItem(storageKey);
    }, 1000);
  });
}

/**
 * Setup file input with validation
 */
function setupFileInput(form) {
  const fileInput = form.querySelector('input[type="file"]');
  if (!fileInput) return;

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      uiState.showFieldError(
        `[name="${fileInput.name}"]`,
        `File terlalu besar. Maksimal 10MB (${formatFileSize(file.size)})`
      );
      fileInput.value = '';
      return;
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      uiState.showFieldError(
        `[name="${fileInput.name}"]`,
        'Hanya PDF dan Word yang diizinkan'
      );
      fileInput.value = '';
      return;
    }

    // Show file info
    const fileInfo = document.createElement('small');
    fileInfo.className = 'file-info';
    fileInfo.textContent = `File: ${file.name} (${formatFileSize(file.size)})`;

    const existingInfo = fileInput.parentElement.querySelector('.file-info');
    if (existingInfo) {
      existingInfo.remove();
    }

    fileInput.parentElement.appendChild(fileInfo);
    uiState.clearFieldError(`[name="${fileInput.name}"]`);
  });
}

/**
 * Setup date picker with validation
 */
function setupDatePicker(form) {
  const dateInput = form.querySelector('input[type="date"][name="tanggal_surat"]');
  if (!dateInput) return;

  // Set max date to today
  const today = new Date().toISOString().split('T')[0];
  dateInput.max = today;

  // Set default value to today
  dateInput.value = today;
}

/**
 * Setup other UI enhancements
 */
function setupUIEnhancements() {
  // Listen to auth changes
  auth.onAuthStateChange((isAuthenticated, user) => {
    if (!isAuthenticated) {
      uiState.showToast('Sesi Anda berakhir, silakan login kembali', 'warning');
      setTimeout(() => {
        window.location.href = '/login.html';
      }, 2000);
    }
  });

  // Listen to permission denied
  auth.onPermissionDeniedCallback((permission) => {
    uiState.showToast(`Akses ditolak: ${permission}`, 'error');
  });

  // Check online/offline status
  window.addEventListener('online', () => {
    uiState.showToast('Kembali online', 'success');
  });

  window.addEventListener('offline', () => {
    uiState.showToast('Offline - beberapa fitur tidak tersedia', 'warning');
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setupUIEnhancements();
    initializeFormTambahSuratMasuk();
  });
} else {
  setupUIEnhancements();
  initializeFormTambahSuratMasuk();
}

// Export for testing
export { initializeFormTambahSuratMasuk };
