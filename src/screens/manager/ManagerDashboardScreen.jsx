import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, RefreshControl,
  Modal, TextInput, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { shopAPI, shiftAPI, rosterAPI } from '../../services/api';
import { colors, font, spacing, radius, shadow } from '../../utils/theme';

const MAX_SHOPS = 5;

export default function ManagerDashboardScreen({ navigation }) {
  const { profile, logout } = useAuth();
  const [sections, setSections]   = useState([]); // [{shop, shifts, pendingCount}]
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting]       = useState(null); // shopId being deleted
  const [deletingShift, setDeletingShift] = useState(null); // shiftId being deleted
  const [deleteTarget, setDeleteTarget] = useState(null); // { shop, shiftCount }
  const [deleteReason, setDeleteReason] = useState('');
  const [expanded, setExpanded] = useState(new Set()); // shopIds with shifts visible

  function toggleShop(shopId) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(shopId) ? next.delete(shopId) : next.add(shopId);
      return next;
    });
  }

  const load = useCallback(async () => {
    try {
      const shopsRes = await shopAPI.mine();
      if (shopsRes.data.length > 0) {
        const results = await Promise.all(
          shopsRes.data.map(async (shop) => {
            const [shiftsRes, rosterRes] = await Promise.all([
              shiftAPI.getByShop(shop.id),
              rosterAPI.shopRoster(shop.id),
            ]);
            return {
              shop,
              shifts: shiftsRes.data,
              pendingCount: rosterRes.data.filter((r) => r.status === 'pending').length,
            };
          })
        );
        setSections(results);
      } else {
        setSections([]);
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const unsub = navigation.addListener('focus', () => {
      if (!loading) load();
    });
    return unsub;
  }, [navigation, load, loading]);

  function confirmDeleteShop(shop, shiftCount) {
    setDeleteReason('');
    setDeleteTarget({ shop, shiftCount });
  }

  async function deleteShop() {
    const shopId = deleteTarget.shop.id;
    setDeleting(shopId);
    setDeleteTarget(null);
    try {
      await shopAPI.delete(shopId);
      setSections((prev) => prev.filter((s) => s.shop.id !== shopId));
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setDeleting(null);
    }
  }

  function confirmDeleteShift(shift) {
    Alert.alert(
      'Delete shift?',
      `"${shift.title}" on ${formatDate(shift.shift_date)} will be permanently deleted along with all applications.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => doDeleteShift(shift) },
      ]
    );
  }

  async function doDeleteShift(shift) {
    setDeletingShift(shift.id);
    try {
      await shiftAPI.delete(shift.id);
      setSections((prev) => prev.map((sec) =>
        sec.shop.id === shift.shop_id
          ? { ...sec, shifts: sec.shifts.filter((sh) => sh.id !== shift.id) }
          : sec
      ));
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setDeletingShift(null);
    }
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function formatTime(t) { return t?.slice(0, 5) ?? ''; }

  const statusColor = { open: '#16a34a', filled: '#c07830', cancelled: '#dc2626', completed: '#6b7280' };
  const shopCount = sections.length;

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
        <View>
          <Text style={styles.greeting}>Hello, {profile?.firstName}</Text>
          <Text style={styles.subGreeting}>{shopCount} of {MAX_SHOPS} shops</Text>
        </View>
        <TouchableOpacity
          onPress={() =>
            Alert.alert('Log out', 'Are you sure you want to log out?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Log out', style: 'destructive', onPress: logout },
            ])
          }
          style={styles.logoutBtn}
        >
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={sections}
        keyExtractor={(item) => item.shop.id}
        contentContainerStyle={{ padding: spacing.lg }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.brand[500]} />}
        ListFooterComponent={
          shopCount < MAX_SHOPS ? (
            <TouchableOpacity
              style={styles.addShopBtn}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('CreateShop')}
            >
              <Text style={styles.addShopText}>+ Add New Shop</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.limitText}>Maximum {MAX_SHOPS} shops reached</Text>
          )
        }
        renderItem={({ item: { shop, shifts, pendingCount } }) => {
          const isOpen = expanded.has(shop.id);
          return (
            <View style={styles.shopSection}>
              {/* Shop header row */}
              <View style={styles.shopHeader}>
                <TouchableOpacity
                  style={styles.shopNameRow}
                  onPress={() => toggleShop(shop.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.shopName}>{shop.name}</Text>
                  <Text style={styles.shopChevron}>{isOpen ? '▾' : '▸'}</Text>
                </TouchableOpacity>

                <View style={styles.shopActions}>
                  <TouchableOpacity
                    style={styles.rosterBtn}
                    onPress={() => navigation.navigate('RosterApplications', { shop })}
                  >
                    {pendingCount > 0 && (
                      <View style={styles.pendingDot}>
                        <Text style={styles.pendingDotText}>{pendingCount}</Text>
                      </View>
                    )}
                    <Text style={styles.rosterBtnText}>Freelancers</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => confirmDeleteShop(shop, shifts.length)}
                    disabled={deleting === shop.id}
                  >
                    {deleting === shop.id
                      ? <ActivityIndicator size="small" color="#dc2626" />
                      : <Text style={styles.deleteBtnText}>Delete</Text>}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Collapsible shifts */}
              {isOpen && (
                <>
                  {shifts.length === 0 ? (
                    <View style={styles.noShifts}>
                      <Text style={styles.noShiftsText}>No shifts posted yet</Text>
                    </View>
                  ) : (
                    shifts.map((item) => (
                      <View key={item.id} style={styles.card}>
                        <TouchableOpacity
                          activeOpacity={0.85}
                          onPress={() => navigation.navigate('ShiftApplications', { shift: item })}
                        >
                          <View style={styles.cardRow}>
                            <Text style={styles.cardTitle}>{item.title}</Text>
                            <View style={[styles.badge, { backgroundColor: statusColor[item.status] ?? '#6b7280' }]}>
                              <Text style={styles.badgeText}>{item.status}</Text>
                            </View>
                          </View>
                          <Text style={styles.cardDate}>
                            {formatDate(item.shift_date)}  •  {formatTime(item.start_time)} – {formatTime(item.end_time)}
                          </Text>
                          <View style={styles.cardFooter}>
                            <Text style={styles.cardPay}>€{item.hourly_pay}/hr</Text>
                            <Text style={styles.cardApply}>View applicants →</Text>
                          </View>
                        </TouchableOpacity>
                        <View style={styles.cardActions}>
                          <TouchableOpacity
                            style={styles.shiftDeleteBtn}
                            onPress={() => confirmDeleteShift(item)}
                            disabled={deletingShift === item.id}
                          >
                            {deletingShift === item.id
                              ? <ActivityIndicator size="small" color="#dc2626" />
                              : <Text style={styles.shiftDeleteText}>Delete shift</Text>}
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))
                  )}

                  <TouchableOpacity
                    style={styles.addShiftBtn}
                    activeOpacity={0.85}
                    onPress={() => navigation.navigate('CreateShift', { shop })}
                  >
                    <Text style={styles.addShiftText}>+ Add Shift</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          );
        }}
      />
      {/* Delete confirmation modal */}
      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setDeleteTarget(null)}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <Text style={styles.modalTitle}>Delete "{deleteTarget?.shop.name}"?</Text>
              <Text style={styles.modalWarning}>
                This will permanently delete the shop, {deleteTarget?.shiftCount} shift{deleteTarget?.shiftCount !== 1 ? 's' : ''}, and all applications.{'\n\n'}This cannot be undone.
              </Text>
              <Text style={styles.modalLabel}>Reason for deletion *</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Shop closed permanently, duplicate listing..."
                placeholderTextColor={colors.gray[400]}
                value={deleteReason}
                onChangeText={setDeleteReason}
                multiline
                numberOfLines={3}
                autoFocus
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancel}
                  onPress={() => setDeleteTarget(null)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalDelete, deleteReason.trim().length < 10 && styles.modalDeleteDisabled]}
                  onPress={deleteShop}
                  disabled={deleteReason.trim().length < 10}
                >
                  <Text style={styles.modalDeleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: colors.bg },
  center:         { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, paddingTop: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[200], backgroundColor: colors.white },
  greeting:       { fontSize: font.sizes.xl, fontWeight: font.weights.bold, color: colors.coffee.dark },
  subGreeting:    { fontSize: font.sizes.sm, color: colors.gray[400], marginTop: 2 },
  logoutBtn:      { paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.full, borderWidth: 1, borderColor: colors.gray[200] },
  logoutText:     { fontSize: font.sizes.sm, color: colors.gray[600] },

  shopSection:    { marginBottom: spacing.xl },
  shopHeader:     { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.sm },
  shopNameRow:    { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  shopName:       { fontSize: font.sizes.lg, fontWeight: font.weights.bold, color: colors.coffee.dark, flex: 1 },
  shopChevron:    { fontSize: font.sizes.md, color: colors.brand[500], fontWeight: font.weights.bold },
  shopActions:    { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rosterBtn:      { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: 5, paddingHorizontal: 10, borderRadius: radius.full, borderWidth: 1, borderColor: colors.gray[200], backgroundColor: colors.white },
  rosterBtnText:  { fontSize: font.sizes.xs, color: colors.gray[600], fontWeight: font.weights.medium },
  pendingDot:     { backgroundColor: '#dc2626', borderRadius: radius.full, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  pendingDotText: { color: colors.white, fontSize: 10, fontWeight: font.weights.bold },
  deleteBtn:      { paddingVertical: 5, paddingHorizontal: 10, borderRadius: radius.full, borderWidth: 1, borderColor: '#fca5a5', backgroundColor: '#fee2e2' },
  deleteBtnText:  { fontSize: font.sizes.xs, color: '#dc2626', fontWeight: font.weights.medium },

  card:             { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, ...shadow.md },
  cardRow:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardTitle:        { fontSize: font.sizes.md, fontWeight: font.weights.semibold, color: colors.coffee.dark, flex: 1, marginRight: spacing.sm },
  badge:            { paddingVertical: 2, paddingHorizontal: 8, borderRadius: radius.full },
  badgeText:        { color: colors.white, fontSize: font.sizes.xs, fontWeight: font.weights.semibold, textTransform: 'capitalize' },
  cardDate:         { fontSize: font.sizes.sm, color: colors.gray[400], marginBottom: spacing.sm },
  cardFooter:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPay:          { fontSize: font.sizes.md, fontWeight: font.weights.bold, color: colors.brand[500] },
  cardApply:        { fontSize: font.sizes.sm, color: colors.brand[500] },
  cardActions:      { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.gray[200], marginTop: spacing.sm, paddingTop: spacing.sm, alignItems: 'flex-end' },
  shiftDeleteBtn:   { paddingVertical: 4, paddingHorizontal: 10, borderRadius: radius.full, borderWidth: 1, borderColor: '#fca5a5', backgroundColor: '#fee2e2' },
  shiftDeleteText:  { fontSize: font.sizes.xs, color: '#dc2626', fontWeight: font.weights.medium },

  noShifts:       { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, alignItems: 'center', borderWidth: 1, borderColor: colors.gray[200], borderStyle: 'dashed' },
  noShiftsText:   { fontSize: font.sizes.sm, color: colors.gray[400] },

  addShiftBtn:    { borderRadius: radius.lg, paddingVertical: 12, alignItems: 'center', borderWidth: 1.5, borderColor: colors.brand[300], borderStyle: 'dashed', backgroundColor: colors.brand[50] },
  addShiftText:   { fontSize: font.sizes.sm, color: colors.brand[500], fontWeight: font.weights.semibold },

  addShopBtn:     { borderRadius: radius.lg, paddingVertical: 16, alignItems: 'center', borderWidth: 1.5, borderColor: colors.coffee.mid, borderStyle: 'dashed', backgroundColor: colors.white, marginTop: spacing.sm },
  addShopText:    { fontSize: font.sizes.md, color: colors.coffee.mid, fontWeight: font.weights.semibold },
  limitText:      { textAlign: 'center', fontSize: font.sizes.sm, color: colors.gray[400], marginTop: spacing.md },

  modalBackdrop:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: spacing.lg },
  modalCard:           { backgroundColor: colors.white, borderRadius: radius.xl, padding: spacing.lg, ...shadow.md },
  modalTitle:          { fontSize: font.sizes.lg, fontWeight: font.weights.bold, color: '#dc2626', marginBottom: spacing.sm },
  modalWarning:        { fontSize: font.sizes.sm, color: colors.gray[600], marginBottom: spacing.md, lineHeight: 20 },
  modalLabel:          { fontSize: font.sizes.sm, fontWeight: font.weights.semibold, color: colors.coffee.dark, marginBottom: spacing.xs },
  modalInput:          { backgroundColor: colors.bg, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray[200], paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: font.sizes.sm, color: colors.coffee.dark, height: 80, textAlignVertical: 'top' },
  modalActions:        { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.lg },
  modalCancel:         { paddingVertical: 10, paddingHorizontal: 18, borderRadius: radius.full, borderWidth: 1, borderColor: colors.gray[200] },
  modalCancelText:     { fontSize: font.sizes.sm, color: colors.gray[600], fontWeight: font.weights.medium },
  modalDelete:         { paddingVertical: 10, paddingHorizontal: 18, borderRadius: radius.full, backgroundColor: '#dc2626' },
  modalDeleteDisabled: { backgroundColor: colors.gray[300] },
  modalDeleteText:     { fontSize: font.sizes.sm, color: colors.white, fontWeight: font.weights.bold },
});
