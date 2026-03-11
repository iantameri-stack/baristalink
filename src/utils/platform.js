// mobile/src/utils/platform.js
// Cross-platform helpers — iPhone, iPad, Android

import { Platform, StatusBar, Dimensions, PixelRatio } from 'react-native';

export const isIOS     = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';

// ── Screen dimensions (reactive — use useWindowDimensions in components) ──
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
export const screen = { width: SCREEN_W, height: SCREEN_H };

// ── Device type detection ──────────────────────────────────────
// iPad: iOS + short side >= 768pt
export const isIPad   = isIOS && Math.min(SCREEN_W, SCREEN_H) >= 768;
export const isIPhone = isIOS && !isIPad;

// iPhone models
export const isSmallPhone  = isIPhone && SCREEN_H <= 667;   // SE, 8
export const isNormalPhone = isIPhone && SCREEN_H > 667 && SCREEN_H < 812;
export const isLargePhone  = isIPhone && SCREEN_H >= 812;   // X, 11, 12, 13, 14, 15+

// ── Safe areas ──────────────────────────────────────────────────
export const statusBarHeight = isAndroid ? (StatusBar.currentHeight || 24) : 0;
export const bottomInset     = isLargePhone ? 34 : 0;
export const iosNotchTop     = isLargePhone ? 44 : (isIPhone ? 20 : 0);

// ── Responsive sizing ───────────────────────────────────────────
export const scale     = (size) => (SCREEN_W / 375) * size;
export const fontScale = (size) => size * Math.min(PixelRatio.getFontScale(), isIPad ? 1.3 : 1.0);

export const gridColumns    = isIPad ? 2 : 1;
export const contentMaxWidth = isIPad ? 680 : undefined;

// ── Platform shadow ─────────────────────────────────────────────
export const platformShadow = (depth = 'sm') => {
  const depths = {
    xs: {
      ios:     { shadowColor: '#c4a882', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3  },
      android: { elevation: 1 },
    },
    sm: {
      ios:     { shadowColor: '#c4a882', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.10, shadowRadius: 8  },
      android: { elevation: 3 },
    },
    md: {
      ios:     { shadowColor: '#c4a882', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 16 },
      android: { elevation: 6 },
    },
    lg: {
      ios:     { shadowColor: '#c4a882', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 24 },
      android: { elevation: 10 },
    },
  };
  return depths[depth]?.[Platform.OS] ?? depths[depth]?.ios ?? {};
};

// ── Font weight fix ─────────────────────────────────────────────
export const platformWeight = (weight) => {
  if (isAndroid) return parseInt(weight) >= 600 ? 'bold' : 'normal';
  return weight;
};

// ── Keyboard behavior ───────────────────────────────────────────
export const keyboardBehavior = isIOS ? 'padding' : undefined;
export const keyboardOffset   = isIPad ? 0 : isLargePhone ? 90 : 60;

// ── Android ripple helper ───────────────────────────────────────
export const rippleColor = (color = '#ffd99a') =>
  isAndroid ? { android_ripple: { color, borderless: false } } : {};

// ── iPad layout helper ──────────────────────────────────────────
export const iPadCenterStyle = isIPad
  ? { maxWidth: contentMaxWidth, width: '100%', alignSelf: 'center' }
  : {};

export const ps = (iosVal, androidVal) => isIOS ? iosVal : androidVal;
