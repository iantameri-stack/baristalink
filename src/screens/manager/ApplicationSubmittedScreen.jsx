import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function ApplicationSubmittedScreen({ navigation, route }) {
  const email = route.params?.email || 'your email';

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>✅</Text>
      <Text style={styles.title}>Application Submitted!</Text>
      <Text style={styles.body}>
        We've received your application and sent a confirmation to{' '}
        <Text style={styles.email}>{email}</Text>.
      </Text>
      <Text style={styles.body}>
        We'll review it and get back to you within <Text style={styles.bold}>2 business days</Text>.
      </Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate('Welcome')}
        activeOpacity={0.85}
      >
        <Text style={styles.btnText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#0f1a0f', padding: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  emoji:      { fontSize: 72, marginBottom: spacing.xl },
  title:      { fontSize: font.sizes.xxl, fontWeight: font.weights.bold, color: '#7ecb7e', fontFamily: 'Georgia', textAlign: 'center', marginBottom: spacing.lg },
  body:       { fontSize: font.sizes.md, color: '#a8c5a8', textAlign: 'center', lineHeight: 24, marginBottom: spacing.md, paddingHorizontal: spacing.md },
  email:      { color: '#7ecb7e', fontWeight: font.weights.semibold },
  bold:       { color: '#c5d9c5', fontWeight: font.weights.bold },
  btn:        { backgroundColor: '#3a7a3a', borderRadius: radius.xl, paddingVertical: spacing.md, paddingHorizontal: spacing.xxl, marginTop: spacing.xl },
  btnText:    { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
});
