import { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors, font, spacing, radius } from '../../utils/theme';

function calcAge(dob) {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

export default function DatePickerField({ value, onChange, placeholder = 'Date of birth' }) {
  const [show, setShow] = useState(false);
  const age = value ? calcAge(value) : null;
  const underAge = age !== null && age < 18;

  const handleChange = (_, selected) => {
    if (Platform.OS === 'android') setShow(false);
    if (selected) onChange(selected);
  };

  const formatted = value
    ? value.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  return (
    <View>
      <TouchableOpacity style={styles.trigger} onPress={() => setShow(true)} activeOpacity={0.7}>
        <Text style={[styles.triggerText, !value && styles.placeholder]}>
          {formatted || placeholder}
        </Text>
        {age !== null && (
          <Text style={[styles.age, underAge && styles.ageError]}>
            {age} years old
          </Text>
        )}
      </TouchableOpacity>

      {underAge && (
        <Text style={styles.error}>You must be at least 18 years old</Text>
      )}

      {show && (
        <DateTimePicker
          value={value || new Date(2000, 0, 1)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          maximumDate={new Date()}
          minimumDate={new Date(1940, 0, 1)}
          onChange={handleChange}
          themeVariant="dark"
        />
      )}
      {show && Platform.OS === 'ios' && (
        <TouchableOpacity style={styles.doneBtn} onPress={() => setShow(false)}>
          <Text style={styles.doneTxt}>Done</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  trigger:     { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.xl, padding: spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  triggerText: { color: colors.white, fontSize: font.sizes.md },
  placeholder: { color: colors.gray[400] },
  age:         { color: colors.brand[300], fontSize: font.sizes.sm },
  ageError:    { color: '#ff6b6b' },
  error:       { color: '#ff6b6b', fontSize: font.sizes.sm, marginBottom: spacing.sm, marginLeft: spacing.sm },
  doneBtn:     { alignSelf: 'flex-end', padding: spacing.sm, marginBottom: spacing.sm },
  doneTxt:     { color: colors.brand[300], fontSize: font.sizes.md, fontWeight: font.weights.semibold },
});
