import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { rosterAPI, shiftAPI } from '../../services/api';
import { colors, font, spacing, radius, shadow } from '../../utils/theme';

export default function ShopDetailScreen({ route, navigation }) {
  const { shop } = route.params;
  const [rosterStatus, setRosterStatus] = useState(null); // null | 'pending' | 'approved' | 'rejected'
  const [shifts, setShifts]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [applying, setApplying]         = useState(false);

  const load = useCallback(async () => {
    try {
      const [rosterRes, shiftsRes] = await Promise.all([
        rosterAPI.check(shop.id),
        rosterAPI.check(shop.id).then((r) => r), // reuse below
      ]);
      setRosterStatus(rosterRes.data.status);

      if (rosterRes.data.status === 'approved') {
        const s = await shiftAPI.getByShop(shop.id, { status: 'open' });
        setShifts(s.data);
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  }, [shop.id]);

  useEffect(() => { load(); }, [load]);

  async function applyToShop() {
    setApplying(true);
    try {
      await rosterAPI.apply(shop.id, {});
      setRosterStatus('pending');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setApplying(false);
    }
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function formatTime(t) {
    return t?.slice(0, 5) ?? '';
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.brand[500]} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Shop info */}
        <View style={styles.shopCard}>
          <Text style={styles.shopName}>{shop.name}</Text>
          <Text style={styles.shopAddress}>{shop.address}, {shop.city}</Text>
          {shop.description ? (
            <Text style={styles.shopDesc}>{shop.description}</Text>
          ) : null}
        </View>

        {/* Roster state */}
        {rosterStatus === null && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interested in working here?</Text>
            <Text style={styles.sectionText}>
              Apply to join this shop's freelance roster. Once the manager approves you, you'll be
              able to see and book available shifts.
            </Text>
            <TouchableOpacity
              style={styles.applyBtn}
              onPress={applyToShop}
              disabled={applying}
              activeOpacity={0.85}
            >
              {applying
                ? <ActivityIndicator color={colors.white} />
                : <Text style={styles.applyBtnText}>Apply to work here</Text>}
            </TouchableOpacity>
          </View>
        )}

        {rosterStatus === 'pending' && (
          <View style={[styles.statusBanner, styles.pendingBanner]}>
            <Text style={styles.bannerTitle}>Application pending</Text>
            <Text style={styles.bannerText}>
              Your application is being reviewed. You'll be notified when the manager responds.
            </Text>
          </View>
        )}

        {rosterStatus === 'rejected' && (
          <View style={[styles.statusBanner, styles.rejectedBanner]}>
            <Text style={styles.bannerTitle}>Application not accepted</Text>
            <Text style={styles.bannerText}>
              Unfortunately the manager didn't approve your application for this shop.
            </Text>
          </View>
        )}

        {rosterStatus === 'approved' && (
          <>
            <View style={[styles.statusBanner, styles.approvedBanner]}>
              <Text style={styles.bannerTitle}>You're on the roster</Text>
              <Text style={styles.bannerText}>You can book any open shift below.</Text>
            </View>

            <Text style={styles.shiftsTitle}>Open Shifts</Text>

            {shifts.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>☕</Text>
                <Text style={styles.emptyText}>No open shifts right now. Check back later!</Text>
              </View>
            ) : (
              shifts.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.shiftCard}
                  activeOpacity={0.85}
                  onPress={() => navigation.navigate('ShiftBooking', { shift: item, shop })}
                >
                  <View style={styles.shiftRow}>
                    <Text style={styles.shiftTitle}>{item.title}</Text>
                    <Text style={styles.shiftPay}>€{item.hourly_pay}/hr</Text>
                  </View>
                  <Text style={styles.shiftDate}>
                    {formatDate(item.shift_date)}  •  {formatTime(item.start_time)} – {formatTime(item.end_time)}
                  </Text>
                  {item.required_skills?.length > 0 && (
                    <View style={styles.skillsRow}>
                      {item.required_skills.slice(0, 3).map((s) => (
                        <View key={s} style={styles.chip}>
                          <Text style={styles.chipText}>{s}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </TouchableOpacity>
              ))
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: colors.bg },
  center:          { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header:          { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, paddingTop: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[200], backgroundColor: colors.white },
  backBtn:         { paddingVertical: 4, paddingHorizontal: 2 },
  backText:        { fontSize: font.sizes.md, color: colors.brand[500], fontWeight: font.weights.semibold },
  content:         { padding: spacing.lg },
  shopCard:        { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg, ...shadow.md },
  shopName:        { fontSize: font.sizes.xxl, fontWeight: font.weights.bold, color: colors.coffee.dark, marginBottom: 4 },
  shopAddress:     { fontSize: font.sizes.sm, color: colors.gray[400], marginBottom: spacing.sm },
  shopDesc:        { fontSize: font.sizes.md, color: colors.gray[600], lineHeight: 22 },
  section:         { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg, ...shadow.md },
  sectionTitle:    { fontSize: font.sizes.lg, fontWeight: font.weights.bold, color: colors.coffee.dark, marginBottom: spacing.sm },
  sectionText:     { fontSize: font.sizes.sm, color: colors.gray[600], lineHeight: 20, marginBottom: spacing.lg },
  applyBtn:        { backgroundColor: colors.brand[500], borderRadius: radius.full, paddingVertical: 14, alignItems: 'center' },
  applyBtnText:    { color: colors.white, fontWeight: font.weights.bold, fontSize: font.sizes.md },
  statusBanner:    { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg },
  pendingBanner:   { backgroundColor: '#fef9c3', borderWidth: 1, borderColor: '#fde047' },
  rejectedBanner:  { backgroundColor: '#fee2e2', borderWidth: 1, borderColor: '#fca5a5' },
  approvedBanner:  { backgroundColor: '#dcfce7', borderWidth: 1, borderColor: '#86efac' },
  bannerTitle:     { fontSize: font.sizes.md, fontWeight: font.weights.bold, color: colors.coffee.dark, marginBottom: 4 },
  bannerText:      { fontSize: font.sizes.sm, color: colors.gray[600], lineHeight: 20 },
  shiftsTitle:     { fontSize: font.sizes.lg, fontWeight: font.weights.semibold, color: colors.coffee.dark, marginBottom: spacing.md },
  shiftCard:       { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, ...shadow.md },
  shiftRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  shiftTitle:      { fontSize: font.sizes.md, fontWeight: font.weights.semibold, color: colors.coffee.dark, flex: 1, marginRight: spacing.sm },
  shiftPay:        { fontSize: font.sizes.md, fontWeight: font.weights.bold, color: colors.brand[500] },
  shiftDate:       { fontSize: font.sizes.sm, color: colors.gray[400], marginBottom: spacing.sm },
  skillsRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip:            { paddingVertical: 3, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: colors.brand[50], borderWidth: 1, borderColor: colors.brand[100] },
  chipText:        { fontSize: font.sizes.xs, color: colors.brand[600] },
  empty:           { alignItems: 'center', paddingVertical: spacing.xl },
  emptyIcon:       { fontSize: 36, marginBottom: spacing.sm },
  emptyText:       { fontSize: font.sizes.md, color: colors.gray[400], textAlign: 'center' },
});
