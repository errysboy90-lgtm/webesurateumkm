/**
 * UI State Management Module
 * Handles toast notifications, modals, loading overlays, and form field error display
 *
 * Usage:
 *   import { uiState } from './ui-state.js';
 *   uiState.showToast('Sukses!', 'success');
 *   uiState.showModal({ title: 'Konfirmasi', message: 'Lanjutkan?' });
 *   uiState.showLoadingOverlay();
 */

class UIStateManager {
  constructor() {
    this.toastContainer = null;
    this.modalContainer = null;
    this.loadingOverlay = null;
    this.formErrors = new Map();
    this.initialize();
  }

  /**
   * Initialize UI containers in DOM
   */
  initialize() {
    // Create toast container
    if (!document.getElementById('toast-container')) {
      this.toastContainer = document.createElement('div');
      this.toastContainer.id = 'toast-container';
      this.toastContainer.setAttribute('aria-live', 'polite');
      this.toastContainer.setAttribute('aria-atomic', 'true');
      document.body.appendChild(this.toastContainer);
    } else {
      this.toastContainer = document.getElementById('toast-container');
    }

    // Create modal container
    if (!document.getElementById('modal-container')) {
      this.modalContainer = document.createElement('div');
      this.modalContainer.id = 'modal-container';
      document.body.appendChild(this.modalContainer);
    } else {
      this.modalContainer = document.getElementById('modal-container');
    }

    // Create loading overlay
    if (!document.getElementById('loading-overlay')) {
      this.loadingOverlay = document.createElement('div');
      this.loadingOverlay.id = 'loading-overlay';
      this.loadingOverlay.className = 'loading-overlay';
      this.loadingOverlay.innerHTML = `
        <div class="loading-spinner">
          <div class="spinner"></div>
          <p id="loading-text">Loading...</p>
        </div>
      `;
      document.body.appendChild(this.loadingOverlay);
    } else {
      this.loadingOverlay = document.getElementById('loading-overlay');
    }

    // Inject default styles if not already present
    this.injectStyles();
  }

  /**
   * Inject default styles for UI components
   */
  injectStyles() {
    if (document.getElementById('ui-state-styles')) return;

    const style = document.createElement('style');
    style.id = 'ui-state-styles';
    style.textContent = `
      /* Toast Styles */
      #toast-container {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        pointer-events: none;
      }

      .toast {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideInRight 0.3s ease-out;
        pointer-events: auto;
        min-width: 300px;
      }

      .toast.success { border-left: 4px solid #10b981; }
      .toast.error { border-left: 4px solid #ef4444; }
      .toast.warning { border-left: 4px solid #f59e0b; }
      .toast.info { border-left: 4px solid #3b82f6; }

      .toast-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        font-size: 18px;
      }

      .toast-message {
        flex: 1;
        font-size: 14px;
        font-weight: 500;
        color: #1f2937;
      }

      .toast-close {
        background: none;
        border: none;
        color: #9ca3af;
        cursor: pointer;
        font-size: 18px;
        padding: 0;
        line-height: 1;
      }

      .toast-close:hover { color: #6b7280; }

      .toast.removing {
        animation: slideOutRight 0.3s ease-in forwards;
      }

      @keyframes slideInRight {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }

      @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
      }

      /* Modal Styles */
      #modal-container {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10000;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0.5);
      }

      #modal-container.active {
        display: flex;
      }

      .modal {
        background: white;
        border-radius: 12px;
        box-shadow: 0 20px 25px rgba(0, 0, 0, 0.15);
        max-width: 500px;
        width: 90%;
        animation: modalSlideIn 0.3s ease-out;
      }

      .modal-header {
        padding: 24px;
        border-bottom: 1px solid #e5e7eb;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .modal-title {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        margin: 0;
      }

      .modal-close {
        background: none;
        border: none;
        color: #9ca3af;
        cursor: pointer;
        font-size: 24px;
        padding: 0;
        line-height: 1;
      }

      .modal-close:hover { color: #6b7280; }

      .modal-body {
        padding: 24px;
        color: #374151;
        font-size: 14px;
        line-height: 1.6;
      }

      .modal-footer {
        padding: 16px 24px;
        border-top: 1px solid #e5e7eb;
        display: flex;
        gap: 12px;
        justify-content: flex-end;
      }

      .modal-button {
        padding: 10px 20px;
        border-radius: 6px;
        border: 1px solid #d1d5db;
        background: white;
        color: #1f2937;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
      }

      .modal-button:hover {
        background: #f3f4f6;
        border-color: #9ca3af;
      }

      .modal-button.primary {
        background: #3b82f6;
        color: white;
        border-color: #3b82f6;
      }

      .modal-button.primary:hover {
        background: #2563eb;
        border-color: #2563eb;
      }

      .modal-button.danger {
        background: #ef4444;
        color: white;
        border-color: #ef4444;
      }

      .modal-button.danger:hover {
        background: #dc2626;
        border-color: #dc2626;
      }

      @keyframes modalSlideIn {
        from { transform: scale(0.95); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }

      /* Loading Overlay Styles */
      .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 10001;
      }

      .loading-overlay.active {
        display: flex;
      }

      .loading-spinner {
        background: white;
        border-radius: 12px;
        padding: 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        box-shadow: 0 20px 25px rgba(0, 0, 0, 0.15);
      }

      .spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #e5e7eb;
        border-top-color: #3b82f6;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }

      #loading-text {
        margin: 0;
        font-size: 14px;
        color: #6b7280;
        font-weight: 500;
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      /* Form Error Styles */
      .form-field-error {
        display: none;
        margin-top: 4px;
        font-size: 12px;
        color: #ef4444;
        font-weight: 500;
      }

      .form-field-error.active {
        display: block;
      }

      input.error,
      textarea.error,
      select.error {
        border-color: #ef4444 !important;
        background-color: #fef2f2 !important;
      }

      /* Responsive adjustments */
      @media (max-width: 640px) {
        #toast-container {
          top: 10px;
          right: 10px;
          left: 10px;
        }

        .toast {
          min-width: unset;
        }

        .modal {
          width: 95%;
        }

        .loading-spinner {
          width: 90vw;
          max-width: 300px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /**
   * Show toast notification
   */
  showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ⓘ',
    };

    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" aria-label="Close">×</button>
    `;

    this.toastContainer.appendChild(toast);

    const closeButton = toast.querySelector('.toast-close');
    const removeToast = () => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    };

    closeButton.addEventListener('click', removeToast);

    if (duration > 0) {
      setTimeout(removeToast, duration);
    }

    return removeToast; // Return function to manually close toast
  }

  /**
   * Show modal dialog
   */
  async showModal(options) {
    const {
      title = 'Dialog',
      message = '',
      type = 'confirm', // confirm, alert, custom
      buttons = null,
      onConfirm = null,
      onCancel = null,
      html = null,
    } = options;

    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'modal';

      let buttonsHtml = '';

      if (type === 'alert') {
        buttonsHtml = '<button class="modal-button primary" data-action="ok">OK</button>';
      } else if (type === 'confirm') {
        buttonsHtml = `
          <button class="modal-button" data-action="cancel">Batal</button>
          <button class="modal-button primary" data-action="confirm">OK</button>
        `;
      } else if (Array.isArray(buttons)) {
        buttonsHtml = buttons
          .map(btn => `
            <button class="modal-button ${btn.className || ''}" data-action="${btn.action}">
              ${btn.label}
            </button>
          `)
          .join('');
      }

      modal.innerHTML = `
        <div class="modal-header">
          <h2 class="modal-title">${title}</h2>
          <button class="modal-close" aria-label="Close">×</button>
        </div>
        <div class="modal-body">
          ${html || message}
        </div>
        ${buttonsHtml ? `<div class="modal-footer">${buttonsHtml}</div>` : ''}
      `;

      this.modalContainer.classList.add('active');
      this.modalContainer.appendChild(modal);

      const closeModal = (result = false) => {
        modal.remove();
        if (this.modalContainer.children.length === 0) {
          this.modalContainer.classList.remove('active');
        }
        resolve(result);
      };

      // Close button
      modal.querySelector('.modal-close').addEventListener('click', () => {
        onCancel?.();
        closeModal(false);
      });

      // Footer buttons
      modal.querySelectorAll('[data-action]').forEach(button => {
        button.addEventListener('click', () => {
          const action = button.getAttribute('data-action');

          if (action === 'confirm' || action === 'ok') {
            onConfirm?.();
            closeModal(true);
          } else if (action === 'cancel') {
            onCancel?.();
            closeModal(false);
          } else if (buttons) {
            const btnConfig = buttons.find(b => b.action === action);
            btnConfig?.onClick?.();
            closeModal(true);
          }
        });
      });
    });
  }

  /**
   * Show loading overlay
   */
  showLoadingOverlay(message = 'Loading...') {
    this.loadingOverlay.classList.add('active');
    const loadingText = this.loadingOverlay.querySelector('#loading-text');
    if (loadingText) {
      loadingText.textContent = message;
    }
  }

  /**
   * Hide loading overlay
   */
  hideLoadingOverlay() {
    this.loadingOverlay.classList.remove('active');
  }

  /**
   * Show field-level error
   */
  showFieldError(fieldSelector, errorMessage) {
    const field = document.querySelector(fieldSelector);
    if (!field) return;

    // Add error class to field
    field.classList.add('error');

    // Find or create error message element
    let errorElement = field.nextElementSibling;
    if (!errorElement || !errorElement.classList.contains('form-field-error')) {
      errorElement = document.createElement('div');
      errorElement.className = 'form-field-error';
      field.parentNode.insertBefore(errorElement, field.nextSibling);
    }

    errorElement.textContent = errorMessage;
    errorElement.classList.add('active');

    // Store error
    this.formErrors.set(fieldSelector, errorMessage);
  }

  /**
   * Clear field error
   */
  clearFieldError(fieldSelector) {
    const field = document.querySelector(fieldSelector);
    if (!field) return;

    field.classList.remove('error');

    const errorElement = field.nextElementSibling;
    if (errorElement && errorElement.classList.contains('form-field-error')) {
      errorElement.classList.remove('active');
      errorElement.textContent = '';
    }

    this.formErrors.delete(fieldSelector);
  }

  /**
   * Clear all field errors
   */
  clearAllFieldErrors() {
    this.formErrors.forEach((_, fieldSelector) => {
      this.clearFieldError(fieldSelector);
    });
    this.formErrors.clear();
  }

  /**
   * Check if there are any field errors
   */
  hasFieldErrors() {
    return this.formErrors.size > 0;
  }

  /**
   * Get all field errors
   */
  getFieldErrors() {
    return Object.fromEntries(this.formErrors);
  }

  /**
   * Confirm dialog helper
   */
  confirm(message, title = 'Konfirmasi') {
    return this.showModal({
      title,
      message,
      type: 'confirm',
    });
  }

  /**
   * Alert dialog helper
   */
  alert(message, title = 'Peringatan') {
    return this.showModal({
      title,
      message,
      type: 'alert',
    });
  }
}

// Create singleton instance
const uiState = new UIStateManager();

export { uiState, UIStateManager };
export default uiState;
