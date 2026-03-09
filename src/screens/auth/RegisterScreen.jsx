import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', role: 'barista' });
  const [loading, setLoading] = useState(false);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  async function handleRegister() {
    const { firstName, lastName, email, password, role } = form;
    if (!firstName || !lastName || !email || !password) return Alert.alert('Error', 'Fill in all fields');
    if (password.length < 8) return Alert.alert('Error', 'Password must be at least 8 characters');
    setLoading(true);
    try {
      await register({ firstName, lastName, email: email.trim().toLowerCase(), password, role });
      navigation.navigate('Confirm', { email: email.trim().toLowerCase() });
    } catch (err) {
      Alert.alert('Registration failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Text style={styles.title}>☕ BaristaLink</Text>
      <Text style={styles.subtitle}>Create your account</Text>

      {/* Role selector */}
      <View style={styles.roleRow}>
        {['barista', 'manager'].map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.roleBtn, form.role === r && styles.roleBtnActive]}
            onPress={() => set('role')(r)}
          >
            <Text style={[styles.roleBtnText, form.role === r && styles.roleBtnTextActive]}>
              {r === 'barista' ? '👨‍🍳 Barista' : '🏪 Shop Manager'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput style={styles.input} placeholder="First name" placeholderTextColor={colors.gray[400]} value={form.firstName} onChangeText={set('firstName')} />
      <TextInput style={styles.input} placeholder="Last name"  placeholderTextColor={colors.gray[400]} value={form.lastName}  onChangeText={set('lastName')} />
      <TextInput style={styles.input} placeholder="Email" placeholderTextColor={colors.gray[400]} autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={set('email')} />
      <TextInput style={styles.input} placeholder="Password (min 8 chars)" placeholderTextColor={colors.gray[400]} secureTextEntry value={form.password} onChangeText={set('password')} />

      <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
        {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnText}>Create Account</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.link}>
        <Text style={styles.linkText}>Already have an account? <Text style={styles.linkBold}>Sign in</Text></Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll:         { flex: 1, backgroundColor: colors.coffee.dark },
  container:      { padding: spacing.xl, justifyContent: 'center', flexGrow: 1 },
  title:          { fontSize: font.sizes.xxl, fontWeight: font.weights.bold, color: colors.brand[300], fontFamily: 'Georgia', textAlign: 'center', marginBottom: spacing.xs },
  subtitle:       { fontSize: font.sizes.md, color: '#d4b896', textAlign: 'center', marginBottom: spacing.xl },
  roleRow:        { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  roleBtn:        { flex: 1, padding: spacing.sm, borderRadius: radius.xl, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center' },
  roleBtnActive:  { backgroundColor: colors.brand[500], borderColor: colors.brand[500] },
  roleBtnText:    { color: '#d4b896', fontSize: font.sizes.sm, fontWeight: font.weights.medium },
  roleBtnTextActive: { color: colors.white },
  input:          { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.xl, padding: spacing.md, color: colors.white, fontSize: font.sizes.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  btn:            { backgroundColor: colors.brand[500], borderRadius: radius.xl, padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  btnText:        { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  link:           { marginTop: spacing.lg, alignItems: 'center' },
  linkText:       { color: '#d4b896', fontSize: font.sizes.md },
  linkBold:       { fontWeight: font.weights.bold, color: colors.brand[300] },
});
