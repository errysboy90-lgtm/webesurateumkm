# Design Token e-SURAT UMKM v3.2.1

## Color Palette (dari Stitch Design)

### Primary
- **Cyan/Blue Accent:** `#06B6D4` (cyan-400) → `#3B82F6` (blue-500)
  - Usage: Buttons, highlights, verification badges, accent elements
  - Reason: Brand identity for trust & technology

### Neutral (Dark Theme)
- **Background Base:** `#09090B` (slate-950) — deepest background
- **Background Secondary:** `#0F172A` (slate-900) — cards, sections
- **Background Tertiary:** `#1E293B` (slate-800) — hover states, elevated surfaces
- **Border:** `#334155` (slate-700) — card borders, dividers
- **Text Primary:** `#FFFFFF` — headlines, main content
- **Text Secondary:** `#CBD5E1` (slate-300) — nav, secondary copy
- **Text Tertiary:** `#94A3B8` (slate-400) — descriptions, subtle text

### Status Colors
- **Success:** `#22C55E` (green-500) — verified badges, checkmarks
- **Warning:** `#EF4444` (red-500) — alerts, H-7 deadlines
- **Info:** `#8B5CF6` (purple-500) — H-30 notifications
- **Secondary Warning:** `#F97316` (orange-500) — H-60 notifications

## Typography

### Font Stack
- **Sans Serif:** Inter, Geist, system-ui
- **Weight Usage:**
  - Headings (H1-H3): 600-700 (bold)
  - Body copy: 400 (regular)
  - Labels: 500 (medium)
  - Badges: 600 (semibold)

### Scale
- H1 (Hero): 3.75rem / 60px (mobile: 2.25rem)
- H2 (Section): 2.25rem / 36px (mobile: 1.875rem)
- H3 (Subsection): 1.5rem / 24px
- Body: 1rem / 16px
- Small: 0.875rem / 14px
- Tiny: 0.75rem / 12px

## Spacing

### Scale (8px base)
```
4px  = 0.5 (gap-0.5)
8px  = 1 (gap-1)
12px = 3 (gap-3)
16px = 4 (gap-4)
24px = 6 (gap-6)
32px = 8 (gap-8)
48px = 12 (gap-12)
64px = 16 (gap-16)
80px = 20 (gap-20)
```

### Section Padding
- Desktop: 80px (top/bottom)
- Tablet: 64px
- Mobile: 32px

## Components

### Navigation Bar
- **State:** Transparent until scroll > 50px
- **Scrolled:** `bg-slate-950/95 backdrop-blur-md border-b border-slate-800`
- **Height:** 64px
- **Interaction:** Smooth 300ms transition

### Hero Section
- **Layout:** 2-col grid (text + preview card)
- **Breakpoint:** Stacked on mobile
- **Preview Card:** Backdrop blur, border glow effect (subtle gradient glow, not excessive)

### Feature Cards
- **Grid:** 2 cols on desktop, 1 col on mobile
- **Background:** Gradient `from-slate-800/30 to-slate-900/30`
- **Border:** `border-slate-700/50`, hover → `border-slate-600`
- **Hover Effect:** Text color shift (cyan accent deepens)

### Alert/Status Badge
- **Shape:** Pill or rounded rect
- **Color:** Match severity (red for H-7, purple for H-30, etc.)
- **Never:** Endless pulse, decorative glow on badges

### Stats Card
- **Layout:** 4-col grid (mobile: 2-col)
- **Background:** `from-slate-800/50 to-slate-900/50`
- **Value:** Bold cyan accent color
- **Trend:** Subtle slate-500 text

## Motion & Interaction

### Transitions
- Button hover: 100-150ms ease-in-out
- Icon color shift: 200ms
- Background transition: 300ms
- Scale on hover: `hover:scale-105` (CTA buttons only)

### No Animation
- No endless pulses on page load
- No floating animations on cards
- No decorative scroll-triggered effects

**Principle:** Motion only when it serves UX (hover states, focus indicators). Static by default.

## Responsiveness

### Breakpoints
- Mobile: 320-640px
- Tablet: 641-1024px
- Desktop: 1025px+

### Key Breakpoints (Tailwind)
- `sm:` 640px
- `md:` 768px
- `lg:` 1024px

### Mobile-First Approach
1. Mobile layout is default
2. Tablet optimizations at `md:`
3. Desktop enhancements at `lg:`

## Anti-Slop Checklist

✅ Palette from DESIGN.md (not default blue-purple gradient)
✅ Accent (cyan) used at key moments only (CTA, badges, icons)
✅ No decorative emoji in copy
✅ Feature cards vary in composition (not identical cards)
✅ No eyebrow badge above H1 (removed duplicative label)
✅ All nav items have real destinations
✅ Motion is purposeful (no endless loops)
✅ Glass/blur used sparingly (navbar only)
✅ Status dots mark real states (verified badges, alerts)
✅ No invented metrics (mock data clearly structured)
✅ Empty states will include cause + action (when backend integrates)
✅ Hero image in HTML with `fetchpriority="high"` (when added)

## Integration Notes

- **API Ready:** Replace mock data in component with fetch calls to GAS backend
- **Auth:** Add JWT/session token to API calls
- **State Management:** Use React hooks (useState) for local state, consider Redux for global state at scale
- **Internationalization:** Copy is Indonesian; plan for i18n if multi-language needed
- **Dark Mode:** Only dark theme implemented; add toggle if light theme needed
