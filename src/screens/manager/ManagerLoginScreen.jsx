import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function ManagerLoginScreen({ navigation }) {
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
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.title}>🏪 Manager Sign In</Text>
          <Text style={styles.subtitle}>Welcome back to BaristaLink</Text>

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#6a8a6a"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#6a8a6a"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color={colors.white} />
              : <Text style={styles.btnText}>Sign In</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('ManagerRegister')} style={styles.link}>
            <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Sign up</Text></Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: '#0f1a0f' },
  flex:      { flex: 1 },
  container: { padding: spacing.xl, justifyContent: 'center', flexGrow: 1 },
  back:      { marginBottom: spacing.xl },
  backText:  { color: '#7a9a7a', fontSize: font.sizes.md },
  title:     { fontSize: font.sizes.xxl, fontWeight: font.weights.bold, color: '#7ecb7e', fontFamily: 'Georgia', textAlign: 'center' },
  subtitle:  { fontSize: font.sizes.md, color: '#a8c5a8', textAlign: 'center', marginTop: spacing.xs, marginBottom: spacing.xl },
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
  btn:      { backgroundColor: '#3a7a3a', borderRadius: radius.xl, padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  btnText:  { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  link:     { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { color: '#a8c5a8', fontSize: font.sizes.md },
  linkBold: { fontWeight: font.weights.bold, color: '#7ecb7e' },
});
