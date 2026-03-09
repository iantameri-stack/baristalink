// mobile/src/screens/barista/MapScreen.jsx
import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { shopAPI } from '../../services/api';
import { colors, font, spacing, radius, shadow } from '../../utils/theme';
import { Badge } from '../../components/common';

export default function MapScreen({ navigation }) {
  const mapRef = useRef(null);
  const [shops, setShops]           = useState([]);
  const [selected, setSelected]     = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setUserLocation(loc.coords);
        loadShops(loc.coords.latitude, loc.coords.longitude);
      } else {
        loadShops(); // load without location filter
      }
    })();
  }, []);

  const loadShops = async (lat, lng) => {
    setLoading(true);
    try {
      const params = lat ? { lat, lng, radius: 30 } : {};
      const { data } = await shopAPI.getAll(params);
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

  const initialRegion = userLocation
    ? { latitude: userLocation.latitude, longitude: userLocation.longitude, latitudeDelta: 0.1, longitudeDelta: 0.1 }
    : { latitude: 45.5231, longitude: -122.6765, latitudeDelta: 0.15, longitudeDelta: 0.15 };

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
            <Callout onPress={() => navigation.navigate('ShiftDetail', { shopId: shop.id })}>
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
                  onPress={() => navigation.navigate('ShiftDetail', { shopId: shop.id })}
                >
                  <Text style={styles.viewBtnText}>View Shifts</Text>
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
  container: { flex: 1 },
  map:       { flex: 1 },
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
