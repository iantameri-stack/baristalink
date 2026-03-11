import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Linking, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { applicationAPI } from '../../services/api';
import { colors, font, spacing, radius, shadow } from '../../utils/theme';

function openWhatsApp(phone, firstName) {
  const cleaned = phone.replace(/\D/g, '');
  const msg = encodeURIComponent(`Hi ${firstName}! I saw your application on BaristaLink and would love to chat.`);
  Linking.openURL(`https://wa.me/${cleaned}?text=${msg}`);
}

export default function ShiftApplicationsScreen({ route, navigation }) {
  const { shift } = route.params;
  const [apps, setApps]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(null); // appId being updated

  const load = useCallback(async () => {
    try {
      const res = await applicationAPI.shiftApplications(shift.id);
      setApps(res.data);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [shift.id]);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(appId, status) {
    setUpdating(appId);
    try {
      await applicationAPI.updateStatus(appId, status);
      setApps((prev) => prev.map((a) => a.id === appId ? { ...a, status } : a));
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setUpdating(null);
    }
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  const statusColor = { pending: '#c07830', accepted: '#16a34a', rejected: '#dc2626' };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.brand[500]} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{shift.title}</Text>
          <Text style={styles.headerSub}>{apps.length} application{apps.length !== 1 ? 's' : ''}</Text>
        </View>
      </View>

      {apps.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>☕</Text>
          <Text style={styles.emptyTitle}>No applications yet</Text>
          <Text style={styles.emptyText}>Baristas will show up here once they apply for this shift.</Text>
        </View>
      ) : (
        <FlatList
          data={apps}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.lg }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.brand[500]} />}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {/* Name + status */}
              <View style={styles.cardTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {item.barista_first_name?.[0]}{item.barista_last_name?.[0]}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.barista_first_name} {item.barista_last_name}</Text>
                  <Text style={styles.meta}>
                    {item.barista_years_exp} yr exp  •  ★ {Number(item.barista_avg_rating).toFixed(1)}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: statusColor[item.status] ?? '#6b7280' }]}>
                  <Text style={styles.badgeText}>{item.status}</Text>
                </View>
              </View>

              {/* Skills */}
              {item.barista_skills?.length > 0 && (
                <View style={styles.skillsRow}>
                  {item.barista_skills.slice(0, 4).map((s) => (
                    <View key={s} style={styles.chip}>
                      <Text style={styles.chipText}>{s}</Text>
                    </View>
                  ))}
                  {item.barista_skills.length > 4 && (
                    <Text style={styles.moreSkills}>+{item.barista_skills.length - 4}</Text>
                  )}
                </View>
              )}

              {/* Message */}
              {item.message ? (
                <Text style={styles.message}>"{item.message}"</Text>
              ) : null}

              <Text style={styles.appliedAt}>Applied {formatDate(item.applied_at)}</Text>

              {/* Actions */}
              <View style={styles.actions}>
                {/* WhatsApp button — only if phone available */}
                {item.barista_phone ? (
                  <TouchableOpacity
                    style={styles.whatsappBtn}
                    activeOpacity={0.85}
                    onPress={() => openWhatsApp(item.barista_phone, item.barista_first_name)}
                  >
                    <Text style={styles.whatsappText}>WhatsApp</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.noPhone}>
                    <Text style={styles.noPhoneText}>No phone</Text>
                  </View>
                )}

                {item.status === 'pending' && (
                  <View style={styles.decisionRow}>
                    <TouchableOpacity
                      style={[styles.decisionBtn, styles.rejectBtn]}
                      onPress={() => updateStatus(item.id, 'rejected')}
                      disabled={updating === item.id}
                    >
                      {updating === item.id
                        ? <ActivityIndicator size="small" color={colors.white} />
                        : <Text style={styles.decisionText}>Reject</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.decisionBtn, styles.acceptBtn]}
                      onPress={() => updateStatus(item.id, 'accepted')}
                      disabled={updating === item.id}
                    >
                      {updating === item.id
                        ? <ActivityIndicator size="small" color={colors.white} />
                        : <Text style={styles.decisionText}>Accept</Text>}
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: colors.bg },
  center:       { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header:       { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, paddingTop: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[200], backgroundColor: colors.white, gap: spacing.md },
  backBtn:      { paddingVertical: 4, paddingHorizontal: 2 },
  backText:     { fontSize: font.sizes.md, color: colors.brand[500], fontWeight: font.weights.semibold },
  headerInfo:   { flex: 1 },
  headerTitle:  { fontSize: font.sizes.lg, fontWeight: font.weights.bold, color: colors.coffee.dark },
  headerSub:    { fontSize: font.sizes.sm, color: colors.gray[400] },
  card:         { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, ...shadow.md },
  cardTop:      { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  avatar:       { width: 44, height: 44, borderRadius: radius.full, backgroundColor: colors.brand[100], justifyContent: 'center', alignItems: 'center' },
  avatarText:   { fontSize: font.sizes.md, fontWeight: font.weights.bold, color: colors.brand[600] },
  name:         { fontSize: font.sizes.md, fontWeight: font.weights.semibold, color: colors.coffee.dark },
  meta:         { fontSize: font.sizes.sm, color: colors.gray[400] },
  badge:        { paddingVertical: 2, paddingHorizontal: 8, borderRadius: radius.full },
  badgeText:    { color: colors.white, fontSize: font.sizes.xs, fontWeight: font.weights.semibold, textTransform: 'capitalize' },
  skillsRow:    { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: spacing.sm },
  chip:         { paddingVertical: 3, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: colors.brand[50], borderWidth: 1, borderColor: colors.brand[100] },
  chipText:     { fontSize: font.sizes.xs, color: colors.brand[600] },
  moreSkills:   { fontSize: font.sizes.xs, color: colors.gray[400], alignSelf: 'center' },
  message:      { fontSize: font.sizes.sm, color: colors.gray[600], fontStyle: 'italic', marginBottom: spacing.sm, lineHeight: 20 },
  appliedAt:    { fontSize: font.sizes.xs, color: colors.gray[400], marginBottom: spacing.md },
  actions:      { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  whatsappBtn:  { flexDirection: 'row', alignItems: 'center', backgroundColor: '#25D366', paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.full, gap: 6 },
  whatsappText: { color: colors.white, fontWeight: font.weights.semibold, fontSize: font.sizes.sm },
  noPhone:      { paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.full, borderWidth: 1, borderColor: colors.gray[200] },
  noPhoneText:  { fontSize: font.sizes.xs, color: colors.gray[400] },
  decisionRow:  { flexDirection: 'row', gap: spacing.sm, flex: 1, justifyContent: 'flex-end' },
  decisionBtn:  { paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.full, minWidth: 72, alignItems: 'center' },
  acceptBtn:    { backgroundColor: '#16a34a' },
  rejectBtn:    { backgroundColor: '#dc2626' },
  decisionText: { color: colors.white, fontWeight: font.weights.semibold, fontSize: font.sizes.sm },
  empty:        { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  emptyIcon:    { fontSize: 48, marginBottom: spacing.lg },
  emptyTitle:   { fontSize: font.sizes.xl, fontWeight: font.weights.bold, color: colors.coffee.dark, marginBottom: spacing.sm },
  emptyText:    { fontSize: font.sizes.md, color: colors.gray[400], textAlign: 'center', lineHeight: 22 },
});
