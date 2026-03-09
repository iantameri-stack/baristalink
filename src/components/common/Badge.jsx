import { View, Text, StyleSheet } from 'react-native';
import { colors, font, spacing, radius } from '../../utils/theme';

const STATUS_COLORS = {
  open:      { bg: '#dcfce7', text: '#166534' },
  filled:    { bg: '#dbeafe', text: '#1e40af' },
  cancelled: { bg: '#fee2e2', text: '#991b1b' },
  completed: { bg: '#f3f4f6', text: '#374151' },
  pending:   { bg: '#fef9c3', text: '#854d0e' },
  accepted:  { bg: '#dcfce7', text: '#166534' },
  rejected:  { bg: '#fee2e2', text: '#991b1b' },
};

export function Badge({ label, status = 'open' }) {
  const c = STATUS_COLORS[status] ?? STATUS_COLORS.open;
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.label, { color: c.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf:     'flex-start',
    borderRadius:  radius.full,
    paddingVertical:  3,
    paddingHorizontal: spacing.sm,
  },
  label: { fontSize: font.sizes.xs, fontWeight: font.weights.semibold },
});
