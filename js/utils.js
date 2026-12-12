/**
 * Utility Functions Module
 * Common helper functions for data formatting, validation, and DOM manipulation
 *
 * Usage:
 *   import { formatDate, formatCurrency, parseISODate } from './utils.js';
 */

/**
 * Format date object or ISO string to local format (DD/MM/YYYY)
 */
function formatDate(date, format = 'DD/MM/YYYY') {
  if (!date) return '';

  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  if (format === 'DD/MM/YYYY') {
    return `${day}/${month}/${year}`;
  } else if (format === 'YYYY-MM-DD') {
    return `${year}-${month}-${day}`;
  } else if (format === 'DD-MM-YYYY') {
    return `${day}-${month}-${year}`;
  }

  return d.toLocaleDateString('id-ID');
}

/**
 * Format date and time (DD/MM/YYYY HH:MM:SS)
 */
function formatDateTime(date) {
  if (!date) return '';

  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}

/**
 * Format currency in IDR
 */
function formatCurrency(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return 'Rp 0,00';

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Parse ISO date string to Date object
 */
function parseISODate(isoString) {
  if (!isoString) return null;
  const d = new Date(isoString);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Calculate days until date
 */
function daysUntilDate(targetDate) {
  if (!targetDate) return null;

  const d = new Date(targetDate);
  if (isNaN(d.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);

  const diffTime = d.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if date is overdue
 */
function isOverdue(dueDate) {
  const days = daysUntilDate(dueDate);
  return days !== null && days < 0;
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number (Indonesian format)
 */
function isValidPhoneNumber(phone) {
  // Accept +62, 0062, or 0 prefix, followed by 7-11 digits
  const phoneRegex = /^(\+62|0062|0)[0-9]{7,11}$/;
  return phoneRegex.test(phone.replace(/[-\s]/g, ''));
}

/**
 * Validate URL format
 */
function isValidURL(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Sanitize HTML string to prevent XSS
 */
function sanitizeHTML(html) {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
}

/**
 * Escape special regex characters
 */
function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Debounce function
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function
 */
function throttle(func, limit) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Wait for specific milliseconds
 */
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Clone object deeply
 */
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof Object) {
    const cloned = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = deepClone(obj[key]);
      }
    }
    return cloned;
  }
}

/**
 * Merge objects
 */
function mergeObjects(target, source) {
  const result = { ...target };
  for (const key in source) {
    if (source.hasOwnProperty(key)) {
      result[key] = source[key];
    }
  }
  return result;
}

/**
 * Filter array by object properties
 */
function filterByProperty(array, property, value) {
  return array.filter(item => item[property] === value);
}

/**
 * Find maximum value in array
 */
function findMax(array, property = null) {
  if (array.length === 0) return null;
  if (property === null) {
    return Math.max(...array);
  }
  return array.reduce((max, item) => {
    return item[property] > max[property] ? item : max;
  });
}

/**
 * Find minimum value in array
 */
function findMin(array, property = null) {
  if (array.length === 0) return null;
  if (property === null) {
    return Math.min(...array);
  }
  return array.reduce((min, item) => {
    return item[property] < min[property] ? item : min;
  });
}

/**
 * Group array by property
 */
function groupBy(array, property) {
  return array.reduce((groups, item) => {
    const key = item[property];
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {});
}

/**
 * Get unique values from array
 */
function getUnique(array, property = null) {
  if (property === null) {
    return [...new Set(array)];
  }
  const seen = new Set();
  return array.filter(item => {
    const key = item[property];
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/**
 * Sort array by property
 */
function sortBy(array, property, order = 'asc') {
  const sorted = [...array];
  sorted.sort((a, b) => {
    if (a[property] < b[property]) return order === 'asc' ? -1 : 1;
    if (a[property] > b[property]) return order === 'asc' ? 1 : -1;
    return 0;
  });
  return sorted;
}

/**
 * Capitalize string
 */
function capitalize(str) {
  if (typeof str !== 'string') return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Slug string (convert to URL-friendly format)
 */
function slug(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Truncate string with ellipsis
 */
function truncate(str, length = 50, suffix = '...') {
  if (str.length <= length) return str;
  return str.substring(0, length).trim() + suffix;
}

/**
 * Get query parameter from URL
 */
function getQueryParam(paramName) {
  const params = new URLSearchParams(window.location.search);
  return params.get(paramName);
}

/**
 * Get all query parameters as object
 */
function getAllQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const result = {};
  for (const [key, value] of params) {
    result[key] = value;
  }
  return result;
}

/**
 * Update URL query parameters
 */
function updateQueryParams(params) {
  const url = new URL(window.location);
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  }
  window.history.replaceState({}, '', url);
}

/**
 * Copy to clipboard
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Copy to clipboard failed:', error);
    return false;
  }
}

/**
 * Check if online
 */
function isOnline() {
  return navigator.onLine;
}

/**
 * Calculate file size display string
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Generate random ID
 */
function generateRandomId() {
  return '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Generate UUID v4
 */
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export {
  formatDate,
  formatDateTime,
  formatCurrency,
  parseISODate,
  daysUntilDate,
  isOverdue,
  isValidEmail,
  isValidPhoneNumber,
  isValidURL,
  sanitizeHTML,
  escapeRegex,
  debounce,
  throttle,
  wait,
  deepClone,
  mergeObjects,
  filterByProperty,
  findMax,
  findMin,
  groupBy,
  getUnique,
  sortBy,
  capitalize,
  slug,
  truncate,
  getQueryParam,
  getAllQueryParams,
  updateQueryParams,
  copyToClipboard,
  isOnline,
  formatFileSize,
  generateRandomId,
  generateUUID,
};
