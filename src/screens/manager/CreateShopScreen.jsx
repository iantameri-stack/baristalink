import { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { shopAPI } from '../../services/api';
import { colors, font, spacing, radius, shadow } from '../../utils/theme';

const HELSINKI = { latitude: 60.1699, longitude: 24.9384 };

async function geocodeAddress(address, city, country) {
  const q = encodeURIComponent(`${address}, ${city}, ${country}`);
  const url = `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'BaristaLink/1.0' },
  });
  const data = await res.json();
  if (!data.length) return null;
  return { latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon), display: data[0].display_name };
}

export default function CreateShopScreen({ navigation }) {
  const [name, setName]         = useState('');
  const [address, setAddress]   = useState('');
  const [city, setCity]         = useState('');
  const [country, setCountry]   = useState('Finland');
  const [description, setDesc]  = useState('');
  const [website, setWebsite]   = useState('');
  const [pin, setPin]           = useState(null);  // { latitude, longitude }
  const [searching, setSearching] = useState(false);
  const [saving, setSaving]     = useState(false);
  const mapRef = useRef(null);

  async function findOnMap() {
    if (!address.trim() || !city.trim()) {
      return Alert.alert('Required', 'Enter street address and city first');
    }
    setSearching(true);
    try {
      const result = await geocodeAddress(address.trim(), city.trim(), country.trim());
      if (!result) {
        return Alert.alert('Not found', 'Could not find that address. Try being more specific or check the spelling.');
      }
      const coords = { latitude: result.latitude, longitude: result.longitude };
      setPin(coords);
      mapRef.current?.animateToRegion({ ...coords, latitudeDelta: 0.005, longitudeDelta: 0.005 }, 600);
    } catch {
      Alert.alert('Error', 'Address lookup failed. Check your connection and try again.');
    } finally {
      setSearching(false);
    }
  }

  async function save() {
    if (!name.trim())    return Alert.alert('Required', 'Shop name is required');
    if (!address.trim()) return Alert.alert('Required', 'Address is required');
    if (!city.trim())    return Alert.alert('Required', 'City is required');
    if (!pin)            return Alert.alert('Required', 'Tap "Find on map" to confirm the location first');

    setSaving(true);
    try {
      await shopAPI.create({
        name: name.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim() || 'Finland',
        description: description.trim() || undefined,
        website: website.trim() || undefined,
        latitude: pin.latitude,
        longitude: pin.longitude,
      });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Shop</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">

          <Text style={styles.label}>Shop name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Kaffa Roastery"
            placeholderTextColor={colors.gray[400]}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Street address *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Pursimiehenkatu 29"
            placeholderTextColor={colors.gray[400]}
            value={address}
            onChangeText={(v) => { setAddress(v); setPin(null); }}
          />

          <View style={styles.row}>
            <View style={styles.rowCol}>
              <Text style={styles.label}>City *</Text>
              <TextInput
                style={styles.input}
                placeholder="Helsinki"
                placeholderTextColor={colors.gray[400]}
                value={city}
                onChangeText={(v) => { setCity(v); setPin(null); }}
              />
            </View>
            <View style={styles.rowColSm}>
              <Text style={styles.label}>Country</Text>
              <TextInput
                style={styles.input}
                value={country}
                onChangeText={(v) => { setCountry(v); setPin(null); }}
              />
            </View>
          </View>

          {/* Map search */}
          <TouchableOpacity
            style={[styles.findBtn, pin && styles.findBtnFound]}
            onPress={findOnMap}
            disabled={searching}
            activeOpacity={0.85}
          >
            {searching
              ? <ActivityIndicator color={colors.brand[500]} />
              : <Text style={[styles.findBtnText, pin && styles.findBtnTextFound]}>
                  {pin ? '✓ Location confirmed — tap to update' : '🔍 Find address on map'}
                </Text>}
          </TouchableOpacity>

          {/* Map preview */}
          <View style={styles.mapContainer}>
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={{ ...HELSINKI, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
              scrollEnabled={!!pin}
              zoomEnabled={!!pin}
            >
              {pin && (
                <Marker
                  coordinate={pin}
                  draggable
                  onDragEnd={(e) => setPin(e.nativeEvent.coordinate)}
                  pinColor={colors.brand[500]}
                />
              )}
            </MapView>
            {!pin && (
              <View style={styles.mapOverlay}>
                <Text style={styles.mapOverlayText}>Enter address above to pin location</Text>
              </View>
            )}
          </View>
          {pin && (
            <Text style={styles.dragHint}>
              Drag the pin to fine-tune the exact location
            </Text>
          )}

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Tell baristas about your shop..."
            placeholderTextColor={colors.gray[400]}
            value={description}
            onChangeText={setDesc}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>Website</Text>
          <TextInput
            style={styles.input}
            placeholder="https://..."
            placeholderTextColor={colors.gray[400]}
            value={website}
            onChangeText={setWebsite}
            keyboardType="url"
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={[styles.saveBtn, !pin && styles.saveBtnDisabled]}
            onPress={save}
            disabled={saving || !pin}
            activeOpacity={0.85}
          >
            {saving
              ? <ActivityIndicator color={colors.white} />
              : <Text style={styles.saveBtnText}>Add Shop</Text>}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:              { flex: 1, backgroundColor: colors.bg },
  header:            { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, paddingTop: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[200], backgroundColor: colors.white, gap: spacing.md },
  backBtn:           { paddingVertical: 4, paddingHorizontal: 2 },
  backText:          { fontSize: font.sizes.md, color: colors.brand[500], fontWeight: font.weights.semibold },
  headerTitle:       { fontSize: font.sizes.lg, fontWeight: font.weights.bold, color: colors.coffee.dark },
  form:              { padding: spacing.lg, paddingBottom: spacing.xxl },
  label:             { fontSize: font.sizes.sm, fontWeight: font.weights.semibold, color: colors.coffee.dark, marginBottom: spacing.xs, marginTop: spacing.md },
  input:             { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray[200], paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: font.sizes.md, color: colors.coffee.dark, ...shadow.md },
  multiline:         { height: 80, textAlignVertical: 'top', paddingTop: 12 },
  row:               { flexDirection: 'row', gap: spacing.sm },
  rowCol:            { flex: 1 },
  rowColSm:          { flex: 0.6 },
  findBtn:           { marginTop: spacing.lg, borderRadius: radius.md, paddingVertical: 13, paddingHorizontal: spacing.md, borderWidth: 1.5, borderColor: colors.brand[300], backgroundColor: colors.brand[50], alignItems: 'center' },
  findBtnFound:      { borderColor: '#86efac', backgroundColor: '#dcfce7' },
  findBtnText:       { fontSize: font.sizes.sm, color: colors.brand[500], fontWeight: font.weights.semibold },
  findBtnTextFound:  { color: '#16a34a' },
  mapContainer:      { marginTop: spacing.md, borderRadius: radius.lg, overflow: 'hidden', height: 220, borderWidth: 1, borderColor: colors.gray[200] },
  map:               { flex: 1 },
  mapOverlay:        { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(250,250,248,0.75)', justifyContent: 'center', alignItems: 'center' },
  mapOverlayText:    { fontSize: font.sizes.sm, color: colors.gray[400], textAlign: 'center' },
  dragHint:          { fontSize: font.sizes.xs, color: colors.gray[400], textAlign: 'center', marginTop: spacing.xs },
  saveBtn:           { backgroundColor: colors.brand[500], borderRadius: radius.full, paddingVertical: 14, alignItems: 'center', marginTop: spacing.xl },
  saveBtnDisabled:   { backgroundColor: colors.gray[200] },
  saveBtnText:       { color: colors.white, fontWeight: font.weights.bold, fontSize: font.sizes.md },
});
