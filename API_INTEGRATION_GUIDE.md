# API Integration Framework - Frontend Guide

Comprehensive framework untuk integrasi 30 frontend modules ke backend Google Apps Script (GAS).

## 📁 Module Structure

```
js/
├── config.js              # API configuration, endpoints, constants
├── api.js                 # Main HTTP client wrapper
├── auth.js                # Authentication & permission management
├── ui-state.js            # UI notifications, modals, loading
├── form-handlers.js       # Generic form submission handler
└── utils.js               # Helper functions
```

## 🚀 Quick Start

### 1. Setup Configuration

Edit `config.js` dan ganti URL Google Apps Script deployment:

```javascript
const API_CONFIG = {
  development: 'https://script.google.com/macros/d/YOUR_SCRIPT_ID/usercallback',
  production: 'https://script.google.com/macros/d/YOUR_SCRIPT_ID/usercallback',
};
```

### 2. Initialize in HTML

Tambahkan ke `<head>` atau sebelum closing `</body>`:

```html
<script type="module">
  import api from './js/api.js';
  import auth from './js/auth.js';
  import { uiState } from './js/ui-state.js';

  // Make global untuk debugging (opsional)
  window.api = api;
  window.auth = auth;
  window.uiState = uiState;
</script>
```

### 3. Import di Form HTML

```html
<script type="module">
  import { handleFormSubmit } from './js/form-handlers.js';
  import { config } from './js/config.js';

  const form = document.getElementById('form-tambah-surat');
  handleFormSubmit(form, {
    endpoint: config.ENDPOINTS.suratMasuk.create,
    method: 'POST',
    onSuccess: (response) => {
      // Redirect ke list view
      window.location.href = '/surat_masuk_list_view.html';
    },
  });
</script>
```

## 📡 API Module (api.js)

Wrapper HTTP client dengan interceptors, retry logic, dan error handling.

### Basic Usage

```javascript
import api from './api.js';

// GET request
const data = await api.get('/api/surat_masuk');

// POST request
const created = await api.post('/api/surat_masuk', {
  nomor: '001/SM/2024',
  pengirim: 'PT ABC',
  perihal: 'Penawaran Kerja Sama',
});

// PUT request (update)
const updated = await api.put('/api/surat_masuk/123', {
  status: 'processed',
});

// DELETE request
await api.delete('/api/surat_masuk/123');
```

### Request Interceptors

Tambahkan custom logic sebelum request dikirim:

```javascript
api.addRequestInterceptor(async (config) => {
  // Add custom header
  config.headers['X-Custom-Header'] = 'value';
  return config;
});
```

### Response Interceptors

Tangani response sebelum dikembalikan ke caller:

```javascript
api.addResponseInterceptor(async (response) => {
  // Transform response
  response.data = {
    ...response.data,
    timestamp: new Date(),
  };
  return response;
});
```

### Error Interceptors

Handle errors globally:

```javascript
api.addErrorInterceptor(async (error) => {
  if (error.statusCode === 500) {
    console.error('Server error:', error);
    // Could retry, fallback, etc.
  }
  throw error; // Re-throw to continue error handling
});
```

### Error Handlers by Status Code

```javascript
// Handle 401 Unauthorized
api.onError(401, (error) => {
  window.location.href = '/login.html';
});

// Handle 403 Forbidden
api.onError(403, (error) => {
  uiState.showToast('Akses ditolak', 'error');
});

// Handle 500 Server Error
api.onError(500, (error) => {
  uiState.showToast('Kesalahan server, coba lagi nanti', 'error');
});
```

### File Upload

```javascript
const fileInput = document.querySelector('input[type="file"]');
const file = fileInput.files[0];

const result = await api.uploadFile('/api/e_faktur/upload', file, {
  onProgress: (progress) => {
    console.log(`Uploaded: ${progress.percent}%`);
  },
});
```

### Batch Operations

```javascript
const results = await api.batch([
  { method: 'GET', endpoint: '/api/surat_masuk' },
  { method: 'GET', endpoint: '/api/surat_keluar' },
  { method: 'GET', endpoint: '/api/crm_kontak' },
]);
```

## 🔐 Authentication Module (auth.js)

Manage login, tokens, permissions, dan session.

### Login

```javascript
import auth from './js/auth.js';

try {
  await auth.login(email, password);
  // Redirect to dashboard
  window.location.href = '/dashboard.html';
} catch (error) {
  uiState.showToast(error.message, 'error');
}
```

### Logout

```javascript
await auth.logout();
window.location.href = '/login.html';
```

### Check Authentication

```javascript
if (auth.isAuthenticated()) {
  // User is logged in
} else {
  // Redirect to login
  auth.redirectToLoginIfNeeded();
}
```

### Permission Checks

```javascript
// Check single permission
if (auth.hasPermission('view_surat_masuk')) {
  // Show surat masuk menu
}

// Check multiple permissions (ANY)
if (auth.hasAnyPermission(['edit_surat_masuk', 'admin'])) {
  // Show edit button
}

// Check multiple permissions (ALL)
if (auth.hasAllPermissions(['view_surat_masuk', 'edit_surat_masuk'])) {
  // Show manage panel
}

// Check role
if (auth.isAdmin()) {
  // Show admin controls
}

// Guard access
if (!auth.canAccess('delete_surat_masuk')) {
  uiState.showToast('Anda tidak memiliki akses', 'error');
  return;
}
```

### Listen to Auth Changes

```javascript
auth.onAuthStateChange((isAuthenticated, user) => {
  if (isAuthenticated) {
    console.log('User logged in:', user);
  } else {
    console.log('User logged out');
  }
});
```

### Listen to Permission Denied

```javascript
auth.onPermissionDeniedCallback((permission) => {
  uiState.showToast(`Akses ditolak untuk: ${permission}`, 'error');
});
```

## 🎨 UI State Module (ui-state.js)

Manage toast notifications, modals, loading overlays, form errors.

### Toasts

```javascript
import { uiState } from './js/ui-state.js';

// Show toast (auto-dismiss after 3 seconds)
uiState.showToast('Berhasil!', 'success');
uiState.showToast('Terjadi kesalahan', 'error');
uiState.showToast('Perhatian', 'warning');
uiState.showToast('Informasi', 'info');

// Manual dismiss
const dismiss = uiState.showToast('Proses berjalan...', 'info');
// Later:
dismiss();

// No auto-dismiss
uiState.showToast('Ini akan tetap ditampilkan', 'info', 0);
```

### Modals

```javascript
// Confirm dialog
const confirmed = await uiState.confirm('Yakin akan menghapus?');
if (confirmed) {
  await api.delete('/api/surat_masuk/123');
}

// Alert dialog
await uiState.alert('Data berhasil disimpan!', 'Sukses');

// Custom modal
const result = await uiState.showModal({
  title: 'Konfirmasi Penghapusan',
  message: 'Tindakan ini tidak dapat dibatalkan',
  type: 'confirm',
  onConfirm: () => {
    console.log('User confirmed');
  },
  onCancel: () => {
    console.log('User cancelled');
  },
});
```

### Loading Overlay

```javascript
// Show loading
uiState.showLoadingOverlay('Memproses data...');

// Do some work
await api.get('/api/surat_masuk');

// Hide loading
uiState.hideLoadingOverlay();
```

### Form Field Errors

```javascript
// Show error
uiState.showFieldError('[name="nomor_surat"]', 'Nomor surat harus diisi');

// Clear specific error
uiState.clearFieldError('[name="nomor_surat"]');

// Clear all errors
uiState.clearAllFieldErrors();

// Check if has errors
if (uiState.hasFieldErrors()) {
  const errors = uiState.getFieldErrors();
  console.log('Errors:', errors);
}
```

## 📋 Form Handlers Module (form-handlers.js)

Reusable form submission handler dengan validation, loading, error handling.

### Basic Form Submission

```javascript
import { handleFormSubmit } from './js/form-handlers.js';
import { config } from './js/config.js';

const form = document.getElementById('form-tambah-pengguna');

handleFormSubmit(form, {
  endpoint: config.ENDPOINTS.users.create,
  method: 'POST',
  onSuccess: (response) => {
    uiState.showToast('Pengguna berhasil ditambah', 'success');
    setTimeout(() => {
      window.location.href = '/admin_users.html';
    }, 1500);
  },
});
```

### With Client-Side Validation

```javascript
handleFormSubmit(form, {
  endpoint: config.ENDPOINTS.users.create,
  validate: (formData) => {
    const errors = [];

    // Email validation
    if (!isValidEmail(formData.email)) {
      errors.push({
        field: 'email',
        message: 'Email tidak valid',
      });
    }

    // Phone validation
    if (formData.phone && !isValidPhoneNumber(formData.phone)) {
      errors.push({
        field: 'phone',
        message: 'Nomor telepon tidak valid',
      });
    }

    return errors.length > 0 ? errors : null;
  },
  onValidationError: (errors) => {
    console.log('Validation failed:', errors);
  },
});
```

### With File Upload

```javascript
handleFormSubmit(form, {
  endpoint: config.ENDPOINTS.eFaktur.upload,
  fileUploadEndpoint: '/api/e_faktur/upload',
  method: 'POST',
  onSuccess: (response) => {
    uiState.showToast('File berhasil diupload', 'success');
  },
});
```

### With Data Transformation

```javascript
handleFormSubmit(form, {
  endpoint: config.ENDPOINTS.suratMasuk.create,
  transformData: (formData) => {
    // Transform before sending
    return {
      ...formData,
      tanggal: new Date(formData.tanggal).toISOString(),
      status: 'draft',
    };
  },
});
```

### Real-Time Field Validation

```javascript
import { handleFormInputChange } from './js/form-handlers.js';

handleFormInputChange(form, {
  validate: (formData, fieldName) => {
    if (fieldName === 'email' && formData.email) {
      if (!isValidEmail(formData.email)) {
        return 'Email tidak valid';
      }
    }
    return null;
  },
  debounceMs: 300,
});
```

### Form Button with Loading

```javascript
import { handleFormButton } from './js/form-handlers.js';

const deleteBtn = document.getElementById('delete-btn');

handleFormButton(deleteBtn, async () => {
  return api.delete('/api/surat_masuk/123');
}, {
  loadingText: 'Menghapus...',
  onSuccess: () => {
    uiState.showToast('Berhasil dihapus', 'success');
  },
  onError: (error) => {
    console.error('Delete failed:', error);
  },
});
```

## 🛠 Utilities Module (utils.js)

Helper functions untuk formatting, validation, array operations.

### Date Functions

```javascript
import {
  formatDate,
  formatDateTime,
  parseISODate,
  daysUntilDate,
  isOverdue,
} from './js/utils.js';

formatDate('2024-01-15');           // "15/01/2024"
formatDate('2024-01-15', 'YYYY-MM-DD'); // "2024-01-15"
formatDateTime('2024-01-15T10:30:00');  // "15/01/2024 10:30:00"

const daysLeft = daysUntilDate('2024-12-31'); // Days until date
if (isOverdue('2024-01-01')) {
  console.log('Overdue!');
}
```

### Currency & File Size

```javascript
import { formatCurrency, formatFileSize } from './js/utils.js';

formatCurrency(1500000);  // "Rp 1.500.000,00"
formatFileSize(2097152);  // "2 MB"
```

### Validation

```javascript
import {
  isValidEmail,
  isValidPhoneNumber,
  isValidURL,
} from './js/utils.js';

isValidEmail('user@example.com');     // true
isValidPhoneNumber('0812345678');     // true
isValidPhoneNumber('+6212345678');    // true
isValidURL('https://example.com');    // true
```

### String Functions

```javascript
import {
  capitalize,
  slug,
  truncate,
  sanitizeHTML,
} from './js/utils.js';

capitalize('hello world');     // "Hello world"
slug('Hello World 123');       // "hello-world-123"
truncate('Long text...', 20);  // "Long text..."
sanitizeHTML('<script>alert("xss")</script>'); // Safe HTML
```

### Array Functions

```javascript
import {
  filterByProperty,
  groupBy,
  getUnique,
  sortBy,
  findMax,
  findMin,
} from './js/utils.js';

const items = [
  { id: 1, status: 'active' },
  { id: 2, status: 'inactive' },
];

filterByProperty(items, 'status', 'active');  // [item1]
groupBy(items, 'status');                      // { active: [...], inactive: [...] }
getUnique(items, 'status');                    // Items with unique status
sortBy(items, 'id', 'desc');                   // Sorted descending
```

### Object Functions

```javascript
import { deepClone, mergeObjects } from './js/utils.js';

const original = { a: 1, b: { c: 2 } };
const cloned = deepClone(original); // Deep copy
const merged = mergeObjects(obj1, obj2); // Merge two objects
```

### Query Parameters

```javascript
import {
  getQueryParam,
  getAllQueryParams,
  updateQueryParams,
} from './js/utils.js';

const id = getQueryParam('id');              // Get single param
const params = getAllQueryParams();          // Get all as object
updateQueryParams({ page: 2, sort: 'name' }); // Update URL params
```

### Utilities

```javascript
import {
  debounce,
  throttle,
  wait,
  copyToClipboard,
  generateUUID,
} from './js/utils.js';

const debouncedSearch = debounce(search, 300);
const throttledScroll = throttle(handleScroll, 1000);
await wait(1000); // Wait 1 second
await copyToClipboard('Text to copy');
const uuid = generateUUID(); // Generate unique ID
```

## 📊 Integration Examples

### Example 1: Simple Form (Tambah Pengguna)

**HTML Form:**
```html
<form id="form-tambah-pengguna">
  <input type="email" name="email" required>
  <input type="text" name="nama" required>
  <input type="text" name="role" required>
  <button type="submit">Tambah Pengguna</button>
</form>
```

**JavaScript:**
```javascript
import { handleFormSubmit } from './js/form-handlers.js';
import { config } from './js/config.js';
import { isValidEmail } from './js/utils.js';

const form = document.getElementById('form-tambah-pengguna');

handleFormSubmit(form, {
  endpoint: config.ENDPOINTS.users.create,
  method: 'POST',
  validate: (formData) => {
    if (!isValidEmail(formData.email)) {
      return [{ field: 'email', message: 'Email tidak valid' }];
    }
    return null;
  },
  onSuccess: (response) => {
    uiState.showToast('Pengguna berhasil ditambah', 'success');
    window.location.href = '/admin_users.html';
  },
});
```

### Example 2: Complex Form with File Upload (Tambah Surat Masuk)

**HTML Form:**
```html
<form id="form-tambah-surat-masuk">
  <input type="text" name="nomor_surat" required>
  <input type="text" name="pengirim" required>
  <textarea name="perihal" required></textarea>
  <input type="date" name="tanggal_surat" required>
  <input type="file" name="attachment" accept=".pdf,.doc,.docx">
  <button type="submit">Simpan Surat</button>
</form>
```

**JavaScript:**
```javascript
import { handleFormSubmit } from './js/form-handlers.js';
import { config } from './js/config.js';
import { formatDate } from './js/utils.js';

handleFormSubmit(form, {
  endpoint: config.ENDPOINTS.suratMasuk.create,
  method: 'POST',
  fileUploadEndpoint: '/api/documents/upload',
  transformData: (formData) => {
    return {
      ...formData,
      tanggal_surat: new Date(formData.tanggal_surat).toISOString(),
    };
  },
  onSuccess: (response) => {
    uiState.showToast('Surat berhasil disimpan', 'success');
    window.location.href = '/surat_masuk_list_view.html';
  },
});
```

### Example 3: List View with Fetch & Pagination

**HTML:**
```html
<div id="surat-list"></div>
<button id="load-more">Muat Lebih Banyak</button>
```

**JavaScript:**
```javascript
import api from './js/api.js';
import { config } from './js/config.js';
import { uiState } from './js/ui-state.js';

let page = 1;
const limit = 20;

async function loadSuratMasuk() {
  try {
    uiState.showLoadingOverlay('Memuat data...');

    const response = await api.get(config.ENDPOINTS.suratMasuk.list, {
      page,
      limit,
    });

    uiState.hideLoadingOverlay();

    const list = document.getElementById('surat-list');
    response.data.forEach(surat => {
      const item = document.createElement('div');
      item.innerHTML = `
        <h3>${surat.nomor}</h3>
        <p>${surat.pengirim}</p>
        <a href="/detail_surat.html?id=${surat.id}">Lihat Detail</a>
      `;
      list.appendChild(item);
    });

    page++;
  } catch (error) {
    uiState.hideLoadingOverlay();
    uiState.showToast('Gagal memuat data', 'error');
  }
}

document.getElementById('load-more').addEventListener('click', loadSuratMasuk);

// Initial load
loadSuratMasuk();
```

### Example 4: Detail View with Load Data

**HTML:**
```html
<div id="surat-detail">
  <h2 id="nomor"></h2>
  <p id="pengirim"></p>
  <p id="perihal"></p>
  <button id="edit-btn">Edit</button>
  <button id="delete-btn">Hapus</button>
</div>
```

**JavaScript:**
```javascript
import api from './js/api.js';
import { config } from './js/config.js';
import { getQueryParam } from './js/utils.js';
import { uiState } from './js/ui-state.js';

const suratId = getQueryParam('id');

async function loadDetail() {
  try {
    uiState.showLoadingOverlay();

    const surat = await api.get(
      config.ENDPOINTS.suratMasuk.get.replace(':id', suratId)
    );

    document.getElementById('nomor').textContent = surat.nomor;
    document.getElementById('pengirim').textContent = surat.pengirim;
    document.getElementById('perihal').textContent = surat.perihal;

    uiState.hideLoadingOverlay();
  } catch (error) {
    uiState.hideLoadingOverlay();
    uiState.showToast('Gagal memuat detail', 'error');
  }
}

document.getElementById('delete-btn').addEventListener('click', async () => {
  const confirmed = await uiState.confirm('Yakin akan menghapus?');
  if (confirmed) {
    await api.delete(config.ENDPOINTS.suratMasuk.delete.replace(':id', suratId));
    uiState.showToast('Surat berhasil dihapus', 'success');
    window.location.href = '/surat_masuk_list_view.html';
  }
});

loadDetail();
```

## 🔗 Integration Checklist

- [ ] Update `config.js` dengan GAS deployment URL
- [ ] Copy semua file ke folder `frontend/js/`
- [ ] Update 30 HTML modules dengan import dan integrasi
- [ ] Test login flow
- [ ] Test CRUD operations untuk setiap form
- [ ] Test error handling (401, 403, 500)
- [ ] Test file uploads
- [ ] Test permission checks
- [ ] Test offline handling
- [ ] Security audit (XSS, CSRF, auth)

## ⚠️ Error Handling

API module automatically handles:
- Network errors (dengan retry & exponential backoff)
- Timeout errors (default 30 seconds)
- 401 Unauthorized (auto token refresh atau redirect to login)
- 403 Forbidden (permission denied toast)
- 500+ Server errors (retry dengan backoff)

Custom error handling:

```javascript
try {
  const result = await api.post('/api/endpoint', data);
} catch (error) {
  if (error.statusCode === 401) {
    // Unauthorized
  } else if (error.statusCode === 403) {
    // Forbidden
  } else if (error.statusCode === 400) {
    // Validation error
    console.log('Field errors:', error.responseData.errors);
  } else {
    // Other error
  }
}
```

## 📝 Backend Contract (Expected from GAS)

### Response Format

```json
{
  "success": true,
  "message": "Sukses!",
  "data": { },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Error Response Format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": "Email tidak valid",
    "phone": "Nomor telepon tidak valid"
  },
  "statusCode": 400
}
```

### Authentication Header

```
Authorization: Bearer <jwt_token>
```

### Pagination

```
GET /api/endpoint?page=1&limit=20
Response: { data: [...], total: 100, page: 1, limit: 20 }
```

---

**Version:** 1.0.0  
**Last Updated:** 2024-01-15  
**Compatibility:** Google Apps Script Backend v60+ Endpoints
