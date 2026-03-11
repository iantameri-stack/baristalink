import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function PhoneInput({ countryCode = '+358', value, onChangeText }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.prefix}>
        <Text style={styles.prefixText}>{countryCode}</Text>
      </View>
      <TextInput
        style={styles.input}
        placeholder="Phone number"
        placeholderTextColor={colors.gray[400]}
        keyboardType="phone-pad"
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:       { flexDirection: 'row', marginBottom: spacing.sm },
  prefix:     { backgroundColor: 'rgba(255,255,255,0.12)', borderTopLeftRadius: radius.xl, borderBottomLeftRadius: radius.xl, paddingHorizontal: spacing.md, justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderRightWidth: 0 },
  prefixText: { color: colors.brand[300], fontSize: font.sizes.md, fontWeight: font.weights.semibold },
  input:      { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderTopRightRadius: radius.xl, borderBottomRightRadius: radius.xl, padding: spacing.md, color: colors.white, fontSize: font.sizes.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderLeftWidth: 0 },
});
