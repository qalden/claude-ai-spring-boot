/**
 * Design System Theme
 *
 * Exports:
 * 1. Color tokens (matching web exactly)
 * 2. React Navigation theme object
 *
 * Token names and hex values MUST match frontend/src/theme/tokens.ts
 */

export const theme = {
  colors: {
    primary: '#7C3AED',
    primaryHover: '#6D28D9',
    primaryDark: '#4C1D95',
    primaryLight: '#F5F3FF',
    primarySoft: '#EDE9FE',
    accentNeutral: '#78716C',
    surface: '#FFFFFF',
    surfaceDark: '#1E1B29',
  },

  // React Navigation theme object
  navigationTheme: {
    dark: false,
    colors: {
      primary: '#7C3AED',        // Active tab tint, active link
      background: '#FFFFFF',     // Screen background
      card: '#FFFFFF',           // Card backgrounds
      text: '#333333',           // Primary text
      border: '#E5E5E5',         // Borders
      notification: '#7C3AED',   // Notification badge
    },
  },
};
