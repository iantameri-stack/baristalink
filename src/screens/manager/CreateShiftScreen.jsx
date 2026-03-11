import { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, FlatList, ActivityIndicator, Alert, Modal, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { shiftAPI } from '../../services/api';
import { colors, font, spacing, radius, shadow } from '../../utils/theme';

// ─── Helpers ────────────────────────────────────────────────────────────────
function pad(n) { return String(n).padStart(2, '0'); }
function fmtDate(d) { return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
function fmtTime(d) { return `${pad(d.getHours())}:${pad(d.getMinutes())}:00`; }
function displayDate(d) { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
function displayTime(d) { return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }

// Generate every 15-min slot for a full day
const TIME_SLOTS = (() => {
  const slots = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 15) {
      slots.push({ h, m, label: `${pad(h)}:${pad(m)}` });
    }
  }
  return slots;
})();

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOW    = ['Mo','Tu','We','Th','Fr','Sa','Su']; // display, Mon-first
// getDay() returns 0=Sun, so we shift: Mon=0…Sun=6
function dowIndex(d) { return (d.getDay() + 6) % 7; }

// ─── Time Picker Modal ───────────────────────────────────────────────────────
function TimePickerModal({ visible, value, onSelect, onClose }) {
  const listRef = useRef(null);
  const selectedIndex = value.getHours() * 4 + Math.floor(value.getMinutes() / 15);

  function handleOpen() {
    // scroll to selected slot
    setTimeout(() => {
      listRef.current?.scrollToIndex({ index: Math.max(0, selectedIndex - 2), animated: false });
    }, 50);
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onShow={handleOpen}>
      <Pressable style={ps.backdrop} onPress={onClose} />
      <View style={ps.sheet}>
        <View style={ps.sheetHeader}>
          <Text style={ps.sheetTitle}>Select time</Text>
          <TouchableOpacity onPress={onClose} style={ps.doneBtn}>
            <Text style={ps.doneTxt}>Done</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          ref={listRef}
          data={TIME_SLOTS}
          keyExtractor={(item) => item.label}
          getItemLayout={(_, index) => ({ length: 52, offset: 52 * index, index })}
          onScrollToIndexFailed={() => {}}
          renderItem={({ item }) => {
            const active = item.h === value.getHours() && item.m === value.getMinutes();
            return (
              <TouchableOpacity
                style={[ps.timeRow, active && ps.timeRowActive]}
                onPress={() => {
                  const d = new Date(value);
                  d.setHours(item.h, item.m, 0, 0);
                  onSelect(d);
                  onClose();
                }}
              >
                <Text style={[ps.timeTxt, active && ps.timeTxtActive]}>{item.label}</Text>
                {active && <Text style={ps.checkmark}>✓</Text>}
              </TouchableOpacity>
            );
          }}
          style={{ maxHeight: 280 }}
        />
      </View>
    </Modal>
  );
}

// ─── Date Picker Modal ───────────────────────────────────────────────────────
function DatePickerModal({ visible, value, minDate, onSelect, onClose }) {
  const [year,  setYear]  = useState(value.getFullYear());
  const [month, setMonth] = useState(value.getMonth());

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  // Build the day grid (Mon-first weeks)
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = dowIndex(firstDay); // blanks before day 1
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const today = new Date(); today.setHours(0,0,0,0);
  const minD  = minDate ? new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate()) : null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Pressable style={ps.backdrop} onPress={onClose} />
      <View style={ps.sheet}>
        <View style={ps.sheetHeader}>
          <Text style={ps.sheetTitle}>Select date</Text>
          <TouchableOpacity onPress={onClose} style={ps.doneBtn}>
            <Text style={ps.doneTxt}>Done</Text>
          </TouchableOpacity>
        </View>

        {/* Month navigation */}
        <View style={ps.monthNav}>
          <TouchableOpacity onPress={prevMonth} style={ps.navBtn}>
            <Text style={ps.navArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={ps.monthLabel}>{MONTHS[month]} {year}</Text>
          <TouchableOpacity onPress={nextMonth} style={ps.navBtn}>
            <Text style={ps.navArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Day-of-week header */}
        <View style={ps.dowRow}>
          {DOW.map((d) => <Text key={d} style={ps.dowTxt}>{d}</Text>)}
        </View>

        {/* Day grid */}
        <View style={ps.calGrid}>
          {cells.map((day, i) => {
            if (!day) return <View key={`blank-${i}`} style={ps.dayCell} />;
            const cellDate = new Date(year, month, day);
            const isSelected = value.getFullYear() === year && value.getMonth() === month && value.getDate() === day;
            const isDisabled = minD && cellDate < minD;
            return (
              <TouchableOpacity
                key={day}
                style={[ps.dayCell, isSelected && ps.dayCellSelected, isDisabled && ps.dayCellDisabled]}
                onPress={() => {
                  if (isDisabled) return;
                  const d = new Date(year, month, day);
                  onSelect(d);
                  onClose();
                }}
                disabled={isDisabled}
              >
                <Text style={[ps.dayTxt, isSelected && ps.dayTxtSelected, isDisabled && ps.dayTxtDisabled]}>
                  {day}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

// ─── Day/Preset data ─────────────────────────────────────────────────────────
const DAYS = [
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
  { label: 'Sun', value: 0 },
];
const PRESETS = [
  { label: 'Weekdays', days: new Set([1, 2, 3, 4, 5]) },
  { label: 'Weekends', days: new Set([6, 0]) },
  { label: 'Every day', days: new Set([0, 1, 2, 3, 4, 5, 6]) },
];

function generateDates(from, to, daySet) {
  const dates = [];
  const cursor = new Date(from); cursor.setHours(0,0,0,0);
  const end    = new Date(to);   end.setHours(0,0,0,0);
  while (cursor <= end) {
    if (daySet.has(cursor.getDay())) dates.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function CreateShiftScreen({ route, navigation }) {
  const { shop } = route.params;

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const startDefault = new Date(tomorrow); startDefault.setHours(8, 0, 0, 0);
  const endDefault   = new Date(tomorrow); endDefault.setHours(16, 0, 0, 0);

  const [mode, setMode]           = useState('single');
  const [title, setTitle]         = useState('');
  const [description, setDesc]    = useState('');
  const [shiftDate, setShiftDate] = useState(tomorrow);
  const [endDate, setEndDate]     = useState(() => {
    const d = new Date(tomorrow); d.setMonth(d.getMonth() + 1); return d;
  });
  const [selectedDays, setSelectedDays] = useState(new Set([1, 2, 3, 4, 5]));
  const [startTime, setStart]     = useState(startDefault);
  const [endTime, setEnd]         = useState(endDefault);
  const [hourlyPay, setPay]       = useState('');
  const [skills, setSkills]       = useState('');
  const [spots, setSpots]         = useState('1');
  const [saving, setSaving]       = useState(false);
  const [saveProgress, setSaveProgress] = useState(null);

  // Picker visibility
  const [showDatePicker,    setShowDatePicker]    = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showStartTime,     setShowStartTime]     = useState(false);
  const [showEndTime,       setShowEndTime]       = useState(false);

  function toggleDay(val) {
    setSelectedDays((prev) => {
      const next = new Set(prev);
      next.has(val) ? next.delete(val) : next.add(val);
      return next;
    });
  }

  const previewDates = mode === 'multi' && selectedDays.size > 0
    ? generateDates(shiftDate, endDate, selectedDays)
    : null;

  const shiftPayload = () => ({
    title: title.trim(),
    description: description.trim() || undefined,
    start_time: fmtTime(startTime),
    end_time:   fmtTime(endTime),
    hourly_pay: parseFloat(hourlyPay),
    required_skills: skills.trim() ? skills.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
    spots: parseInt(spots) || 1,
  });

  async function save() {
    if (!title.trim())        return Alert.alert('Required', 'Please enter a shift title');
    if (!hourlyPay)           return Alert.alert('Required', 'Please enter the hourly pay');
    if (endTime <= startTime) return Alert.alert('Invalid', 'End time must be after start time');

    if (mode === 'single') {
      setSaving(true);
      try {
        await shiftAPI.create(shop.id, { ...shiftPayload(), shift_date: fmtDate(shiftDate) });
        navigation.goBack();
      } catch (err) {
        Alert.alert('Error', err.response?.data?.detail || err.message);
      } finally { setSaving(false); }
      return;
    }

    if (selectedDays.size === 0) return Alert.alert('Required', 'Select at least one day of the week');
    if (endDate < shiftDate)     return Alert.alert('Invalid', 'End date must be after start date');
    const dates = generateDates(shiftDate, endDate, selectedDays);
    if (dates.length === 0)   return Alert.alert('No matches', 'No dates match the selected days in that range');
    if (dates.length > 62)    return Alert.alert('Too many', `That creates ${dates.length} shifts. Shorten the range (max 62)`);

    setSaving(true);
    setSaveProgress(`0 / ${dates.length}`);
    const payload = shiftPayload();
    let done = 0;
    try {
      for (const d of dates) {
        await shiftAPI.create(shop.id, { ...payload, shift_date: fmtDate(d) });
        done++;
        setSaveProgress(`${done} / ${dates.length}`);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', `Failed after ${done} shifts: ${err.response?.data?.detail || err.message}`);
    } finally { setSaving(false); setSaveProgress(null); }
  }

  const durationMins = (endTime - startTime) / 60000;
  const dh = Math.floor(durationMins / 60);
  const dm = durationMins % 60;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={s.headerInfo}>
          <Text style={s.headerTitle}>New Shift</Text>
          <Text style={s.headerSub}>{shop.name}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.form} keyboardShouldPersistTaps="handled">

        {/* Mode toggle */}
        <View style={s.modeRow}>
          {['single', 'multi'].map((m) => (
            <TouchableOpacity key={m} style={[s.modeBtn, mode === m && s.modeBtnActive]} onPress={() => setMode(m)}>
              <Text style={[s.modeBtnText, mode === m && s.modeBtnTextActive]}>
                {m === 'single' ? 'Single shift' : 'Multiple shifts'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Title */}
        <Text style={s.label}>Shift title *</Text>
        <TextInput
          style={s.input}
          placeholder="e.g. Morning Barista, Weekend Opener"
          placeholderTextColor={colors.gray[400]}
          value={title}
          onChangeText={setTitle}
        />

        {/* ── Single mode: one date ── */}
        {mode === 'single' && (
          <>
            <Text style={s.label}>Date *</Text>
            <TouchableOpacity style={s.pickerBtn} onPress={() => setShowDatePicker(true)}>
              <Text style={s.pickerBtnText}>{displayDate(shiftDate)}</Text>
              <Text style={s.pickerArrow}>›</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── Multi mode: days + range ── */}
        {mode === 'multi' && (
          <>
            <Text style={s.label}>Days of week *</Text>
            <View style={s.presetsRow}>
              {PRESETS.map((p) => (
                <TouchableOpacity key={p.label} style={s.presetBtn} onPress={() => setSelectedDays(new Set(p.days))}>
                  <Text style={s.presetBtnText}>{p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={s.daysRow}>
              {DAYS.map((d) => {
                const on = selectedDays.has(d.value);
                return (
                  <TouchableOpacity key={d.value} style={[s.dayBtn, on && s.dayBtnOn]} onPress={() => toggleDay(d.value)}>
                    <Text style={[s.dayBtnText, on && s.dayBtnTextOn]}>{d.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={s.dateRangeRow}>
              <View style={s.dateRangeCol}>
                <Text style={s.label}>From *</Text>
                <TouchableOpacity style={s.pickerBtn} onPress={() => setShowDatePicker(true)}>
                  <Text style={s.pickerBtnText}>{displayDate(shiftDate)}</Text>
                  <Text style={s.pickerArrow}>›</Text>
                </TouchableOpacity>
              </View>
              <View style={s.dateRangeCol}>
                <Text style={s.label}>To *</Text>
                <TouchableOpacity style={s.pickerBtn} onPress={() => setShowEndDatePicker(true)}>
                  <Text style={s.pickerBtnText}>{displayDate(endDate)}</Text>
                  <Text style={s.pickerArrow}>›</Text>
                </TouchableOpacity>
              </View>
            </View>

            {previewDates && (
              <View style={previewDates.length > 0 ? s.previewBox : s.previewBoxWarn}>
                <Text style={previewDates.length > 0 ? s.previewText : s.previewTextWarn}>
                  {previewDates.length > 0
                    ? `Creates ${previewDates.length} shift${previewDates.length !== 1 ? 's' : ''}`
                    : 'No dates match — adjust days or range'}
                </Text>
              </View>
            )}
          </>
        )}

        {/* Times */}
        <View style={s.timeRow}>
          <View style={s.timeCol}>
            <Text style={s.label}>Start time *</Text>
            <TouchableOpacity style={s.pickerBtn} onPress={() => setShowStartTime(true)}>
              <Text style={s.pickerBtnText}>{displayTime(startTime)}</Text>
              <Text style={s.pickerArrow}>›</Text>
            </TouchableOpacity>
          </View>
          <View style={s.timeDivider}><Text style={s.timeDash}>–</Text></View>
          <View style={s.timeCol}>
            <Text style={s.label}>End time *</Text>
            <TouchableOpacity style={s.pickerBtn} onPress={() => setShowEndTime(true)}>
              <Text style={s.pickerBtnText}>{displayTime(endTime)}</Text>
              <Text style={s.pickerArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>
        {durationMins > 0 && (
          <Text style={s.durationHint}>{dh > 0 ? `${dh}h ` : ''}{dm > 0 ? `${dm}min` : ''} shift</Text>
        )}

        {/* Pay */}
        <Text style={s.label}>Hourly pay (€) *</Text>
        <TextInput
          style={s.input}
          placeholder="e.g. 15.00"
          placeholderTextColor={colors.gray[400]}
          value={hourlyPay}
          onChangeText={setPay}
          keyboardType="decimal-pad"
        />

        <Text style={s.label}>Baristas needed per shift</Text>
        <TextInput style={s.input} value={spots} onChangeText={setSpots} keyboardType="number-pad" />

        <Text style={s.label}>Required skills (comma separated)</Text>
        <TextInput
          style={s.input}
          placeholder="e.g. Latte Art, Cold Brew, Espresso"
          placeholderTextColor={colors.gray[400]}
          value={skills}
          onChangeText={setSkills}
        />

        <Text style={s.label}>Notes (optional)</Text>
        <TextInput
          style={[s.input, s.multiline]}
          placeholder="Any extra details for the barista..."
          placeholderTextColor={colors.gray[400]}
          value={description}
          onChangeText={setDesc}
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity style={s.saveBtn} onPress={save} disabled={saving} activeOpacity={0.85}>
          {saving ? (
            <View style={s.savingRow}>
              <ActivityIndicator color={colors.white} />
              {saveProgress && <Text style={s.savingText}>{saveProgress}</Text>}
            </View>
          ) : (
            <Text style={s.saveBtnText}>
              {mode === 'multi' && previewDates?.length > 0 ? `Post ${previewDates.length} Shifts` : 'Post Shift'}
            </Text>
          )}
        </TouchableOpacity>

      </ScrollView>

      {/* ── Pure-JS Pickers ── */}
      <DatePickerModal
        visible={showDatePicker}
        value={shiftDate}
        minDate={new Date()}
        onSelect={(d) => { setShiftDate(d); if (endDate < d) setEndDate(d); }}
        onClose={() => setShowDatePicker(false)}
      />
      <DatePickerModal
        visible={showEndDatePicker}
        value={endDate}
        minDate={shiftDate}
        onSelect={setEndDate}
        onClose={() => setShowEndDatePicker(false)}
      />
      <TimePickerModal
        visible={showStartTime}
        value={startTime}
        onSelect={setStart}
        onClose={() => setShowStartTime(false)}
      />
      <TimePickerModal
        visible={showEndTime}
        value={endTime}
        onSelect={setEnd}
        onClose={() => setShowEndTime(false)}
      />
    </SafeAreaView>
  );
}

// ─── Picker Styles ────────────────────────────────────────────────────────────
const ps = StyleSheet.create({
  backdrop:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet:          { backgroundColor: colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 24 },
  sheetHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[200] },
  sheetTitle:     { fontSize: font.sizes.md, fontWeight: font.weights.bold, color: colors.coffee.dark },
  doneBtn:        { paddingVertical: 4, paddingHorizontal: 10 },
  doneTxt:        { fontSize: font.sizes.md, color: colors.brand[500], fontWeight: font.weights.semibold },

  // Time list
  timeRow:        { paddingVertical: 14, paddingHorizontal: spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray[200] },
  timeRowActive:  { backgroundColor: colors.brand[50] },
  timeTxt:        { fontSize: font.sizes.md, color: colors.coffee.dark },
  timeTxtActive:  { color: colors.brand[500], fontWeight: font.weights.bold },
  checkmark:      { fontSize: font.sizes.md, color: colors.brand[500] },

  // Calendar
  monthNav:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  monthLabel:     { fontSize: font.sizes.md, fontWeight: font.weights.bold, color: colors.coffee.dark },
  navBtn:         { padding: 8 },
  navArrow:       { fontSize: 22, color: colors.brand[500], fontWeight: font.weights.bold },
  dowRow:         { flexDirection: 'row', paddingHorizontal: spacing.md, marginBottom: 4 },
  dowTxt:         { flex: 1, textAlign: 'center', fontSize: 12, color: colors.gray[400], fontWeight: font.weights.semibold },
  calGrid:        { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  dayCell:        { width: '14.28%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 100 },
  dayCellSelected:{ backgroundColor: colors.brand[500] },
  dayCellDisabled:{ opacity: 0.3 },
  dayTxt:         { fontSize: font.sizes.sm, color: colors.coffee.dark },
  dayTxtSelected: { color: colors.white, fontWeight: font.weights.bold },
  dayTxtDisabled: {},
});

// ─── Screen Styles ────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe:               { flex: 1, backgroundColor: colors.bg },
  header:             { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, paddingTop: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[200], backgroundColor: colors.white, gap: spacing.md },
  backBtn:            { paddingVertical: 4, paddingHorizontal: 2 },
  backText:           { fontSize: font.sizes.md, color: colors.brand[500], fontWeight: font.weights.semibold },
  headerInfo:         { flex: 1 },
  headerTitle:        { fontSize: font.sizes.lg, fontWeight: font.weights.bold, color: colors.coffee.dark },
  headerSub:          { fontSize: font.sizes.sm, color: colors.gray[400] },
  form:               { padding: spacing.lg, paddingBottom: 80 },
  label:              { fontSize: font.sizes.sm, fontWeight: font.weights.semibold, color: colors.coffee.dark, marginBottom: spacing.xs, marginTop: spacing.md },
  input:              { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray[200], paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: font.sizes.md, color: colors.coffee.dark, ...shadow.md },
  multiline:          { height: 80, textAlignVertical: 'top', paddingTop: 12 },

  modeRow:            { flexDirection: 'row', backgroundColor: colors.gray[100], borderRadius: radius.lg, padding: 3 },
  modeBtn:            { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: radius.md },
  modeBtnActive:      { backgroundColor: colors.white, ...shadow.md },
  modeBtnText:        { fontSize: font.sizes.sm, color: colors.gray[500], fontWeight: font.weights.medium },
  modeBtnTextActive:  { color: colors.coffee.dark, fontWeight: font.weights.bold },

  presetsRow:         { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  presetBtn:          { paddingVertical: 5, paddingHorizontal: 12, borderRadius: radius.full, borderWidth: 1, borderColor: colors.brand[300], backgroundColor: colors.brand[50] },
  presetBtnText:      { fontSize: font.sizes.xs, color: colors.brand[500], fontWeight: font.weights.semibold },

  daysRow:            { flexDirection: 'row', gap: 6 },
  dayBtn:             { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray[200], backgroundColor: colors.white },
  dayBtnOn:           { backgroundColor: colors.brand[500], borderColor: colors.brand[500] },
  dayBtnText:         { fontSize: 11, color: colors.gray[500], fontWeight: font.weights.medium },
  dayBtnTextOn:       { color: colors.white, fontWeight: font.weights.bold },

  dateRangeRow:       { flexDirection: 'row', gap: spacing.sm },
  dateRangeCol:       { flex: 1 },

  previewBox:         { marginTop: spacing.sm, backgroundColor: '#dcfce7', borderRadius: radius.md, paddingVertical: 8, paddingHorizontal: 12 },
  previewBoxWarn:     { marginTop: spacing.sm, backgroundColor: '#fef3c7', borderRadius: radius.md, paddingVertical: 8, paddingHorizontal: 12 },
  previewText:        { fontSize: font.sizes.sm, color: '#16a34a', fontWeight: font.weights.semibold },
  previewTextWarn:    { fontSize: font.sizes.sm, color: '#92400e', fontWeight: font.weights.semibold },

  pickerBtn:          { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray[200], paddingHorizontal: spacing.md, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...shadow.md },
  pickerBtnText:      { fontSize: font.sizes.md, color: colors.coffee.dark },
  pickerArrow:        { fontSize: font.sizes.xl, color: colors.gray[400] },
  timeRow:            { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  timeCol:            { flex: 1 },
  timeDivider:        { paddingBottom: 12 },
  timeDash:           { fontSize: font.sizes.lg, color: colors.gray[400] },
  durationHint:       { fontSize: font.sizes.xs, color: colors.brand[500], marginTop: spacing.xs, fontWeight: font.weights.medium },

  saveBtn:            { backgroundColor: colors.brand[500], borderRadius: radius.full, paddingVertical: 14, alignItems: 'center', marginTop: spacing.xl },
  saveBtnText:        { color: colors.white, fontWeight: font.weights.bold, fontSize: font.sizes.md },
  savingRow:          { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  savingText:         { color: colors.white, fontWeight: font.weights.semibold, fontSize: font.sizes.sm },
});
