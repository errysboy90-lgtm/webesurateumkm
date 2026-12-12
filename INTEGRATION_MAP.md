# Frontend Integration Map

Mapping of 30 frontend modules to backend API endpoints and integration status.

---

## 📋 Integration Status Legend

| Status | Symbol | Meaning |
|--------|--------|---------|
| Ready | ✅ | Framework complete, example provided |
| Priority | 🔴 | High priority, should integrate first |
| Planned | ⏱️ | Will integrate, low priority |
| Optional | ⚪ | Optional feature, can skip |

---

## 🔐 Authentication & Core (3 modules)

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 1 | Landing Page | `landing.html` | - | - | ✅ |
| 2 | Login | `login.html` | `/api/auth/login` | POST | 🔴 |
| 3 | Dashboard | `dashboard.html` | `/api/auth/verify` | GET | ⏱️ |

### Implementation Notes:
- **Login**: Form handler example in `example-form-tambah-surat-masuk.js`
- **Dashboard**: Use auth state listeners to update UI on login/logout
- **Landing**: Static page, no API integration needed

---

## 📮 Surat Masuk (Incoming Letters) - 4 modules

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 4 | Tambah Surat Masuk | `form_tambah_surat_masuk.html` | `/api/surat_masuk` | POST | 🔴✅ |
| 5 | List Surat Masuk v1 | `surat_masuk_list_view_v1.html` | `/api/surat_masuk` | GET | 🔴 |
| 6 | List Surat Masuk v2 | `surat_masuk_list_view_v2.html` | `/api/surat_masuk` | GET | ⏱️ |
| 7 | Detail Surat Masuk | `detail_surat_masuk.html` | `/api/surat_masuk/:id` | GET | ⏱️ |

### Implementation Notes:
- **Tambah Surat Masuk**: Complete example in `example-form-tambah-surat-masuk.js`
- **List Views**: Use `api.get()` with pagination params (`page`, `limit`)
- **Detail View**: Use `getQueryParam('id')` to get ID from URL
- **Updates**: Use `api.put()` for status changes (processed, archived)
- **Delete**: Use `api.delete()` with confirmation modal

---

## 📤 Surat Keluar (Outgoing Letters) - 3 modules

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 8 | Tambah Surat Keluar | `form_tambah_surat_keluar.html` | `/api/surat_keluar` | POST | 🔴 |
| 9 | List Surat Keluar | `surat_keluar_list_view.html` | `/api/surat_keluar` | GET | 🔴 |
| 10 | Detail Surat Keluar | `detail_surat_keluar.html` | `/api/surat_keluar/:id` | GET | ⏱️ |

### Implementation Notes:
- **Same pattern as Surat Masuk**
- Endpoints use `/api/surat_keluar` instead
- May have different fields (recipient instead of sender)

---

## 📋 Kontrak Masuk (Incoming Contracts) - 3 modules

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 11 | Tambah Kontrak Masuk | `form_tambah_kontrak_masuk.html` | `/api/kontrak_masuk` | POST | 🔴 |
| 12 | List Kontrak Masuk | `kontrak_masuk_list_view.html` | `/api/kontrak_masuk` | GET | 🔴 |
| 13 | Detail Kontrak Masuk | `detail_kontrak_masuk.html` | `/api/kontrak_masuk/:id` | GET | ⏱️ |

### Implementation Notes:
- **Same pattern as Surat**
- May include contract value, parties, duration fields
- File upload for contract documents

---

## 📋 Kontrak Keluar (Outgoing Contracts) - 3 modules

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 14 | Tambah Kontrak Keluar | `form_tambah_kontrak_keluar.html` | `/api/kontrak_keluar` | POST | 🔴 |
| 15 | List Kontrak Keluar | `kontrak_keluar_list_view.html` | `/api/kontrak_keluar` | GET | 🔴 |
| 16 | Detail Kontrak Keluar | `detail_kontrak_keluar.html` | `/api/kontrak_keluar/:id` | GET | ⏱️ |

### Implementation Notes:
- **Same pattern as Surat Keluar**

---

## 👥 CRM Kontak (Contact Management) - 4 modules

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 17 | Tambah Kontak CRM | `form_tambah_kontak_crm.html` | `/api/crm_kontak` | POST | 🔴 |
| 18 | List Kontak CRM | `crm_kontak_list_view.html` | `/api/crm_kontak` | GET | 🔴 |
| 19 | Detail Kontak CRM | `detail_crm_kontak.html` | `/api/crm_kontak/:id` | GET | ⏱️ |
| 20 | Edit Kontak CRM | `form_edit_kontak_crm.html` | `/api/crm_kontak/:id` | PUT | ⏱️ |

### Implementation Notes:
- **Search**: Use `/api/crm_kontak/search?q=keyword`
- **Fields**: nama, email, phone, alamat, kota, provinsi, negara
- **Validation**: Phone number and email validation using utils
- **Edit**: Populate form from detail view, then PUT

---

## 📄 E-Faktur (Electronic Invoice) - 2 modules

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 21 | Upload E-Faktur | `form_upload_e_faktur.html` | `/api/e_faktur/upload` | POST | 🔴 |
| 22 | List E-Faktur | `e_faktur_list_view.html` | `/api/e_faktur` | GET | ⏱️ |

### Implementation Notes:
- **Upload**: XML file, use file chunking for large files
- **Verification**: GET `/api/e_faktur/:id/verify` for QR verification
- **Progress**: Show upload progress in modal

---

## 👨‍💼 Admin - Users (2 modules)

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 23 | Tambah Pengguna | `form_tambah_pengguna_admin.html` | `/api/users` | POST | 🔴 |
| 24 | List Pengguna | `admin_users_list_view.html` | `/api/users` | GET | ⏱️ |

### Implementation Notes:
- **Permissions**: Check `auth.isAdmin()` before showing
- **Create**: Email, name, role (admin, editor, viewer)
- **Delete**: Soft delete recommended
- **Change Password**: PUT `/api/users/:id` or POST `/api/users/:id/change-password`

---

## 🏢 Admin - Master Data (3 modules)

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 25 | Pejabat Penandatangan | `form_pejabat_penandatangan.html` | `/api/pejabat_penandatangan` | POST | ⏱️ |
| 26 | Company Profile | `admin_company_profile.html` | `/api/company/profile` | GET/PUT | ⏱️ |
| 27 | Settings | `admin_settings.html` | `/api/company/settings` | GET/PUT | ⚪ |

### Implementation Notes:
- **Officers**: Name, title, signature upload
- **Company**: Organization info (name, address, phone, email)
- **Settings**: Global configuration options

---

## 📊 Reporting & Tracking (2 modules)

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 28 | Radar Tenggat | `radar_tenggat_tracking.html` | `/api/surat_masuk?overdue=true` | GET | ⏱️ |
| 29 | Activity Logs | `admin_activity_logs.html` | `/api/logs` | GET | ⏱️ |

### Implementation Notes:
- **Radar Tenggat**: Calculate days until deadline, highlight overdue items
- **Logs**: Show user actions with timestamps, search by user/action/date

---

## 📤 Additional Features (1 module)

| # | Module | File | Endpoint | Method | Status |
|---|--------|------|----------|--------|--------|
| 30 | QR Verification | `qr_verification_view.html` | `/api/documents/:id/verify` | GET | ⚪ |

### Implementation Notes:
- **QR Scan**: Read QR code, verify signature
- **Display**: Show document details if valid

---

## 🎯 Integration Priority Queue

### Phase 1: Core (Priority 🔴)
1. ✅ **Login** - Auth foundation
2. ✅ **Tambah Surat Masuk** - Example provided
3. **List Surat Masuk** - Most used list view
4. **Tambah Pengguna** - Admin setup
5. **Tambah Kontrak Masuk** - Other CRUD

### Phase 2: Completion (Priority ⏱️)
6. Detail views for all entity types
7. Edit forms for all entities
8. Search & filtering
9. Export reports
10. Activity logs

### Phase 3: Polish (Priority ⚪)
11. QR verification
12. Settings
13. Advanced reporting
14. Batch operations

---

## 📐 Common Form Patterns

### Pattern 1: Simple CRUD Form
```javascript
handleFormSubmit(form, {
  endpoint: config.ENDPOINTS.module.create,
  method: 'POST',
  validate: (formData) => { /* validation */ },
  onSuccess: (response) => { /* redirect */ },
});
```

### Pattern 2: List View
```javascript
async function loadList(page = 1) {
  const data = await api.get(config.ENDPOINTS.module.list, {
    page,
    limit: 20,
  });
  renderList(data);
}
```

### Pattern 3: Detail View
```javascript
const id = getQueryParam('id');
const data = await api.get(
  config.ENDPOINTS.module.get.replace(':id', id)
);
displayDetail(data);
```

### Pattern 4: Delete with Confirmation
```javascript
const confirmed = await uiState.confirm('Yakin akan menghapus?');
if (confirmed) {
  await api.delete(endpoint);
  window.location.href = '/list.html';
}
```

### Pattern 5: File Upload
```javascript
handleFormSubmit(form, {
  endpoint: config.ENDPOINTS.upload.create,
  fileUploadEndpoint: '/api/documents/upload',
  method: 'POST',
});
```

---

## 🔒 Permission Checks

### Forms (Create/Edit)
```javascript
if (!auth.hasPermission('create_surat_masuk')) {
  uiState.showToast('Akses ditolak', 'error');
  return;
}
```

### Admin Features
```javascript
if (!auth.isAdmin()) {
  window.location.href = '/dashboard.html';
}
```

### Delete Actions
```javascript
if (!auth.hasPermission('delete_surat_masuk')) {
  deleteBtn.style.display = 'none';
}
```

---

## 🧪 Testing Checklist

For each module, test:
- [ ] Form validation works
- [ ] Submit creates/updates data
- [ ] List loads and paginates
- [ ] Detail view loads data
- [ ] Delete works with confirmation
- [ ] Error messages display
- [ ] Loading states show
- [ ] File uploads work
- [ ] Auth redirects on 401
- [ ] Permission checks work

---

## 📦 Deliverables Summary

| File | Purpose | Status |
|------|---------|--------|
| `config.js` | API endpoints & constants | ✅ Complete |
| `api.js` | HTTP client wrapper | ✅ Complete |
| `auth.js` | Authentication & permissions | ✅ Complete |
| `ui-state.js` | UI notifications & modals | ✅ Complete |
| `form-handlers.js` | Form submission handler | ✅ Complete |
| `utils.js` | Helper functions | ✅ Complete |
| `example-form-tambah-surat-masuk.js` | Integration example | ✅ Complete |
| `API_INTEGRATION_GUIDE.md` | Usage guide | ✅ Complete |
| `BACKEND_CONTRACT.md` | API specifications | ✅ Complete |
| `INTEGRATION_MAP.md` | This file | ✅ Complete |

---

## 🚀 Getting Started

1. **Setup**
   - Copy all `js/` files to frontend directory
   - Update `config.js` with GAS URL
   - Import framework in HTML files

2. **First Module** (Use as template)
   - Use `example-form-tambah-surat-masuk.js` as reference
   - Copy pattern to other forms
   - Test with backend

3. **Iterate**
   - Integrate one module at a time
   - Test thoroughly
   - Move to next priority

4. **Deploy**
   - Run security audit
   - Performance test
   - Deploy to production

---

**Version:** 1.0.0  
**Last Updated:** 2024-01-15  
**Total Modules:** 30  
**Ready for Integration:** 6 (core + examples)
