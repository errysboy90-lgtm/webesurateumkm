# Frontend Setup & Deployment — e-SURAT UMKM v3.2.1

## 🎯 Ringkasan
Frontend `index.html` adalah Single Page Application (SPA) vanilla JavaScript yang mengimplementasikan 4 prinsip Instant UX:
1. **Client-Side SPA Navigation** — Semua navigasi via JavaScript (0ms delay)
2. **Optimistic UI + localStorage** — Instant feedback, background sync
3. **Server-Side Caching** — 3-tier cache (CacheService, localStorage, in-memory)
4. **Batch Processing** — Efficient API calls, no loop-based individual operations

## 📋 Requirements
- Backend GAS sudah di-deploy (copy Deployment URL)
- Node.js (optional, hanya jika menggunakan build tools)
- GitHub account (untuk GitHub Pages) atau Vercel/Netlify account

## 🚀 Setup Langkah-demi-Langkah

### Step 1: Configure Backend URL
Buka `index.html` cari section `CONFIGURATION`:

```javascript
const CONFIG = {
  GAS_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  // ... rest of config
};
```

Replace `YOUR_DEPLOYMENT_ID` dengan ID dari backend deployment.

**Cara mendapatkan:**
1. Buka Google Apps Script project
2. Klik **Deploy** → lihat deployment aktif
3. Copy URL atau Deployment ID

### Step 2: Testing Local (Menggunakan Live Server)
```bash
# Install live-server globally (opsional)
npm install -g live-server

# Jalankan di folder frontend
cd frontend
live-server

# Buka browser ke: http://localhost:8080
```

Atau gunakan VS Code extension: `Live Server` (right-click → Open with Live Server)

### Step 3: Deploy ke GitHub Pages

#### Option A: Hosting di root repository
```bash
# 1. Buat repo baru di GitHub: `esurat-umkm`
# 2. Clone repo
git clone https://github.com/YOUR_USERNAME/esurat-umkm.git
cd esurat-umkm

# 3. Copy frontend files ke root
cp -r frontend/* .
# Pastikan ada: index.html, style.css (kalau pisah), app.js (kalau pisah)

# 4. Push ke GitHub
git add .
git commit -m "Initial commit: e-SURAT UMKM v3.2.1 frontend"
git push origin main

# 5. Enable GitHub Pages
#    Di GitHub: Settings → Pages → Source: main branch → Save
#    Website akan tersedia di: https://YOUR_USERNAME.github.io/esurat-umkm
```

#### Option B: Hosting di `/docs` folder
```bash
# 1-2 (sama seperti atas)

# 3. Buat folder docs
mkdir docs
cp -r frontend/* docs/

# 4-5 (sama)
#    Di GitHub: Settings → Pages → Source: main branch /docs folder
```

#### Option C: Deploy ke Vercel (Recommended)
```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy frontend folder
cd frontend
vercel

# 4. Answer prompts:
#    - Project name: esurat-umkm
#    - Directory: .
#    - Output: (default)

# Website: https://esurat-umkm.vercel.app
```

#### Option D: Deploy ke Netlify
```bash
# 1. Drag & drop `index.html` ke https://app.netlify.com/drop
# Atau via CLI:
npm i -g netlify-cli
cd frontend
netlify deploy --prod --dir .

# Website: https://esurat-umkm.netlify.app
```

## 🔧 Configuration & Customization

### Change GAS_URL Programmatically
Jika perlu mendukung multiple environments:

```javascript
// Autodetect environment
const ENV = window.location.hostname.includes('localhost')
  ? 'LOCAL'
  : 'PRODUCTION';

const GAS_URL_MAP = {
  LOCAL: 'http://localhost:3000/mock-api',
  PRODUCTION: 'https://script.google.com/macros/s/XXXX/exec'
};

CONFIG.GAS_URL = GAS_URL_MAP[ENV];
```

### Customize Color Scheme
Edit CSS variables di `<style>` tag:

```css
:root {
  --color-primary: #00d4ff;      /* Cyan accent */
  --color-secondary: #d0bcff;    /* Purple */
  --color-surface: #0d1321;      /* Dark navy */
  /* ... dll */
}
```

### Mobile Optimization
Frontend sudah mobile-first responsive. Breakpoint:
- **Mobile:** < 768px
- **Tablet:** 768px - 1024px
- **Desktop:** > 1024px

## 🧪 Testing

### Unit Test dengan Jest (Optional)
```bash
npm install --save-dev jest
npm test
```

### Manual Testing Checklist
- [ ] Load halaman utama
- [ ] Login dengan admin/admin123
- [ ] Buka Dashboard, lihat KPI update
- [ ] Navigate ke Surat Masuk
- [ ] Verify localStorage menyimpan session
- [ ] Test responsive di mobile (F12 → Toggle Device)
- [ ] Test offline mode (Chrome DevTools → Network → Offline)

## 🐛 Troubleshooting

### "GAS_URL is not configured"
**Solusi:** Copy frontend file → config GAS_URL dengan Deployment ID yang benar

### CORS Error: "No 'Access-Control-Allow-Origin' header"
**Solusi:** Pastikan GAS deployment setting: "Who has access: Anyone"

### localStorage tidak bekerja di private/incognito mode
**Solusi:** Gunakan in-memory cache sebagai fallback

### API return 404
**Solusi:** Periksa:
1. Backend sudah di-deploy?
2. GAS_URL benar?
3. Action name di frontend sesuai dengan backend handler?

## 📊 Architecture — 4 Prinsip Instant UX

### 1. Client-Side SPA Navigation
```javascript
// Navigasi instant tanpa reload
function navigateTo(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(`section-${sectionId}`).classList.add('active');
}
// Delay: 0ms ✅
```

### 2. Optimistic UI + localStorage
```javascript
// Update UI langsung (optimistic)
function addRecord(record) {
  cart.push(record);
  updateUI(); // Instant ✅
  localStorage.setItem('app_cart', JSON.stringify(cart));

  // Background sync (non-blocking)
  apiPost('addRecord', { data: record })
    .then(() => showToast('Saved to backend ✅'))
    .catch(() => showToast('Offline mode — will sync later'));
}
// User feedback: instant ✅
```

### 3. Server-Side Caching (3-tier)
```
API Request
   ↓
1. Check localStorage (0ms)
   ↓ miss
2. Fetch from GAS + CacheService (500ms avg)
   ↓
3. Store in localStorage (0ms)
   ↓
Display ✅
```

### 4. Batch Processing
```javascript
// ❌ WRONG: Loop individual API calls (slow)
for (const item of items) {
  await apiPost('addItem', { data: item });
}

// ✅ RIGHT: Single batch call
await apiPost('addItemsBatch', { data: items });
```

## 📝 File Structure
```
frontend/
├── index.html          # Complete SPA (HTML + CSS + JS inline)
├── README_FRONTEND.md  # This file
└── (optional)
    ├── style.css       # If separated
    └── app.js          # If separated
```

## 🔐 Security Considerations

### localStorage Limitations
- Stored as plain text (no encryption)
- Vulnerable to XSS attacks
- Clear sensitive data setelah logout

```javascript
function logout() {
  appState.clearSession(); // Clears token & user dari localStorage
  localStorage.clear(); // Recommended
  window.location = '/login';
}
```

### HTTPS Only
- Pastikan deploy dengan HTTPS (GitHub Pages, Vercel, Netlify support HTTPS by default)
- Never store password di localStorage (hanya token)

### Content Security Policy (CSP)
Jika perlu restrict resource loading:
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self' 'unsafe-inline';">
```

## 🚀 Performance Optimization

### Current Metrics
- **Initial Load:** ~1-2 sec (dengan GAS backend ready)
- **Navigation:** 0ms (client-side SPA)
- **API Calls:** 500ms avg (dengan cache)

### Further Optimization
1. **Lazy Load:** Gunakan Intersection Observer untuk load data on-scroll
2. **Service Worker:** Offline support & background sync
3. **Compression:** Minify CSS/JS (via Vercel/Netlify)
4. **CDN:** Serve via global CDN (Vercel, Netlify built-in)

## 📞 Support

### Common Issues & Solutions
| Issue | Solution |
|-------|----------|
| Blank page | Check browser console (F12) untuk error messages |
| Login fail | Verify backend URL & default credentials (admin/admin123) |
| Data tidak load | Check network tab (F12) → verify API responses |
| Slow response | Check CacheService di backend (invalidate cache?) |

### Debug Mode
```javascript
// Add to browser console untuk debug
localStorage.setItem('DEBUG', 'true');
// Restart app — akan log semua API calls & state changes
```

## 📚 Documentation References
- Backend Setup: `../backend-gas/README_BACKEND_SETUP.md`
- PRD Detail: `../PRD_e-SURAT_UMKM_v3.2.1_FINAL.md`
- UI/UX Design: `../Desain Stitch UIUX/e_surat_umkm_v3.2.1/DESIGN.md`

---
**Version:** 3.2.1 | **Last Updated:** 12 Desember 2026
