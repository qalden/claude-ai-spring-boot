# Purple Theme Redesign — Web & Mobile

**Date:** 2026-07-07  
**Scope:** Presentation-layer reskin of web (React/Tailwind) and mobile (React Native/Expo) frontends  
**Platforms:** Web (TailAdmin) + Mobile (Expo)  
**Priority Screens:** Chat screens, Navigation chrome  
**Out of Scope:** Keycloak, Axios/RTK Query, Redux, WebSocket messaging, route structure, business logic

---

## 1. Design System Palette

All colors are defined as CSS custom properties and theme tokens, never hardcoded hex values.

### Primary Colors (Violet)

| Token | Hex | Tailwind | Purpose |
|-------|-----|----------|---------|
| `--color-primary` | `#7C3AED` | `violet-600` | Primary buttons, active nav, links, chat outgoing |
| `--color-primary-hover` | `#6D28D9` | `violet-700` | Button/link hover and pressed states |
| `--color-primary-dark` | `#4C1D95` | `violet-900` | Dark surfaces, dark-mode accents |
| `--color-primary-light` | `#F5F3FF` | `violet-50` | Subtle backgrounds, nav hover, selected rows |
| `--color-primary-soft` | `#EDE9FE` | `violet-100` | Incoming chat bubbles, badges, secondary fills |

### Neutral & Surface Colors

| Token | Hex | Purpose |
|-------|-----|---------|
| `--color-accent-neutral` | `#78716C` | Secondary text, borders, avoids cold gray |
| `--color-surface` | `#FFFFFF` | Light mode base surface |
| `--color-surface-dark` | `#1E1B29` | Dark mode base surface (violet-tinted) |

### Semantic Colors (Unchanged)

Success, warning, error, and info colors remain as defined in TailAdmin's default palette unless they visually clash with violet—in which case they are adjusted for contrast, not semantic meaning.

---

## 2. Architecture: Mirrored Tokens Approach

### 2.1 Web (React + Tailwind)

**File Structure:**
```
frontend/
├── src/
│   ├── theme/
│   │   └── tokens.ts          (NEW)
│   └── styles/
│       └── globals.css        (UPDATED - import tokens)
├── tailwind.config.js         (UPDATED - extends theme.colors)
└── ...
```

**Token File (`frontend/src/theme/tokens.ts`):**

```typescript
/**
 * Design System Tokens
 * 
 * This file is the single source of truth for all brand colors.
 * Changes here flow into Tailwind config and are used by all components.
 * 
 * DO NOT hardcode hex values in components—always reference tokens here.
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
```

**Tailwind Config Update (`frontend/tailwind.config.js`):**

```javascript
import { tokens } from './src/theme/tokens';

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
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
```

**CSS Custom Properties (`frontend/src/styles/globals.css`):**

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --color-primary: #7C3AED;
  --color-primary-hover: #6D28D9;
  --color-primary-dark: #4C1D95;
  --color-primary-light: #F5F3FF;
  --color-primary-soft: #EDE9FE;
  --color-accent-neutral: #78716C;
  --color-surface: #FFFFFF;
  --color-surface-dark: #1E1B29;
}

/* ... rest of globals.css unchanged ... */
```

**Component Usage Pattern:**

Old (hardcoded indigo):
```jsx
<button className="bg-indigo-600 text-white hover:bg-indigo-700">Click me</button>
```

New (brand tokens):
```jsx
<button className="bg-brand-primary text-white hover:bg-brand-primary-hover">Click me</button>
```

---

### 2.2 Mobile (React Native + Expo)

**File Structure:**
```
mobile/
├── src/
│   ├── config/
│   │   └── theme.ts           (NEW)
│   ├── navigation/
│   │   └── RootNavigator.tsx  (UPDATED - wire theme)
│   ├── screens/
│   └── components/
└── ...
```

**Theme File (`mobile/src/config/theme.ts`):**

```typescript
/**
 * Design System Theme
 * 
 * Matches web tokens exactly (identical hex values).
 * Exported as both StyleSheet constants and React Navigation theme.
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

  // React Navigation theme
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
```

**Integration in RootNavigator:**

```typescript
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { theme } from '../config/theme';

const Tab = createBottomTabNavigator();

export function RootNavigator() {
  return (
    <NavigationContainer theme={theme.navigationTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.accentNeutral,
          // ... other options
        })}
      >
        {/* Tab screens */}
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

**Component Usage Pattern:**

```typescript
import { StyleSheet } from 'react-native';
import { theme } from '../config/theme';

const styles = StyleSheet.create({
  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
```

---

## 3. Priority Screens: Chat & Navigation

### 3.1 Chat Screens

**Conversation List:**
- **Unread badge:** `bg-brand-primary text-white` (web), `backgroundColor: theme.colors.primary` (mobile)
- **Unread row background:** `bg-brand-primary-light` (web), light violet background (mobile)
- **Hover state:** `hover:bg-brand-primary-light` (web), slight transparency on mobile
- **Secondary text:** `text-brand-accent-neutral` for preview and timestamps

**Message Bubbles (using react-native-gifted-chat on mobile):**

*Outgoing messages:*
- Background: `--color-primary` (`#7C3AED`)
- Text color: `#FFFFFF` (white)
- Border radius: 16px (rounded)

*Incoming messages:*
- Background: `--color-primary-soft` (`#EDE9FE`)
- Text color: `#333333` (dark gray for contrast)
- Border radius: 16px (rounded)

**Mobile GiftedChat Integration:**

```typescript
import { GiftedChat } from 'react-native-gifted-chat';
import { theme } from '../config/theme';

export function ChatScreen() {
  return (
    <GiftedChat
      messages={messages}
      onSend={onSend}
      user={currentUser}
      renderBubble={(props) => (
        <Bubble
          {...props}
          wrapperStyle={{
            right: { backgroundColor: theme.colors.primary },
            left: { backgroundColor: theme.colors.primarySoft },
          }}
          textStyle={{
            right: { color: '#FFFFFF' },
            left: { color: '#333333' },
          }}
        />
      )}
      renderSend={(props) => (
        <Send {...props} containerStyle={{ justifyContent: 'center' }}>
          <View style={{ paddingRight: 8 }}>
            <Button
              title="Send"
              color={theme.colors.primary}
              onPress={() => {/* ... */}}
            />
          </View>
        </Send>
      )}
      renderInputToolbar={(props) => (
        <InputToolbar
          {...props}
          containerStyle={{
            borderTopColor: theme.colors.accentNeutral,
          }}
        />
      )}
    />
  );
}
```

**Compose Area:**
- **Input border:** `border-brand-accent-neutral` (web), `borderColor: theme.colors.accentNeutral` (mobile)
- **Send button:** `bg-brand-primary` (web), `backgroundColor: theme.colors.primary` (mobile)
- **Button hover:** `hover:bg-brand-primary-hover` (web only)

---

### 3.2 Navigation Chrome

**Web: Sidebar**
- **Logo/brand text:** `text-brand-primary`
- **Active nav item:**
  - Border-left: `4px solid` in `--color-primary`
  - Background: `bg-brand-primary-light`
  - Text: `text-brand-primary`
  - Font-weight: 500
- **Inactive nav item:**
  - Border-left: 4px transparent (visual spacing)
  - Background: white
  - Text: `text-gray-800`
- **Hover state:** `hover:bg-brand-primary-light` (inactive items)

**Web: Top Bar**
- **Page title:** `text-gray-900`
- **Subtitle/breadcrumb:** `text-brand-accent-neutral`
- **Primary action button:** `bg-brand-primary text-white hover:bg-brand-primary-hover`
- **User avatar:** `bg-brand-primary-light` with `text-brand-primary` initials

**Mobile: Bottom Tab Bar (Stack-based)**
- **Active tab:**
  - Icon & label: `color: theme.colors.primary` (or React Navigation tint)
  - Top border: `3px solid theme.colors.primary`
- **Inactive tab:**
  - Icon & label: `color: theme.colors.accentNeutral`
  - No top border (or transparent)
- **Tab height:** Standard React Navigation bottom tab height (~60px)

**Mobile: Stack Header**
- **Title:** `color: gray-900`
- **Back button:** `color: theme.colors.primary`
- **Header background:** `theme.colors.surface`

---

## 4. Global Color Sweep

### 4.1 Web Components to Update

1. **Buttons & CTAs**
   - Primary button: Replace `indigo` → `brand-primary`
   - Primary hover: Replace `indigo-700` → `brand-primary-hover`
   - All `.btn-primary` component variants

2. **Form Elements**
   - Focus rings: Replace `ring-indigo` → `ring-brand-primary`
   - Focus border: Replace `border-indigo` → `border-brand-primary`
   - Checkbox/toggle checked: Replace `indigo` → `brand-primary`

3. **Navigation & Sidebar**
   - Active nav item: See section 3.2 above
   - Active link underline: `border-brand-primary`
   - Breadcrumb active text: `text-brand-primary`

4. **Status & Indicators**
   - Badge/chip backgrounds: `bg-brand-primary` (primary), `bg-brand-primary-soft` (secondary)
   - Badge text: `text-brand-primary` (on light background), `text-white` (on primary background)
   - Unread indicators: `bg-brand-primary`
   - Loading spinners: Use `brand-primary` color

5. **Charts & Data Visualization** (if using ApexCharts or Recharts)
   - Primary series color: `#7C3AED` (violet-600)
   - Secondary series: Use Tailwind's secondary palette (gray/slate) for contrast
   - Chart accent (gridlines, tooltips): `#EDE9FE` or `#78716C`
   - No hardcoded hex—reference tokens

6. **Miscellaneous**
   - Links: `text-brand-primary hover:text-brand-primary-hover`
   - Dividers/borders: `border-gray-200` (unchanged) or `border-brand-accent-neutral` for secondary dividers
   - Focus outlines: Use Tailwind's `focus:ring-2 focus:ring-brand-primary`

### 4.2 Mobile Components to Update

1. **Buttons**
   - Primary button: `backgroundColor: theme.colors.primary`
   - Pressed state: `backgroundColor: theme.colors.primaryHover`

2. **Form Elements**
   - Input border: `borderColor: theme.colors.accentNeutral`
   - Input focus: `borderColor: theme.colors.primary` + thicker border
   - Checkbox checked: `backgroundColor: theme.colors.primary`

3. **Navigation** (see section 3.2)

4. **Status & Indicators**
   - Badge/chip: `backgroundColor: theme.colors.primary` (primary), `theme.colors.primarySoft` (secondary)
   - Unread count: `backgroundColor: theme.colors.primary`, `color: '#FFFFFF'`

5. **Screens & Cards**
   - Card background: `backgroundColor: theme.colors.surface`
   - Card border: `borderColor: theme.colors.accentNeutral`

---

## 5. Dependencies

### 5.1 Web
No new dependencies. Tailwind CSS is already in use; we extend its theme config.

### 5.2 Mobile
Add the following to `mobile/package.json`:

```json
{
  "dependencies": {
    "react-native-gifted-chat": "^2.4.0"
  }
}
```

Other required packages (React Navigation, etc.) are assumed to be present. Verify with `yarn list react-navigation` before implementation.

---

## 6. File Locations & Responsibilities

| Platform | Token File | Config File | Usage |
|----------|------------|-------------|-------|
| **Web** | `frontend/src/theme/tokens.ts` | `frontend/tailwind.config.js` | Tailwind classes (`bg-brand-primary`, etc.) |
| **Mobile** | `mobile/src/config/theme.ts` | `mobile/src/config/theme.ts` | StyleSheet constants + React Navigation theme |

### Keeping Them In Sync

1. **Token values** are identical in both files (copy/paste the hex values).
2. **Token names** follow the same pattern (e.g., `colorPrimary` in both).
3. **When updating the palette:** Change both files and verify the color displays consistently on both platforms.
4. **Future:** If drift becomes a pain, consider migrating to a shared tokens package (monorepo approach).

---

## 7. Implementation Phases

### Phase 1: Infrastructure (No Breaking Changes)
- Create `frontend/src/theme/tokens.ts`
- Create `mobile/src/config/theme.ts`
- Update `frontend/tailwind.config.js` to extend colors from tokens
- Update `frontend/src/styles/globals.css` with CSS custom properties
- Add `react-native-gifted-chat` to mobile dependencies

### Phase 2: Global Color Sweep
- Replace all `indigo`, `primary-*` color classes with `brand-*` equivalents (web)
- Replace all hardcoded hex color values in StyleSheet definitions with theme constants (mobile)
- Test all components for visual correctness

### Phase 3: Chat Screens
- Restyle conversation list (unread badges, hover states)
- Implement GiftedChat bubble customization (outgoing/incoming colors)
- Restyle compose area (input border, send button)
- Verify message UI on both platforms

### Phase 4: Navigation Chrome
- Web: Restyle sidebar active/inactive states, top bar buttons and user menu
- Mobile: Wire React Navigation theme, configure tab bar colors
- Verify active/inactive navigation states on both platforms

### Phase 5: Polish & Testing
- Dark mode verification (if already implemented)
- Contrast checking (WCAG AA minimum)
- Cross-browser and device testing
- Existing tests remain unchanged (no behavior changes)

---

## 8. Success Criteria

✅ All color references trace back to token files (no stray hex codes)  
✅ Web and mobile token files have identical names and values  
✅ Chat screens display correctly (bubbles, badges, compose)  
✅ Navigation chrome is visually cohesive (sidebar and tab bar)  
✅ Hover/active/focus states are consistent across platforms  
✅ No changes to route structure, Keycloak, Redux, or business logic  
✅ Existing tests still pass  
✅ App builds and runs without console errors  
✅ Future developers can swap the palette by editing one file (per platform)  

---

## 9. Out of Scope (Read-Only)

- ❌ Keycloak authentication integration
- ❌ Axios interceptors, RTK Query endpoints, request/response shapes
- ❌ Redux store structure, slices, reducers, selectors, middleware
- ❌ WebSocket/STOMP messaging logic or real-time transport wiring
- ❌ Form validation rules (restyle fields only, don't change validation)
- ❌ API contracts or DTOs
- ❌ Route/screen structure or navigation logic
- ❌ Environment config, build scripts, CI/CD pipelines
- ❌ Adding new dark mode if it doesn't already exist

---

## 10. Future Considerations

1. **Shared Tokens Package:** If token management becomes painful (drift between web/mobile), migrate to a shared npm package or monorepo workspace.
2. **Design Tokens Format:** Consider adopting a design tokens standard (JSON/YAML) if the palette grows.
3. **Dark Mode:** If dark mode is added later, extend `theme.ts` and `tokens.ts` with a `dark:` variant layer.
4. **Component Library:** If a shared component library is built, use these tokens as the foundation.

---

## Appendix: Hex Reference

For quick lookup during implementation:

```
Primary Violet:
  --color-primary:        #7C3AED  (violet-600)
  --color-primary-hover:  #6D28D9  (violet-700)
  --color-primary-dark:   #4C1D95  (violet-900)
  --color-primary-light:  #F5F3FF  (violet-50)
  --color-primary-soft:   #EDE9FE  (violet-100)

Neutral:
  --color-accent-neutral: #78716C  (warm stone gray)
  --color-surface:        #FFFFFF  (white)
  --color-surface-dark:   #1E1B29  (dark violet-tinted)
```