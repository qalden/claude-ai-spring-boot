/**
 * Design System Theme
 *
 * Exports:
 * 1. Color tokens: Matches web palette values (identical hex codes) but uses
 *    camelCase naming (primary, primaryHover) instead of web's colorPrimary convention
 * 2. React Navigation theme: Platform-specific theme object including colors
 *    for UI elements (navigation, backgrounds) that may not exist in design tokens
 * 3. React Native Paper theme: MD3 theme with custom colors for form inputs and UI
 *
 * Keep token values in sync with frontend/src/theme/tokens.ts manually
 * (or migrate to a shared package if sync becomes painful)
 */

import { MD3LightTheme as DefaultTheme } from 'react-native-paper';

const PRIMARY_COLOR = '#7C3AED';
const ACCENT_NEUTRAL = '#78716C';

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
    surfaceLight: string;
    textPrimary: string;
    textSecondary: string;
    textTertiary: string;
    border: string;
    neutral: string;
    success: string;
    successLight: string;
    successDark: string;
    info: string;
    infoLight: string;
    infoDark: string;
    danger: string;
    dangerLight: string;
    dangerSoft: string;
    dangerDark: string;
    warning: string;
    warningLight: string;
    warningSoft: string;
    warningDark: string;
    gray100: string;
    gray200: string;
    gray300: string;
    gray400: string;
    gray500: string;
    gray600: string;
    gray700: string;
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
    surfaceLight: '#F9FAFB',
    textPrimary: '#1F2937',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    border: '#E5E7EB',
    neutral: '#D1D5DB',
    success: '#22C55E',
    successLight: '#D1FAE5',
    successDark: '#059669',
    info: '#3B82F6',
    infoLight: '#DBEAFE',
    infoDark: '#1D4ED8',
    danger: '#DC2626',
    dangerLight: '#FEE2E2',
    dangerSoft: '#FECACA',
    dangerDark: '#991B1B',
    warning: '#F59E0B',
    warningLight: '#FFFBEB',
    warningSoft: '#FEF3C7',
    warningDark: '#92400E',
    gray100: '#F3F4F6',
    gray200: '#E5E7EB',
    gray300: '#D1D5DB',
    gray400: '#9CA3AF',
    gray500: '#6B7280',
    gray600: '#4B5563',
    gray700: '#1F2937',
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

/**
 * React Native Paper theme with purple primary and neutral accent colors
 * Used for form inputs, checkboxes, and other UI components
 */
export const paperTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: PRIMARY_COLOR,           // #7C3AED - primary action color for focused inputs and checked checkboxes
    onSurface: '#333333',            // Text color
  },
};
