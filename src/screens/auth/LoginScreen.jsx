import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleLogin() {
    if (!email || !password) return Alert.alert('Error', 'Fill in all fields');
    setLoading(true);
    try {
      await login({ email: email.trim().toLowerCase(), password });
    } catch (err) {
      Alert.alert('Login failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Sign in to BaristaLink</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.gray[400]}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={colors.gray[400]}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
        {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnText}>Sign In</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.link}>
        <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Sign up</Text></Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coffee.dark, padding: spacing.xl, justifyContent: 'center' },
  title:     { fontSize: font.sizes.xxxl, fontWeight: font.weights.bold, color: colors.brand[300], fontFamily: 'Georgia', textAlign: 'center' },
  subtitle:  { fontSize: font.sizes.md, color: '#d4b896', textAlign: 'center', marginTop: spacing.xs, marginBottom: spacing.xl },
  input:     { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.xl, padding: spacing.md, color: colors.white, fontSize: font.sizes.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  btn:       { backgroundColor: colors.brand[500], borderRadius: radius.xl, padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  btnText:   { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  link:      { marginTop: spacing.lg, alignItems: 'center' },
  linkText:  { color: '#d4b896', fontSize: font.sizes.md },
  linkBold:  { fontWeight: font.weights.bold, color: colors.brand[300] },
});
