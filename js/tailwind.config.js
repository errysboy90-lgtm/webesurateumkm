/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary accent: Cyan to Blue gradient
        cyan: {
          400: '#06B6D4',
        },
        blue: {
          500: '#3B82F6',
          600: '#2563EB',
        },
        // Neutral: Slate dark theme
        slate: {
          950: '#09090B', // deepest background
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
          600: '#475569',
          500: '#64748B',
          400: '#94A3B8',
          300: '#CBD5E1',
          200: '#E2E8F0',
        },
        // Status colors
        green: {
          400: '#4ADE80',
          500: '#22C55E',
        },
        red: {
          400: '#F87171',
          500: '#EF4444',
        },
        purple: {
          500: '#8B5CF6',
        },
        orange: {
          500: '#F97316',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Geist', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Extended scale for precise sizing
        '2xs': '0.75rem',     // 12px
        'xs': '0.875rem',     // 14px
        'sm': '1rem',         // 16px (default body)
        'base': '1rem',
        'lg': '1.125rem',     // 18px
        'xl': '1.5rem',       // 24px
        '2xl': '1.875rem',    // 30px
        '3xl': '2.25rem',     // 36px
        '4xl': '3rem',        // 48px
        '5xl': '3.75rem',     // 60px
        '6xl': '4.5rem',      // 72px
      },
      spacing: {
        // Extended spacing: 8px base
        'px': '1px',
        '0.5': '4px',
        '1': '8px',
        '1.5': '12px',
        '2': '16px',
        '2.5': '20px',
        '3': '24px',
        '3.5': '28px',
        '4': '32px',
        '5': '40px',
        '6': '48px',
        '7': '56px',
        '8': '64px',
        '9': '72px',
        '10': '80px',
        '12': '96px',
        '14': '112px',
        '16': '128px',
        '20': '160px',
        '24': '192px',
      },
      backdropBlur: {
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      borderRadius: {
        'sm': '0.375rem',    // 6px
        'base': '0.5rem',    // 8px
        'md': '0.75rem',     // 12px
        'lg': '1rem',        // 16px
        'xl': '1.5rem',      // 24px
      },
      boxShadow: {
        'inner-glow': 'inset 0 0 20px rgba(6, 182, 212, 0.1)',
        'card': '0 4px 6px rgba(0, 0, 0, 0.1)',
      },
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
        '400': '400ms',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-glow': 'radial-gradient(ellipse 80% 80% at 50% 50%, rgba(6, 182, 212, 0.15) 0%, transparent 100%)',
      },
    },
  },
  plugins: [],
  corePlugins: {
    // Disable unused utilities for smaller bundle
    appearance: false,
  },
};
