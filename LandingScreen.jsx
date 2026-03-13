/**
 * LandingScreen – single rounded rectangle split diagonally
 * from top-left corner to bottom-right corner.
 * Upper-right triangle = Barista (latte)
 * Lower-left triangle  = Manager (matcha green)
 * Cup overlays the centre.
 */

import { View, Text, Image, StyleSheet, Pressable, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SW, height: SH } = Dimensions.get('window');

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  bg:           '#FAF6EC',
  baristaCard:  '#F5E6D0',
  managerCard:  '#C5DEAB',
  coffeeBrown:  '#5C3D1E',
  matchaGreen:  '#2D5016',
  dark:         '#1E1206',
  footer:       '#7B6242',
  sparkle:      '#C8A870',
  sparkleGreen: '#8BBF6A',
  diagLine:     'rgba(255,255,255,0.4)',
};

// ─── Layout ───────────────────────────────────────────────────────────────────
const CARD_W   = SW * 0.88;
const CARD_H   = SH * 0.62;
const RADIUS   = 36;
const CUP_SIZE = Math.min(SW * 1.3, 540);

// Diagonal angle from top-left to bottom-right (in degrees)
const DIAG_DEG = Math.atan2(CARD_H, CARD_W) * (180 / Math.PI);
// Diagonal length
const DIAG_LEN = Math.sqrt(CARD_W * CARD_W + CARD_H * CARD_H);

// ─── Sparkle decorations ──────────────────────────────────────────────────────
function Sparkle({ size = 10, color = C.sparkle, style }) {
  const arm = size;
  const thick = Math.max(1.5, size * 0.15);
  return (
    <View style={[{ width: arm * 2, height: arm * 2, alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={{ position: 'absolute', width: thick, height: arm, borderRadius: thick / 2, backgroundColor: color }} />
      <View style={{ position: 'absolute', width: arm, height: thick, borderRadius: thick / 2, backgroundColor: color }} />
      <View style={{ position: 'absolute', width: thick, height: arm * 0.7, borderRadius: thick / 2, backgroundColor: color, transform: [{ rotate: '30deg' }] }} />
      <View style={{ position: 'absolute', width: thick, height: arm * 0.7, borderRadius: thick / 2, backgroundColor: color, transform: [{ rotate: '-15deg' }] }} />
    </View>
  );
}

// ─── Portafilter Icon ─────────────────────────────────────────────────────────
function PortafilterIcon() {
  return (
    <View style={{ width: 48, height: 40, marginBottom: 8 }}>
      <View style={{
        position: 'absolute', top: 2, left: 20,
        width: 24, height: 8, borderRadius: 4,
        backgroundColor: C.coffeeBrown + '77',
        transform: [{ rotate: '-20deg' }],
      }} />
      <View style={{
        position: 'absolute', top: 10, left: 0,
        width: 28, height: 22,
        borderBottomLeftRadius: 12, borderBottomRightRadius: 12,
        borderTopLeftRadius: 4, borderTopRightRadius: 4,
        backgroundColor: C.coffeeBrown + '55',
      }} />
      <View style={{
        position: 'absolute', top: 8, left: 32,
        width: 10, height: 14, borderRadius: 5,
        backgroundColor: C.coffeeBrown + '55',
        transform: [{ rotate: '20deg' }],
      }} />
      <View style={{
        position: 'absolute', top: 18, left: 38,
        width: 8, height: 12, borderRadius: 4,
        backgroundColor: C.coffeeBrown + '44',
        transform: [{ rotate: '40deg' }],
      }} />
    </View>
  );
}

// ─── Leaf Icon ────────────────────────────────────────────────────────────────
function LeafIcon({ size = 22, color = C.matchaGreen }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{
        width: size * 0.55, height: size * 0.85,
        borderTopLeftRadius: size * 0.45,
        borderTopRightRadius: size * 0.05,
        borderBottomLeftRadius: size * 0.05,
        borderBottomRightRadius: size * 0.45,
        backgroundColor: color,
        transform: [{ rotate: '-10deg' }],
      }} />
      <View style={{
        position: 'absolute',
        width: size * 0.45, height: size * 0.7,
        borderTopLeftRadius: size * 0.35,
        borderTopRightRadius: size * 0.05,
        borderBottomLeftRadius: size * 0.05,
        borderBottomRightRadius: size * 0.35,
        backgroundColor: color,
        opacity: 0.5,
        left: size * 0.35,
        transform: [{ rotate: '10deg' }],
      }} />
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function LandingScreen({ navigation }) {
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.content}>

        {/* ── Single split rectangle ───────────────────── */}
        <View style={s.cardContainer}>
          <View style={s.cardShadow}>
            <View style={s.cardClip}>

              {/* Base: Barista latte fills entire card */}
              <View style={[StyleSheet.absoluteFill, { backgroundColor: C.baristaCard }]} />

              {/* Manager green covers lower triangle.
                  Diagonal from bottom-left (0, CARD_H) to top-right (CARD_W, 0).
                  Box top-left placed at bottom-left of card, rotated upward
                  so its top edge becomes the diagonal. */}
              <View style={{
                position: 'absolute',
                left: 0,
                top: CARD_H,
                width: DIAG_LEN * 2,
                height: CARD_H * 2,
                backgroundColor: C.managerCard,
                transformOrigin: 'left top',
                transform: [{ rotate: `${-DIAG_DEG}deg` }],
              }} />

              {/* Thin diagonal line from bottom-left to top-right */}
              <View style={{
                position: 'absolute',
                left: 0,
                top: CARD_H,
                width: DIAG_LEN,
                height: 2.5,
                backgroundColor: C.diagLine,
                transformOrigin: 'left top',
                transform: [{ rotate: `${-DIAG_DEG}deg` }],
              }} />

              {/* ── Single pressable that hit-tests against the diagonal ── */}
              <Pressable
                style={[StyleSheet.absoluteFill, { zIndex: 2 }]}
                onPress={(e) => {
                  const { locationX, locationY } = e.nativeEvent;
                  // Diagonal runs from (0, CARD_H) → (CARD_W, 0)
                  // At tap X, the diagonal Y = CARD_H * (1 - locationX / CARD_W)
                  const diagY = CARD_H * (1 - locationX / CARD_W);
                  if (locationY < diagY) {
                    navigation.navigate('Welcome');       // latte / barista side
                  } else {
                    navigation.navigate('ManagerWelcome'); // matcha / manager side
                  }
                }}
              >
                {/* Barista label — top-left */}
                <View style={s.baristaZone} pointerEvents="none">
                  <PortafilterIcon />
                  <Text style={s.baristaTitle}>Bean Barista</Text>
                  <Text style={s.baristaSub}>Find shifts near you</Text>
                </View>

                {/* Manager label — bottom-right */}
                <View style={s.managerZone} pointerEvents="none">
                  <Text style={s.managerTitle}>Matcha Manager</Text>
                  <Text style={s.managerSub}>Post shifts & hire talent</Text>
                </View>
              </Pressable>

              {/* ── Cup illustration (centred on diagonal) ── */}
              <View style={s.cupOverlay} pointerEvents="none">
                <Image
                  source={require('./assets/split-cup.png')}
                  style={{
                    width: CUP_SIZE,
                    height: CUP_SIZE,
                    transform: [{ rotate: '+25deg' }],
                  }}
                  resizeMode="contain"
                />
              </View>

              {/* ── Sparkle decorations ── */}
              <Sparkle size={8}  color={C.sparkle}      style={{ position: 'absolute', top: '8%',  left: '15%' }} />
              <Sparkle size={6}  color={C.sparkle}      style={{ position: 'absolute', top: '18%', right: '8%' }} />
              <Sparkle size={5}  color={C.sparkle}      style={{ position: 'absolute', top: '5%',  right: '30%' }} />
              <Sparkle size={10} color={C.sparkleGreen} style={{ position: 'absolute', bottom: '8%',  right: '15%' }} />
              <Sparkle size={7}  color={C.sparkleGreen} style={{ position: 'absolute', bottom: '18%', left: '8%' }} />
              <Sparkle size={6}  color={C.sparkleGreen} style={{ position: 'absolute', bottom: '5%',  left: '40%' }} />

            </View>
          </View>
        </View>

        {/* ── Footer ─────────────────────────────────────── */}
        <View style={s.footer}>
          <LeafIcon size={20} color={C.matchaGreen + 'BB'} />
          <Text style={s.footerTxt}>Matcha or Coffee?  Find your flavor of work.</Text>
        </View>

      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({

  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ── Card ──
  cardContainer: {
    marginBottom: 36,
  },

  cardShadow: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: RADIUS,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },

  cardClip: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: RADIUS,
    overflow: 'hidden',
    position: 'relative',
  },

  // ── Touch zones ──
  baristaZone: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: CARD_H * 0.55,   // covers the full latte triangle (top ~55%)
    padding: 28,
    zIndex: 2,
  },

  managerZone: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    padding: 28,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    zIndex: 1,
  },

  baristaTitle: {
    fontFamily: 'NunitoBold',
    fontSize: 26,
    color: C.coffeeBrown,
    letterSpacing: 0.2,
  },
  baristaSub: {
    fontFamily: 'NunitoMedium',
    fontSize: 14,
    color: C.coffeeBrown + 'AA',
    marginTop: 2,
  },

  managerTitle: {
    fontFamily: 'NunitoBold',
    fontSize: 26,
    color: C.matchaGreen,
    letterSpacing: 0.2,
    textAlign: 'right',
  },
  managerSub: {
    fontFamily: 'NunitoMedium',
    fontSize: 14,
    color: C.matchaGreen + 'AA',
    marginTop: 2,
    textAlign: 'right',
  },

  // ── Cup overlay (centred on diagonal midpoint) ──
  cupOverlay: {
    position: 'absolute',
    top: (CARD_H / 2) - (CUP_SIZE * 0.45),
    left: (CARD_W / 2) - (CUP_SIZE * 0.45),
    width: CUP_SIZE,
    height: CUP_SIZE,
    zIndex: 5,
  },

  // ── Footer ──
  footer: {
    alignItems: 'center',
    gap: 6,
    paddingBottom: 8,
  },
  footerTxt: {
    fontFamily: 'NunitoMedium',
    fontSize: 13.5,
    color: C.footer,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});
