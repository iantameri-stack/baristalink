import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function ManagerRegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  async function handleRegister() {
    const { firstName, lastName, email, password } = form;
    if (!firstName || !lastName || !email || !password) return Alert.alert('Error', 'Fill in all fields');
    if (password.length < 8) return Alert.alert('Error', 'Password must be at least 8 characters');
    setLoading(true);
    try {
      await register({ firstName, lastName, email: email.trim().toLowerCase(), password, role: 'manager' });
      navigation.navigate('Confirm', { email: email.trim().toLowerCase() });
    } catch (err) {
      Alert.alert('Registration failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>🏪 Create Manager Account</Text>
      <Text style={styles.subtitle}>Start hiring great baristas today</Text>

      <TextInput style={styles.input} placeholder="First name" placeholderTextColor="#6a8a6a" value={form.firstName} onChangeText={set('firstName')} />
      <TextInput style={styles.input} placeholder="Last name"  placeholderTextColor="#6a8a6a" value={form.lastName}  onChangeText={set('lastName')} />
      <TextInput style={styles.input} placeholder="Work email" placeholderTextColor="#6a8a6a" autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={set('email')} />
      <TextInput style={styles.input} placeholder="Password (min 8 chars)" placeholderTextColor="#6a8a6a" secureTextEntry value={form.password} onChangeText={set('password')} />

      <View style={styles.note}>
        <Text style={styles.noteText}>You'll be signing up as a Shop Manager. You can add your shop details after signing in.</Text>
      </View>

      <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
        {loading
          ? <ActivityIndicator color={colors.white} />
          : <Text style={styles.btnText}>Create Account</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('ManagerLogin')} style={styles.link}>
        <Text style={styles.linkText}>Already have an account? <Text style={styles.linkBold}>Sign in</Text></Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll:    { flex: 1, backgroundColor: '#0f1a0f' },
  container: { padding: spacing.xl, justifyContent: 'center', flexGrow: 1 },
  back:      { marginBottom: spacing.xl },
  backText:  { color: '#7a9a7a', fontSize: font.sizes.md },
  title:     { fontSize: font.sizes.xxl, fontWeight: font.weights.bold, color: '#7ecb7e', fontFamily: 'Georgia', textAlign: 'center', marginBottom: spacing.xs },
  subtitle:  { fontSize: font.sizes.md, color: '#a8c5a8', textAlign: 'center', marginBottom: spacing.xl },
  input:     {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: radius.xl,
    padding: spacing.md,
    color: '#e0f0e0',
    fontSize: font.sizes.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  note:     { backgroundColor: 'rgba(126,203,126,0.1)', borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: 'rgba(126,203,126,0.2)' },
  noteText: { color: '#a8c5a8', fontSize: font.sizes.sm, lineHeight: 20 },
  btn:      { backgroundColor: '#3a7a3a', borderRadius: radius.xl, padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  btnText:  { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  link:     { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { color: '#a8c5a8', fontSize: font.sizes.md },
  linkBold: { fontWeight: font.weights.bold, color: '#7ecb7e' },
});
