import { tokens } from './src/theme/tokens';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: tokens.colorPrimary,
          'primary-hover': tokens.colorPrimaryHover,
          'primary-dark': tokens.colorPrimaryDark,
          'primary-light': tokens.colorPrimaryLight,
          'primary-soft': tokens.colorPrimarySoft,
          'accent-neutral': tokens.colorAccentNeutral,
          surface: tokens.colorSurface,
          'surface-dark': tokens.colorSurfaceDark,
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '4.5': '1.125rem',
        '5.5': '1.375rem',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
