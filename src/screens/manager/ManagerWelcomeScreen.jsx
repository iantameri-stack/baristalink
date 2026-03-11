import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function ManagerWelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.content}>
        <View style={styles.logoWrap}>
          <Text style={styles.logoEmoji}>🏪</Text>
          <Text style={styles.logoText}>BaristaLink</Text>
          <Text style={styles.subtitle}>for Coffee Shop Managers</Text>
          <Text style={styles.tagline}>Find skilled baristas,{'\n'}fill shifts in minutes.</Text>
        </View>

        <View style={styles.pills}>
          {[
            '📋 Post shifts instantly',
            '⭐ Browse barista ratings',
            '✅ Accept or decline applicants',
          ].map((f) => (
            <View key={f} style={styles.pill}>
              <Text style={styles.pillText}>{f}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => navigation.navigate('ShopApplication')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnPrimaryText}>Apply to Join</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => navigation.navigate('ManagerLogin')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnSecondaryText}>Sign in to my account</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Welcome')}
            style={styles.backLink}
          >
            <Text style={styles.backLinkText}>← I'm a barista</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1a0f' },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    justifyContent: 'space-between',
  },
  logoWrap:  { alignItems: 'center', paddingTop: spacing.xl },
  logoEmoji: { fontSize: 64, marginBottom: spacing.md },
  logoText:  {
    fontSize: font.sizes.xxxl,
    fontFamily: 'Georgia',
    fontWeight: font.weights.bold,
    color: '#7ecb7e',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: font.sizes.sm,
    color: '#a8c5a8',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: font.sizes.lg,
    color: '#c5d9c5',
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 26,
  },
  pills: { gap: spacing.sm },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: radius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  pillText: { color: '#b8d4b8', fontSize: font.sizes.md },
  actions:  { gap: spacing.sm },
  btnPrimary: {
    backgroundColor: '#3a7a3a',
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
    borderColor: 'rgba(255,255,255,0.2)',
  },
  btnSecondaryText: { color: '#c5d9c5', fontSize: font.sizes.md, fontWeight: font.weights.medium },
  backLink: { alignItems: 'center', paddingTop: spacing.sm },
  backLinkText: { color: '#7a9a7a', fontSize: font.sizes.sm },
});
