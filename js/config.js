/**
 * API Configuration Module
 * Environment-specific settings for API base URL, timeouts, and constants
 *
 * Usage:
 *   import config from './config.js';
 *   console.log(config.API_BASE_URL);
 *   console.log(config.REQUEST_TIMEOUT);
 */

// Detect environment (development vs production)
const isDevelopment = window.location.hostname === 'localhost' ||
                      window.location.hostname === '127.0.0.1' ||
                      window.location.hostname.endsWith('.local');

const API_CONFIG = {
  // Google Apps Script deployment URL - PRODUCTION READY
  development: 'https://script.google.com/macros/s/AKfycbwZ24ggkzoyw0GCAL5cGVvVb7qtKc7SlxT4TJuKHMTlaYmUi8koktizYbMBxt0QqP34Lg/exec',
  production: 'https://script.google.com/macros/s/AKfycbwZ24ggkzoyw0GCAL5cGVvVb7qtKc7SlxT4TJuKHMTlaYmUi8koktizYbMBxt0QqP34Lg/exec',
};

const API_BASE_URL = isDevelopment ? API_CONFIG.development : API_CONFIG.production;

// API Endpoints mapping
const ENDPOINTS = {
  // Authentication
  auth: {
    login: '/api/auth/login',
    logout: '/api/auth/logout',
    refresh: '/api/auth/refresh',
    verify: '/api/auth/verify',
  },

  // Surat Masuk (Incoming Letters)
  suratMasuk: {
    list: '/api/surat_masuk',
    create: '/api/surat_masuk',
    get: '/api/surat_masuk/:id',
    update: '/api/surat_masuk/:id',
    delete: '/api/surat_masuk/:id',
    search: '/api/surat_masuk/search',
  },

  // Surat Keluar (Outgoing Letters)
  suratKeluar: {
    list: '/api/surat_keluar',
    create: '/api/surat_keluar',
    get: '/api/surat_keluar/:id',
    update: '/api/surat_keluar/:id',
    delete: '/api/surat_keluar/:id',
  },

  // Kontrak Masuk (Incoming Contracts)
  kontrakMasuk: {
    list: '/api/kontrak_masuk',
    create: '/api/kontrak_masuk',
    get: '/api/kontrak_masuk/:id',
    update: '/api/kontrak_masuk/:id',
    delete: '/api/kontrak_masuk/:id',
  },

  // Kontrak Keluar (Outgoing Contracts)
  kontrakKeluar: {
    list: '/api/kontrak_keluar',
    create: '/api/kontrak_keluar',
    get: '/api/kontrak_keluar/:id',
    update: '/api/kontrak_keluar/:id',
    delete: '/api/kontrak_keluar/:id',
  },

  // CRM Kontak
  crmKontak: {
    list: '/api/crm_kontak',
    create: '/api/crm_kontak',
    get: '/api/crm_kontak/:id',
    update: '/api/crm_kontak/:id',
    delete: '/api/crm_kontak/:id',
    search: '/api/crm_kontak/search',
  },

  // E-Faktur
  eFaktur: {
    list: '/api/e_faktur',
    upload: '/api/e_faktur/upload',
    get: '/api/e_faktur/:id',
    verify: '/api/e_faktur/:id/verify',
    delete: '/api/e_faktur/:id',
  },

  // Admin - Users
  users: {
    list: '/api/users',
    create: '/api/users',
    get: '/api/users/:id',
    update: '/api/users/:id',
    delete: '/api/users/:id',
    changePassword: '/api/users/:id/change-password',
  },

  // Admin - Pejabat Penandatangan (Officers)
  officers: {
    list: '/api/pejabat_penandatangan',
    create: '/api/pejabat_penandatangan',
    get: '/api/pejabat_penandatangan/:id',
    update: '/api/pejabat_penandatangan/:id',
    delete: '/api/pejabat_penandatangan/:id',
  },

  // Admin - Company/Organization Master
  company: {
    get: '/api/company/profile',
    update: '/api/company/profile',
  },

  // Admin - Activity Logs
  logs: {
    list: '/api/logs',
    search: '/api/logs/search',
  },

  // Document Operations
  documents: {
    generate: '/api/documents/generate',
    sign: '/api/documents/:id/sign',
    verify: '/api/documents/:id/verify',
    export: '/api/documents/:id/export',
  },

  // Batch Operations
  batch: {
    process: '/api/batch/process',
  },
};

// HTTP status codes we care about
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// Error messages
const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Koneksi internet gagal. Silakan periksa jaringan Anda.',
  TIMEOUT_ERROR: 'Permintaan timeout. Server sedang sibuk, silakan coba lagi.',
  UNAUTHORIZED: 'Sesi Anda telah berakhir. Silakan login kembali.',
  FORBIDDEN: 'Anda tidak memiliki akses ke resource ini.',
  NOT_FOUND: 'Data tidak ditemukan.',
  SERVER_ERROR: 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
  VALIDATION_ERROR: 'Data tidak valid. Silakan periksa kembali inputan Anda.',
  FILE_TOO_LARGE: 'File terlalu besar. Maksimal 10MB per file.',
  INVALID_FILE_TYPE: 'Tipe file tidak didukung.',
};

// API Configuration constants
const API_OPTIONS = {
  REQUEST_TIMEOUT: 30000, // 30 seconds in milliseconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  MAX_RETRY_DELAY: 10000, // 10 seconds (exponential backoff cap)
  CHUNK_SIZE: 2097152, // 2MB for file uploads
  MAX_FILE_SIZE: 10485760, // 10MB
};

// Token storage keys
const STORAGE_KEYS = {
  AUTH_TOKEN: 'e_surat_auth_token',
  REFRESH_TOKEN: 'e_surat_refresh_token',
  USER_DATA: 'e_surat_user_data',
  SESSION_ID: 'e_surat_session_id',
};

// Local storage encryption config (optional placeholder for future implementation)
const ENCRYPTION_CONFIG = {
  enabled: false, // Set to true to enable token encryption
  algorithm: 'AES-256-GCM', // Placeholder (needs crypto-js library)
};

// Export configuration as frozen object to prevent accidental mutations
export const config = Object.freeze({
  API_BASE_URL,
  ENDPOINTS,
  HTTP_STATUS,
  ERROR_MESSAGES,
  API_OPTIONS,
  STORAGE_KEYS,
  ENCRYPTION_CONFIG,
  isDevelopment,
});

export default config;
