# e-SURAT UMKM Landing Page - Setup & Integration Guide

## File Structure

```
frontend web surate 321/
├── src/
│   ├── pages/
│   │   └── Landing.jsx          ← React component (copy here)
│   ├── App.jsx
│   └── main.jsx
├── tailwind.config.js            ← Copy this
├── package.json
└── vite.config.js                ← Jika menggunakan Vite
```

## Installation Steps

### 1. Copy Files to Repository

```bash
# Copy Landing component
cp Landing.jsx ~/path-to-repo/src/pages/

# Copy Tailwind config
cp tailwind.config.js ~/path-to-repo/

# Copy design tokens (reference)
cp DESIGN_TOKENS.md ~/path-to-repo/docs/
```

### 2. Install Dependencies (jika belum ada)

```bash
# React + Tailwind
npm install react react-dom
npm install -D tailwindcss postcss autoprefixer

# Lucide icons (included dalam component)
npm install lucide-react
```

### 3. Setup Tailwind CSS

**a) Create `postcss.config.js`:**
```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**b) Create `src/index.css`:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom utilities */
@layer components {
  .btn-primary {
    @apply bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition transform hover:scale-105;
  }

  .btn-secondary {
    @apply border border-slate-600 hover:border-slate-500 text-white px-8 py-3 rounded-lg font-semibold transition hover:bg-slate-800/50;
  }

  .card-base {
    @apply bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 rounded-lg p-6;
  }
}
```

**c) Import in `src/main.jsx`:**
```jsx
import './index.css'
```

### 4. Use Landing Component in App.jsx

```jsx
import Landing from './pages/Landing'

export default function App() {
  return <Landing />
}
```

### 5. Test Locally

```bash
npm run dev
```

Visit `http://localhost:5173` and verify:
- ✅ Navbar scrolls smoothly
- ✅ Dark theme renders correctly
- ✅ Cyan/blue accents visible
- ✅ Responsive on mobile (use DevTools)
- ✅ All sections load without errors

---

## API Integration (Next Step)

The Landing component currently uses **mock data**. To integrate with your GAS backend:

### Step 1: Create API Module

Create `src/lib/api.js`:
```js
const API_BASE = 'https://script.google.com/macros/d/{DEPLOYMENT_ID}/usercoderun';

export async function fetchStats() {
  try {
    const res = await fetch(`${API_BASE}?action=getStats`);
    return res.json();
  } catch (error) {
    console.error('Stats fetch failed:', error);
    return null;
  }
}

export async function fetchAlerts() {
  try {
    const res = await fetch(`${API_BASE}?action=getAlerts`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    return res.json();
  } catch (error) {
    console.error('Alerts fetch failed:', error);
    return null;
  }
}
```

### Step 2: Update Landing Component

Replace mock data section:
```jsx
import { useEffect, useState } from 'react';
import { fetchStats, fetchAlerts } from '../lib/api';

export default function Landing() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState(null);

  useEffect(() => {
    fetchStats().then(setStats);
    fetchAlerts().then(setAlerts);
  }, []);

  // Replace mock data with state values
  return (
    // ... component JSX using stats/alerts
  );
}
```

### Step 3: Backend Endpoints Required

Your GAS backend should expose:

**GET /getStats**
```json
{
  "nomorTerakit": "0119/SBANK/TSE/JXI/2028",
  "suratMasuk": 142,
  "suratKeluar": 87,
  "kontrakAktif": 23
}
```

**GET /getAlerts** (requires auth)
```json
{
  "alerts": [
    {
      "type": "warning",
      "title": "Kontrak Sewa Gudang Utama",
      "id": "No: 004/RR.KM/2026 - PT Logistik Nusantara",
      "days": "H-7"
    }
  ]
}
```

---

## Deployment to Vercel

### 1. Prepare Build

```bash
npm run build
```

### 2. Deploy

**Option A: CLI**
```bash
npm i -g vercel
vercel --prod
```

**Option B: Git Integration**
```bash
git push origin main
# Vercel auto-deploys on push
```

### 3. Configure Environment Variables

Create `.env.production`:
```
VITE_API_BASE=https://script.google.com/macros/d/{YOUR_DEPLOYMENT_ID}/usercoderun
```

Update `src/lib/api.js`:
```js
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';
```

---

## Performance Checklist

- ✅ **LCP (Largest Contentful Paint):** Hero title < 2.5s
  - Fonts loaded via system fonts (no external font requests)
  - Hero image (when added) with `fetchpriority="high"`

- ✅ **FID/INP (Interactivity):** Button clicks responsive < 100ms
  - No heavy JS on page load

- ✅ **CLS (Cumulative Layout Shift):** < 0.1
  - All media sized with aspect-ratio
  - No unsized images

---

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari 14+

---

## Common Issues & Fixes

### Issue: Tailwind styles not applying

**Fix:** Clear build cache and restart dev server
```bash
rm -rf node_modules/.vite
npm run dev
```

### Issue: Cyan/Blue accent not showing

**Fix:** Check `tailwind.config.js` colors are merged correctly
```js
// Verify in config:
colors: {
  cyan: { 400: '#06B6D4' },
  blue: { 500: '#3B82F6' },
}
```

### Issue: Mobile layout broken

**Fix:** Verify responsive prefixes in JSX
```jsx
// Good: mobile-first
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4"

// Bad: desktop-first
className="flex flex-row md:flex-col"
```

---

## Next Steps

1. ✅ Copy component files to repo
2. ✅ Setup Tailwind & dependencies
3. ✅ Test locally on mobile + desktop
4. ✅ Integrate GAS API endpoints
5. ✅ Setup CI/CD (GitHub Actions → Vercel auto-deploy)
6. ✅ Custom domain setup on Vercel
7. ✅ SEO optimization (meta tags, og:image, schema.org)

---

## Support & Questions

For issues related to:
- **Component code:** Check `Landing.jsx` comments
- **Design tokens:** See `DESIGN_TOKENS.md`
- **GAS integration:** Refer to backend repository docs

