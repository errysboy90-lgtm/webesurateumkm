# Backend Contract Specification

API contract between frontend integration framework and Google Apps Script backend.

---

## 1. Response Format Standard

All API responses MUST follow this standard format:

### Success Response (HTTP 200/201)

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data here
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response (HTTP 400+)

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": {
    "fieldName": "Field-specific error message",
    "anotherField": "Another error message"
  },
  "statusCode": 400,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## 2. Authentication

### Login Endpoint

**Request:**
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
    "session_id": "sess_abc123",
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "nama": "John Doe",
      "role": "admin",
      "permissions": [
        "view_surat_masuk",
        "edit_surat_masuk",
        "delete_surat_masuk",
        "admin"
      ]
    }
  }
}
```

### Logout Endpoint

**Request:**
```
POST /api/auth/logout
Authorization: Bearer <token>
Content-Type: application/json

{
  "session_id": "sess_abc123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### Token Refresh Endpoint

**Request:**
```
POST /api/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Token refreshed",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Verify Session Endpoint

**Request:**
```
GET /api/auth/verify
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Session valid",
  "data": {
    "valid": true,
    "user": {
      "id": "user_123",
      "email": "user@example.com"
    }
  }
}
```

---

## 3. Surat Masuk (Incoming Letters) Endpoints

### Create Surat Masuk

**Request:**
```
POST /api/surat_masuk
Authorization: Bearer <token>
Content-Type: application/json

{
  "nomor_surat": "001/SM/2024",
  "pengirim": "PT ABC Indonesia",
  "perihal": "Penawaran Kerja Sama",
  "tanggal_surat": "2024-01-15T00:00:00Z",
  "lampiran_file_id": "file_abc123",
  "keterangan": "Surat penting"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Surat masuk berhasil ditambahkan",
  "data": {
    "id": "surat_123",
    "nomor_surat": "001/SM/2024",
    "pengirim": "PT ABC Indonesia",
    "perihal": "Penawaran Kerja Sama",
    "tanggal_surat": "2024-01-15T00:00:00Z",
    "tanggal_diterima": "2024-01-15T10:30:00Z",
    "status": "draft",
    "created_by": "user_123",
    "created_at": "2024-01-15T10:30:00.000Z"
  }
}
```

### Get Surat Masuk List

**Request:**
```
GET /api/surat_masuk?page=1&limit=20&status=draft
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": "surat_123",
      "nomor_surat": "001/SM/2024",
      "pengirim": "PT ABC Indonesia",
      "perihal": "Penawaran Kerja Sama",
      "tanggal_surat": "2024-01-15T00:00:00Z",
      "status": "draft",
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

### Get Surat Masuk Detail

**Request:**
```
GET /api/surat_masuk/surat_123
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": "surat_123",
    "nomor_surat": "001/SM/2024",
    "pengirim": "PT ABC Indonesia",
    "perihal": "Penawaran Kerja Sama",
    "tanggal_surat": "2024-01-15T00:00:00Z",
    "tanggal_diterima": "2024-01-15T10:30:00Z",
    "status": "draft",
    "lampiran": {
      "id": "file_abc123",
      "nama": "proposal.pdf",
      "url": "https://drive.google.com/...",
      "size": 2097152
    },
    "created_by": "user_123",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

### Update Surat Masuk

**Request:**
```
PUT /api/surat_masuk/surat_123
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "processed",
  "perihal": "Updated perihal"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Surat masuk berhasil diperbarui",
  "data": {
    "id": "surat_123",
    "nomor_surat": "001/SM/2024",
    "status": "processed",
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

### Delete Surat Masuk

**Request:**
```
DELETE /api/surat_masuk/surat_123
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Surat masuk berhasil dihapus"
}
```

### Search Surat Masuk

**Request:**
```
GET /api/surat_masuk/search?q=PT ABC&status=draft
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Search results",
  "data": [
    {
      "id": "surat_123",
      "nomor_surat": "001/SM/2024",
      "pengirim": "PT ABC Indonesia",
      "perihal": "Penawaran Kerja Sama",
      "tanggal_surat": "2024-01-15T00:00:00Z",
      "status": "draft",
      "relevance_score": 0.95
    }
  ],
  "total": 15
}
```

---

## 4. User Management Endpoints

### Create User

**Request:**
```
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "nama": "New User",
  "role": "viewer",
  "password": "temporaryPassword123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User berhasil ditambahkan",
  "data": {
    "id": "user_456",
    "email": "newuser@example.com",
    "nama": "New User",
    "role": "viewer",
    "permissions": ["view_surat_masuk"],
    "created_at": "2024-01-15T10:30:00.000Z"
  }
}
```

### Get Users List

**Request:**
```
GET /api/users?page=1&limit=20
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Users retrieved",
  "data": [
    {
      "id": "user_123",
      "email": "user@example.com",
      "nama": "John Doe",
      "role": "admin",
      "last_login": "2024-01-15T10:00:00Z",
      "created_at": "2024-01-10T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50
  }
}
```

### Update User

**Request:**
```
PUT /api/users/user_123
Authorization: Bearer <token>
Content-Type: application/json

{
  "nama": "John Updated",
  "role": "editor"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User berhasil diperbarui",
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "nama": "John Updated",
    "role": "editor"
  }
}
```

### Delete User

**Request:**
```
DELETE /api/users/user_123
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "User berhasil dihapus"
}
```

### Change Password

**Request:**
```
POST /api/users/user_123/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "current_password": "oldPassword123",
  "new_password": "newPassword456"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password berhasil diubah"
}
```

---

## 5. File Upload Endpoints

### Upload File

**Request:**
```
POST /api/documents/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

multipart fields:
- file: <file_binary>
- uploadId: "upload_123" (for chunked uploads)
- chunkIndex: 0
- totalChunks: 3
- filename: "document.pdf"
```

**Response (200/201):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "id": "file_abc123",
    "nama": "document.pdf",
    "url": "https://drive.google.com/...",
    "size": 2097152,
    "mimeType": "application/pdf",
    "uploaded_at": "2024-01-15T10:30:00.000Z"
  }
}
```

### For Chunked Upload (Large Files)

Each chunk POST to same endpoint, with `chunkIndex` to track progress.

**Final Response (all chunks complete):**
```json
{
  "success": true,
  "message": "File upload completed",
  "data": {
    "uploadId": "upload_123",
    "id": "file_abc123",
    "nama": "large_document.pdf",
    "size": 20971520,
    "chunks": 10,
    "url": "https://drive.google.com/..."
  }
}
```

---

## 6. E-Faktur Endpoints

### Upload E-Faktur

**Request:**
```
POST /api/e_faktur/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

multipart fields:
- file: <xml_file>
- nomor_faktur: "000000000000001"
```

**Response (201):**
```json
{
  "success": true,
  "message": "E-Faktur berhasil diupload",
  "data": {
    "id": "efaktur_123",
    "nomor_faktur": "000000000000001",
    "file_id": "file_xyz789",
    "status": "verified",
    "qr_code": "https://...",
    "verification_code": "HMAC_SIGNATURE_HERE",
    "uploaded_at": "2024-01-15T10:30:00.000Z"
  }
}
```

### Get E-Faktur List

**Request:**
```
GET /api/e_faktur?page=1&limit=20
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "E-Faktur list retrieved",
  "data": [
    {
      "id": "efaktur_123",
      "nomor_faktur": "000000000000001",
      "status": "verified",
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 500
  }
}
```

### Verify E-Faktur

**Request:**
```
GET /api/e_faktur/efaktur_123/verify
```

**Response (200):**
```json
{
  "success": true,
  "message": "E-Faktur verification result",
  "data": {
    "id": "efaktur_123",
    "valid": true,
    "verification_code": "HMAC_SIGNATURE_HERE",
    "signed_by": "user_123",
    "signed_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## 7. Error Codes & HTTP Status

| Status | Meaning | Example |
|--------|---------|---------|
| 200 | OK - Request successful | GET successful |
| 201 | Created - Resource created | POST successful |
| 400 | Bad Request - Validation error | Missing required fields |
| 401 | Unauthorized - No/invalid token | Token expired |
| 403 | Forbidden - No permission | User doesn't have access |
| 404 | Not Found - Resource doesn't exist | Invalid ID |
| 409 | Conflict - Duplicate resource | Duplicate email |
| 500 | Server Error | Unhandled exception |
| 503 | Service Unavailable | Maintenance/overload |

---

## 8. Pagination Standard

All list endpoints MUST support pagination:

**Request Parameters:**
```
page: 1-based page number (default: 1)
limit: Items per page (default: 20, max: 100)
```

**Response Include:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

## 9. Date/Time Format

All dates/times MUST be ISO 8601 format with UTC timezone:

```
2024-01-15T10:30:00.000Z
2024-01-15T10:30:00Z
```

---

## 10. Required Headers

### Request Headers

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
X-Request-ID: <unique_request_id> (optional, for tracing)
```

### Response Headers

```
Content-Type: application/json
X-Request-ID: <echo_request_id>
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1705338600
```

---

## 11. Validation Rules

### Email
- Format: valid email (RFC 5322)
- Max: 255 characters
- Required for login/user creation

### Password
- Min: 8 characters
- Must contain: uppercase, lowercase, number
- Cannot be same as email

### Phone Number (Indonesia)
- Format: +62xxxxxxxxx or 0xxxxxxxxx
- Length: 10-13 digits

### File Upload
- Max size: 10 MB per file
- Allowed types: .pdf, .doc, .docx, .xls, .xlsx, .xml
- Scan for malware before storing

---

## 12. Rate Limiting

- Limit: 1000 requests per hour per user
- Include `X-RateLimit-*` headers in response
- Return 429 when limit exceeded

---

## 13. Batch Operations (Future)

**Request:**
```
POST /api/batch/process
Authorization: Bearer <token>
Content-Type: application/json

{
  "requests": [
    {
      "method": "GET",
      "endpoint": "/api/surat_masuk?page=1"
    },
    {
      "method": "POST",
      "endpoint": "/api/surat_masuk",
      "data": { "nomor": "001" }
    }
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Batch processed",
  "data": [
    { "success": true, "data": [...] },
    { "success": true, "data": {...} }
  ]
}
```

---

**Backend Implementation Checklist:**

- [ ] All endpoints return standard response format
- [ ] All errors include `success: false` and error message
- [ ] Authentication via Bearer token in Authorization header
- [ ] Permission checks on all sensitive endpoints
- [ ] Proper HTTP status codes (201 for create, 404 for not found, etc.)
- [ ] Pagination on all list endpoints
- [ ] ISO 8601 dates with UTC timezone
- [ ] Input validation on all fields
- [ ] File upload with chunking support
- [ ] Rate limiting headers
- [ ] CORS headers for frontend domain
- [ ] SQL injection/XSS prevention
- [ ] Audit logging of all operations
- [ ] Error responses include field-level errors

---

**Version:** 1.0.0  
**Last Updated:** 2024-01-15  
**Compatible with:** Frontend Integration Framework v1.0.0
