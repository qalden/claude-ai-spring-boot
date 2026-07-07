/**
 * Design System Tokens
 *
 * Single source of truth for all brand colors.
 * These values are imported into tailwind.config.js and CSS custom properties.
 * DO NOT hardcode hex values in components—always reference tokens here.
 *
 * To update the palette: change values here and in mobile/src/config/theme.ts
 * (keep them in sync manually, or migrate to a shared package later)
 */

export const tokens = {
  // Primary violet palette
  colorPrimary: '#7C3AED',
  colorPrimaryHover: '#6D28D9',
  colorPrimaryDark: '#4C1D95',
  colorPrimaryLight: '#F5F3FF',
  colorPrimarySoft: '#EDE9FE',

  // Neutral & surface
  colorAccentNeutral: '#78716C',
  colorSurface: '#FFFFFF',
  colorSurfaceDark: '#1E1B29',
};
