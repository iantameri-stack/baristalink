// mobile/src/screens/barista/MapScreen.jsx
import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { shopAPI } from './src/services/api';
import { useAuth } from './src/context/AuthContext';
import { colors, font, spacing, radius, shadow } from './src/utils/theme';
import { Badge } from './src/components/common';

export default function MapScreen({ navigation }) {
  const { profile, logout } = useAuth();
  const mapRef = useRef(null);
  const [shops, setShops]           = useState([]);
  const [selected, setSelected]     = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    // Get GPS for showing user's blue dot, but load all shops regardless
    Location.requestForegroundPermissionsAsync().then(({ status }) => {
      if (status === 'granted') {
        Location.getCurrentPositionAsync({}).then((loc) => setUserLocation(loc.coords));
      }
    });
    loadShops();
  }, []);

  const loadShops = async () => {
    setLoading(true);
    try {
      const { data } = await shopAPI.getAll({});
      setShops(data);
    } catch {
      Alert.alert('Error', 'Failed to load shops');
    } finally {
      setLoading(false);
    }
  };

  const focusShop = (shop) => {
    setSelected(shop);
    mapRef.current?.animateToRegion({
      latitude: parseFloat(shop.latitude),
      longitude: parseFloat(shop.longitude),
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }, 500);
  };

  const initialRegion = { latitude: 60.1699, longitude: 24.9384, latitudeDelta: 0.05, longitudeDelta: 0.05 };

  return (
    <View style={styles.container}>
      <MapView ref={mapRef} style={styles.map} initialRegion={initialRegion} showsUserLocation showsMyLocationButton>

        {shops.map((shop) => (
          <Marker
            key={shop.id}
            coordinate={{ latitude: parseFloat(shop.latitude), longitude: parseFloat(shop.longitude) }}
            onPress={() => focusShop(shop)}
            pinColor={selected?.id === shop.id ? colors.brand[500] : colors.coffee.mid}
          >
            <Callout onPress={() => navigation.navigate('ShopDetail', { shop })}>
              <View style={styles.callout}>
                <Text style={styles.calloutName}>{shop.name}</Text>
                <Text style={styles.calloutCity}>{shop.city}</Text>
                <Text style={styles.calloutShifts}>
                  {shop.open_shifts > 0 ? `${shop.open_shifts} open shift${shop.open_shifts > 1 ? 's' : ''}` : 'No open shifts'}
                </Text>
                <Text style={styles.calloutTap}>Tap for details →</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Top bar with greeting + logout */}
      <SafeAreaView style={styles.topBar} edges={['top']}>
        <Text style={styles.topGreeting}>Hi, {profile?.firstName} ☕</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </SafeAreaView>

      {/* Bottom sheet: shop list */}
      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />
        <Text style={styles.sheetTitle}>
          {loading ? 'Loading shops…' : `${shops.length} coffee shops nearby`}
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.brand[500]} style={{ marginTop: spacing.lg }} />
        ) : (
          <FlatList
            data={shops}
            keyExtractor={(s) => s.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.shopList}
            renderItem={({ item: shop }) => (
              <TouchableOpacity
                style={[styles.shopCard, selected?.id === shop.id && styles.shopCardActive]}
                onPress={() => focusShop(shop)}
                activeOpacity={0.85}
              >
                <Text style={styles.shopName}>{shop.name}</Text>
                <Text style={styles.shopCity}>{shop.city}</Text>
                {parseInt(shop.open_shifts) > 0
                  ? <Badge label={`${shop.open_shifts} shifts`} status="open" />
                  : <Badge label="No shifts" status="cancelled" />
                }
                <TouchableOpacity
                  style={styles.viewBtn}
                  onPress={() => navigation.navigate('ShopDetail', { shop })}
                >
                  <Text style={styles.viewBtnText}>View Shop</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1 },
  map:          { flex: 1 },
  topBar:       { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, backgroundColor: 'rgba(255,255,255,0.92)', borderBottomWidth: 1, borderBottomColor: colors.gray[200] },
  topGreeting:  { fontSize: font.sizes.md, fontWeight: font.weights.semibold, color: colors.coffee.dark },
  logoutBtn:    { paddingVertical: 5, paddingHorizontal: 12, borderRadius: radius.full, borderWidth: 1, borderColor: colors.gray[200] },
  logoutText:   { fontSize: font.sizes.sm, color: colors.gray[600] },
  callout:   { width: 180, padding: spacing.sm },
  calloutName:   { fontWeight: font.weights.bold, fontSize: font.sizes.sm, color: colors.coffee.dark },
  calloutCity:   { fontSize: font.sizes.xs, color: colors.gray[600] },
  calloutShifts: { fontSize: font.sizes.xs, color: colors.brand[600], marginTop: 2, fontWeight: font.weights.medium },
  calloutTap:    { fontSize: font.sizes.xs, color: colors.gray[400], marginTop: 4 },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    ...shadow.md,
    maxHeight: 220,
  },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.gray[200], alignSelf: 'center', marginBottom: spacing.sm },
  sheetTitle:  { fontSize: font.sizes.md, fontWeight: font.weights.semibold, color: colors.coffee.dark, paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  shopList:    { paddingHorizontal: spacing.md, gap: spacing.sm },
  shopCard: {
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    padding: spacing.md,
    width: 150,
    borderWidth: 1.5,
    borderColor: colors.gray[200],
    gap: spacing.xs,
  },
  shopCardActive: { borderColor: colors.brand[500], backgroundColor: colors.brand[50] },
  shopName:   { fontSize: font.sizes.sm, fontWeight: font.weights.bold, color: colors.coffee.dark },
  shopCity:   { fontSize: font.sizes.xs, color: colors.gray[600] },
  viewBtn:    { backgroundColor: colors.brand[500], borderRadius: radius.md, paddingVertical: 6, alignItems: 'center', marginTop: spacing.xs },
  viewBtnText: { color: colors.white, fontSize: font.sizes.xs, fontWeight: font.weights.semibold },
});
