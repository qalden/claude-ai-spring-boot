/**
 * Design System Theme
 *
 * Exports:
 * 1. Color tokens: Matches web palette values (identical hex codes) but uses
 *    camelCase naming (primary, primaryHover) instead of web's colorPrimary convention
 * 2. React Navigation theme: Platform-specific theme object including colors
 *    for UI elements (navigation, backgrounds) that may not exist in design tokens
 *
 * Keep token values in sync with frontend/src/theme/tokens.ts manually
 * (or migrate to a shared package if sync becomes painful)
 */

const PRIMARY_COLOR = '#7C3AED';

interface Theme {
  colors: {
    primary: string;
    primaryHover: string;
    primaryDark: string;
    primaryLight: string;
    primarySoft: string;
    accentNeutral: string;
    surface: string;
    surfaceDark: string;
  };
  navigationTheme: {
    dark: boolean;
    colors: {
      primary: string;
      background: string;
      card: string;
      text: string;
      border: string;
      notification: string;
    };
    fonts: {
      regular: {
        fontFamily: string;
        fontWeight: '400' | '500' | '600' | '700';
      };
      medium: {
        fontFamily: string;
        fontWeight: '400' | '500' | '600' | '700';
      };
      bold: {
        fontFamily: string;
        fontWeight: '400' | '500' | '600' | '700';
      };
      heavy: {
        fontFamily: string;
        fontWeight: '400' | '500' | '600' | '700';
      };
    };
  };
}

export const theme: Theme = {
  colors: {
    primary: PRIMARY_COLOR,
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
      primary: PRIMARY_COLOR,    // Active tab tint, active link
      background: '#FFFFFF',     // Screen background
      card: '#FFFFFF',           // Card backgrounds
      text: '#333333',           // Primary text
      border: '#E5E5E5',         // Borders
      notification: PRIMARY_COLOR, // Notification badge
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: '400',
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500',
      },
      bold: {
        fontFamily: 'System',
        fontWeight: '600',
      },
      heavy: {
        fontFamily: 'System',
        fontWeight: '700',
      },
    },
  },
};
