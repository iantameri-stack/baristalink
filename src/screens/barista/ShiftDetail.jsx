import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { shiftAPI, applicationAPI } from '../../services/api';
import { Badge } from '../../components/common';
import { colors, font, spacing, radius, shadow } from '../../utils/theme';

export default function ShiftDetail({ route, navigation }) {
  const { shopId } = route.params;
  const [shifts, setShifts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);

  useEffect(() => {
    shiftAPI.getByShop(shopId, { status: 'open' })
      .then(({ data }) => setShifts(data))
      .catch(() => Alert.alert('Error', 'Could not load shifts'))
      .finally(() => setLoading(false));
  }, [shopId]);

  async function applyToShift(shiftId) {
    setApplying(shiftId);
    try {
      await applicationAPI.apply(shiftId, {});
      Alert.alert('Applied!', 'Your application has been sent.');
      setShifts((prev) => prev.map((s) => s.id === shiftId ? { ...s, _applied: true } : s));
    } catch (err) {
      const msg = err.response?.data?.detail ?? err.message;
      Alert.alert('Error', msg);
    } finally {
      setApplying(null);
    }
  }

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={colors.brand[500]} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>Available Shifts</Text>

      {shifts.length === 0 && (
        <Text style={styles.empty}>No open shifts at this location.</Text>
      )}

      {shifts.map((shift) => (
        <View key={shift.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>{shift.title}</Text>
            <Badge label={`$${shift.hourly_pay}/hr`} status="open" />
          </View>

          <Text style={styles.date}>
            {shift.shift_date} · {shift.start_time.slice(0, 5)} – {shift.end_time.slice(0, 5)}
          </Text>

          {shift.description && <Text style={styles.desc}>{shift.description}</Text>}

          {shift.required_skills?.length > 0 && (
            <View style={styles.skills}>
              {shift.required_skills.map((s) => (
                <View key={s} style={styles.skillPill}><Text style={styles.skillText}>{s}</Text></View>
              ))}
            </View>
          )}

          <TouchableOpacity
            style={[styles.applyBtn, shift._applied && styles.applyBtnDone]}
            onPress={() => !shift._applied && applyToShift(shift.id)}
            disabled={!!shift._applied || applying === shift.id}
            activeOpacity={0.85}
          >
            {applying === shift.id
              ? <ActivityIndicator color={colors.white} />
              : <Text style={styles.applyBtnText}>{shift._applied ? '✓ Applied' : 'Apply Now'}</Text>
            }
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: colors.bg },
  content:        { padding: spacing.lg, paddingBottom: 40 },
  back:           { marginBottom: spacing.md },
  backText:       { color: colors.brand[600], fontSize: font.sizes.md, fontWeight: font.weights.medium },
  heading:        { fontSize: font.sizes.xl, fontWeight: font.weights.bold, color: colors.coffee.dark, marginBottom: spacing.md },
  empty:          { color: colors.gray[600], textAlign: 'center', marginTop: 40 },
  card:           { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, ...shadow.md },
  cardHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.xs },
  title:          { fontSize: font.sizes.md, fontWeight: font.weights.bold, color: colors.coffee.dark, flex: 1, marginRight: spacing.sm },
  date:           { fontSize: font.sizes.sm, color: colors.gray[600], marginBottom: spacing.xs },
  desc:           { fontSize: font.sizes.sm, color: colors.gray[600], marginBottom: spacing.sm },
  skills:         { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm },
  skillPill:      { backgroundColor: colors.brand[50], borderRadius: radius.full, paddingVertical: 3, paddingHorizontal: spacing.sm },
  skillText:      { fontSize: font.sizes.xs, color: colors.brand[600] },
  applyBtn:       { backgroundColor: colors.brand[500], borderRadius: radius.xl, padding: spacing.sm, alignItems: 'center', marginTop: spacing.xs },
  applyBtnDone:   { backgroundColor: colors.gray[400] },
  applyBtnText:   { color: colors.white, fontWeight: font.weights.bold, fontSize: font.sizes.sm },
});
