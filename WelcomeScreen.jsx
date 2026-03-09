// mobile/src/screens/auth/WelcomeScreen.jsx
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, ImageBackground } from 'react-native';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background gradient simulation */}
      <View style={styles.bg} />

      <View style={styles.content}>
        {/* Logo area */}
        <View style={styles.logoWrap}>
          <Text style={styles.logoEmoji}>☕</Text>
          <Text style={styles.logoText}>BaristaLink</Text>
          <Text style={styles.tagline}>Your coffee skills,{'\n'}on your schedule.</Text>
        </View>

        {/* Feature pills */}
        <View style={styles.pills}>
          {['🗺️ Find shifts near you', '⭐ Build your reputation', '💰 Get paid fairly'].map((f) => (
            <View key={f} style={styles.pill}>
              <Text style={styles.pillText}>{f}</Text>
            </View>
          ))}
        </View>

        {/* CTAs */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => navigation.navigate('Register')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnPrimaryText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnSecondaryText}>I already have an account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coffee.dark },
  bg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.coffee.dark,
    opacity: 0.97,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: 80,
    paddingBottom: spacing.xl,
    justifyContent: 'space-between',
  },
  logoWrap: { alignItems: 'center', paddingTop: spacing.xl },
  logoEmoji: { fontSize: 64, marginBottom: spacing.md },
  logoText: {
    fontSize: font.sizes.xxxl,
    fontFamily: 'Georgia',
    fontWeight: font.weights.bold,
    color: colors.brand[300],
    letterSpacing: 1,
  },
  tagline: {
    fontSize: font.sizes.lg,
    color: '#d4b896',
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 26,
  },
  pills: { gap: spacing.sm },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  pillText: { color: colors.brand[100], fontSize: font.sizes.md },
  actions: { gap: spacing.sm },
  btnPrimary: {
    backgroundColor: colors.brand[500],
    borderRadius: radius.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  btnPrimaryText: { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  btnSecondary: {
    borderRadius: radius.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  btnSecondaryText: { color: '#d4b896', fontSize: font.sizes.md, fontWeight: font.weights.medium },
});
