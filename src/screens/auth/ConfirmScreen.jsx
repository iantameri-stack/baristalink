import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function ConfirmScreen({ navigation, route }) {
  const { confirmEmail } = useAuth();
  const email = route.params?.email ?? '';
  const [code, setCode]     = useState('');
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    if (!code) return Alert.alert('Error', 'Enter the verification code');
    setLoading(true);
    try {
      await confirmEmail({ email, code });
      Alert.alert('Email confirmed!', 'You can now sign in.', [
        { text: 'Sign In', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (err) {
      Alert.alert('Confirmation failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Check your email</Text>
      <Text style={styles.subtitle}>We sent a 6-digit code to{'\n'}<Text style={styles.email}>{email}</Text></Text>

      <TextInput
        style={styles.input}
        placeholder="Verification code"
        placeholderTextColor={colors.gray[400]}
        keyboardType="number-pad"
        maxLength={6}
        value={code}
        onChangeText={setCode}
      />

      <TouchableOpacity style={styles.btn} onPress={handleConfirm} disabled={loading} activeOpacity={0.85}>
        {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnText}>Confirm Email</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.link}>
        <Text style={styles.linkText}>Back to sign in</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coffee.dark, padding: spacing.xl, justifyContent: 'center' },
  title:     { fontSize: font.sizes.xxl, fontWeight: font.weights.bold, color: colors.brand[300], fontFamily: 'Georgia', textAlign: 'center' },
  subtitle:  { fontSize: font.sizes.md, color: '#d4b896', textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.xl, lineHeight: 24 },
  email:     { fontWeight: font.weights.bold, color: colors.brand[300] },
  input:     { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.xl, padding: spacing.md, color: colors.white, fontSize: font.sizes.xl, textAlign: 'center', letterSpacing: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  btn:       { backgroundColor: colors.brand[500], borderRadius: radius.xl, padding: spacing.md, alignItems: 'center', marginTop: spacing.lg },
  btnText:   { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  link:      { marginTop: spacing.lg, alignItems: 'center' },
  linkText:  { color: '#d4b896', fontSize: font.sizes.md },
});
