import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import axios from 'axios';
import { colors, font, spacing, radius } from '../../utils/theme';

const API_URL = 'https://api.shiftsnest.com';

export default function ShopApplicationScreen({ navigation }) {
  const [form, setForm] = useState({
    shop_name: '',
    business_address: '',
    city: '',
    country: '',
    website: '',
    vat_number: '',
    contact_name: '',
    contact_email: '',
    contact_role: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  async function handleSubmit() {
    const { shop_name, business_address, city, country, contact_name, contact_email, contact_role } = form;
    if (!shop_name || !business_address || !city || !country || !contact_name || !contact_email || !contact_role) {
      return Alert.alert('Error', 'Please fill in all required fields');
    }
    setLoading(true);
    try {
      await axios.post(`${API_URL}/shop-applications`, form);
      navigation.navigate('ApplicationSubmitted', { email: contact_email });
    } catch (err) {
      const msg = err.response?.data?.detail || 'Something went wrong. Please try again.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Apply to Join BaristaLink</Text>
        <Text style={styles.subtitle}>Tell us about your coffee shop. We'll review your application within 2 business days.</Text>

        <Text style={styles.sectionLabel}>SHOP INFORMATION</Text>

        <TextInput style={styles.input} placeholder="Coffee shop name *" placeholderTextColor="#6a8a6a" value={form.shop_name} onChangeText={set('shop_name')} />
        <TextInput style={styles.input} placeholder="Business address *" placeholderTextColor="#6a8a6a" value={form.business_address} onChangeText={set('business_address')} />
        <TextInput style={styles.input} placeholder="City *" placeholderTextColor="#6a8a6a" value={form.city} onChangeText={set('city')} />
        <TextInput style={styles.input} placeholder="Country *" placeholderTextColor="#6a8a6a" value={form.country} onChangeText={set('country')} />
        <TextInput style={styles.input} placeholder="Website or Instagram (optional)" placeholderTextColor="#6a8a6a" autoCapitalize="none" value={form.website} onChangeText={set('website')} />
        <TextInput style={styles.input} placeholder="VAT / Business registration number (optional)" placeholderTextColor="#6a8a6a" value={form.vat_number} onChangeText={set('vat_number')} />

        <Text style={styles.sectionLabel}>YOUR DETAILS</Text>

        <TextInput style={styles.input} placeholder="Your full name *" placeholderTextColor="#6a8a6a" value={form.contact_name} onChangeText={set('contact_name')} />
        <TextInput style={styles.input} placeholder="Your work email *" placeholderTextColor="#6a8a6a" autoCapitalize="none" keyboardType="email-address" value={form.contact_email} onChangeText={set('contact_email')} />
        <TextInput style={styles.input} placeholder="Your role (e.g. Owner, Manager) *" placeholderTextColor="#6a8a6a" value={form.contact_role} onChangeText={set('contact_role')} />

        <View style={styles.note}>
          <Text style={styles.noteText}>By applying, you confirm that you are authorized to represent this business on BaristaLink.</Text>
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading} activeOpacity={0.85}>
          {loading
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.btnText}>Submit Application</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll:        { flex: 1, backgroundColor: '#0f1a0f' },
  container:     { padding: spacing.xl, paddingBottom: 60 },
  back:          { marginBottom: spacing.xl },
  backText:      { color: '#7a9a7a', fontSize: font.sizes.md },
  title:         { fontSize: font.sizes.xxl, fontWeight: font.weights.bold, color: '#7ecb7e', fontFamily: 'Georgia', marginBottom: spacing.sm },
  subtitle:      { fontSize: font.sizes.sm, color: '#a8c5a8', lineHeight: 20, marginBottom: spacing.xl },
  sectionLabel:  { fontSize: font.sizes.xs, fontWeight: font.weights.bold, color: '#5a7a5a', letterSpacing: 1, marginBottom: spacing.sm, marginTop: spacing.md },
  input:         {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: radius.xl,
    padding: spacing.md,
    color: '#e0f0e0',
    fontSize: font.sizes.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  note:          { backgroundColor: 'rgba(126,203,126,0.08)', borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: 'rgba(126,203,126,0.15)' },
  noteText:      { color: '#7a9a7a', fontSize: font.sizes.xs, lineHeight: 18 },
  btn:           { backgroundColor: '#3a7a3a', borderRadius: radius.xl, padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  btnText:       { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
});
