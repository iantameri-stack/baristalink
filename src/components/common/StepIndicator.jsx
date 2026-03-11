import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, font } from '../../utils/theme';

const STEP_LABELS = ['Location', 'Contact', 'Skills', 'History', 'Photo'];

export default function StepIndicator({ current = 0, total = 5 }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.dots}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={styles.dotRow}>
            <View style={[styles.dot, i <= current && styles.dotActive, i < current && styles.dotDone]} />
            {i < total - 1 && (
              <View style={[styles.line, i < current && styles.lineActive]} />
            )}
          </View>
        ))}
      </View>
      <Text style={styles.label}>{STEP_LABELS[current]}</Text>
      <Text style={styles.counter}>Step {current + 1} of {total}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:      { alignItems: 'center', paddingTop: 16, paddingBottom: spacing.lg },
  dots:      { flexDirection: 'row', alignItems: 'center' },
  dotRow:    { flexDirection: 'row', alignItems: 'center' },
  dot:       { width: 12, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },
  dotActive: { borderColor: colors.brand[500], backgroundColor: colors.brand[500] },
  dotDone:   { backgroundColor: colors.brand[300], borderColor: colors.brand[300] },
  line:      { width: 32, height: 2, backgroundColor: 'rgba(255,255,255,0.15)', marginHorizontal: 2 },
  lineActive:{ backgroundColor: colors.brand[300] },
  label:     { color: colors.brand[300], fontSize: font.sizes.sm, fontWeight: font.weights.semibold, marginTop: spacing.sm, textTransform: 'uppercase', letterSpacing: 1 },
  counter:   { color: colors.gray[400], fontSize: font.sizes.xs, marginTop: 2 },
});
