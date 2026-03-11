import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function WorkExperienceCard({ item, index, onChange, onRemove }) {
  const update = (key) => (val) => onChange(index, { ...item, [key]: val });

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Experience #{index + 1}</Text>
        <TouchableOpacity onPress={() => onRemove(index)}>
          <Text style={styles.remove}>Remove</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Company name"
        placeholderTextColor={colors.gray[400]}
        value={item.company}
        onChangeText={update('company')}
      />
      <TextInput
        style={styles.input}
        placeholder="Your role (e.g. Head Barista)"
        placeholderTextColor={colors.gray[400]}
        value={item.role}
        onChangeText={update('role')}
      />
      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Start (e.g. 2022)"
          placeholderTextColor={colors.gray[400]}
          value={item.start_date}
          onChangeText={update('start_date')}
        />
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="End (or Present)"
          placeholderTextColor={colors.gray[400]}
          value={item.end_date}
          onChangeText={update('end_date')}
        />
      </View>
      <TextInput
        style={[styles.input, styles.desc]}
        placeholder="Brief description (optional)"
        placeholderTextColor={colors.gray[400]}
        multiline
        numberOfLines={2}
        value={item.description}
        onChangeText={update('description')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card:       { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  cardTitle:  { color: colors.brand[300], fontSize: font.sizes.sm, fontWeight: font.weights.semibold },
  remove:     { color: '#ff6b6b', fontSize: font.sizes.sm, fontWeight: font.weights.semibold },
  input:      { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.lg, padding: spacing.sm, color: colors.white, fontSize: font.sizes.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  row:        { flexDirection: 'row', gap: spacing.sm },
  half:       { flex: 1 },
  desc:       { height: 60, textAlignVertical: 'top' },
});
