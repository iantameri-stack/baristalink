import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { baristaAPI } from '../../services/api';
import { colors, font, spacing, radius } from '../../utils/theme';
import EU_COUNTRIES from '../../data/euCountries';

import StepIndicator from '../../components/common/StepIndicator';
import CountryPicker from '../../components/common/CountryPicker';
import RegionPicker from '../../components/common/RegionPicker';
import PhoneInput from '../../components/common/PhoneInput';
import DatePickerField from '../../components/common/DatePickerField';
import WorkExperienceCard from '../../components/common/WorkExperienceCard';
import PhotoPicker from '../../components/common/PhotoPicker';
import FilePicker from '../../components/common/FilePicker';

const TOTAL_STEPS = 5;

const SKILLS = [
  'Espresso', 'Latte Art', 'Cold Brew', 'Pour Over',
  'AeroPress', 'Filter Coffee', 'Cappuccino', 'Flat White',
  'Barista Basics', 'Cash Handling',
];

const EMPTY_EXPERIENCE = { company: '', role: '', start_date: '', end_date: '', description: '' };

export default function BaristaOnboardingScreen() {
  const { profile, setBaristaProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // ── Form State ──
  const [form, setForm] = useState({
    country: '',
    region: '',
    workAuthorized: null,   // null | true | false
    dob: null,              // Date object
    phone: '',
    years_exp: '0',
    hourly_rate: '',
    bio: '',
    photo_url: '',
    cv_url: '',
  });
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [workExperiences, setWorkExperiences] = useState([]);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const selectedCountry = EU_COUNTRIES.find((c) => c.code === form.country);
  const phoneCode = selectedCountry?.phoneCode || '+358';
  const regions = selectedCountry?.regions || [];

  // ── Age check ──
  function getAge(dob) {
    if (!dob) return null;
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age;
  }

  // ── Skills toggle ──
  function toggleSkill(skill) {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  // ── Work experience helpers ──
  function addExperience() {
    setWorkExperiences((prev) => [...prev, { ...EMPTY_EXPERIENCE }]);
  }
  function updateExperience(idx, updated) {
    setWorkExperiences((prev) => prev.map((e, i) => (i === idx ? updated : e)));
  }
  function removeExperience(idx) {
    setWorkExperiences((prev) => prev.filter((_, i) => i !== idx));
  }

  // ── Step Validation ──
  function validateStep() {
    switch (step) {
      case 0: {
        if (!form.country) return 'Please select your country';
        if (form.workAuthorized === null) return 'Please confirm your work authorization';
        if (form.workAuthorized === false) return 'Legal work authorization is required to use BaristaLink. You cannot proceed without it.';
        if (!form.dob) return 'Please enter your date of birth';
        const age = getAge(form.dob);
        if (age < 18) return 'You must be at least 18 years old';
        return null;
      }
      case 1: {
        if (!form.phone.trim()) return 'Please enter your phone number';
        return null;
      }
      case 2: {
        if (selectedSkills.length === 0) return 'Please select at least one skill';
        return null;
      }
      case 3:
        return null; // Work history is optional
      case 4:
        return null; // Photo/CV optional
      default:
        return null;
    }
  }

  function handleNext() {
    const error = validateStep();
    if (error) return Alert.alert('Hold on', error);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }

  function handleBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  // ── Submit ──
  async function handleSubmit() {
    const error = validateStep();
    if (error) return Alert.alert('Hold on', error);

    setLoading(true);
    try {
      // Format DOB as YYYY-MM-DD
      const dobStr = form.dob
        ? `${form.dob.getFullYear()}-${String(form.dob.getMonth() + 1).padStart(2, '0')}-${String(form.dob.getDate()).padStart(2, '0')}`
        : undefined;

      // Format work experiences for backend
      const experiences = workExperiences
        .filter((e) => e.company && e.role)
        .map((e) => ({
          company: e.company,
          role: e.role,
          start_date: e.start_date || undefined,
          end_date: e.end_date || undefined,
          description: e.description || undefined,
        }));

      const payload = {
        phone:           `${phoneCode} ${form.phone}`.trim(),
        country:         form.country,
        region:          form.region || undefined,
        work_authorized: true,
        date_of_birth:   dobStr,
        years_exp:       parseInt(form.years_exp, 10) || 0,
        hourly_rate:     form.hourly_rate ? parseFloat(form.hourly_rate) : undefined,
        bio:             form.bio || undefined,
        skills:          selectedSkills.length > 0 ? selectedSkills : undefined,
        photo_url:       form.photo_url || undefined,
        cv_url:          form.cv_url || undefined,
        work_experiences: experiences.length > 0 ? experiences : undefined,
      };

      const res = await baristaAPI.setup(payload);
      setBaristaProfile(res.data);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  }

  // ── Render Steps ──
  function renderStep() {
    switch (step) {
      // ════════════════════════ STEP 0: Location & Legal ════════════════════════
      case 0:
        return (
          <>
            <Text style={styles.sectionLabel}>Where are you located?</Text>
            <CountryPicker
              data={EU_COUNTRIES}
              value={form.country}
              onSelect={(code) => {
                set('country')(code);
                set('region')('');
              }}
              placeholder="Select your EU country"
            />
            {regions.length > 0 && (
              <RegionPicker
                regions={regions}
                value={form.region}
                onSelect={set('region')}
                placeholder="Select your region"
              />
            )}

            <Text style={styles.sectionLabel}>Work Authorization</Text>
            <Text style={styles.question}>
              Are you legally authorized to work in {selectedCountry?.name || 'this country'}?
            </Text>
            <View style={styles.toggleRow}>
              <TouchableOpacity
                style={[styles.toggle, form.workAuthorized === true && styles.toggleActive]}
                onPress={() => set('workAuthorized')(true)}
              >
                <Text style={[styles.toggleText, form.workAuthorized === true && styles.toggleTextActive]}>
                  Yes
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggle, form.workAuthorized === false && styles.toggleNo]}
                onPress={() => set('workAuthorized')(false)}
              >
                <Text style={[styles.toggleText, form.workAuthorized === false && styles.toggleTextActive]}>
                  No
                </Text>
              </TouchableOpacity>
            </View>
            {form.workAuthorized === false && (
              <Text style={styles.errorText}>
                You must be legally authorized to work in your selected country to use BaristaLink.
              </Text>
            )}

            <Text style={styles.sectionLabel}>Date of Birth</Text>
            <DatePickerField value={form.dob} onChange={set('dob')} />
          </>
        );

      // ════════════════════════ STEP 1: Contact & Experience ════════════════════
      case 1:
        return (
          <>
            <Text style={styles.sectionLabel}>Phone Number</Text>
            <PhoneInput
              countryCode={phoneCode}
              value={form.phone}
              onChangeText={set('phone')}
            />

            <Text style={styles.sectionLabel}>Experience</Text>
            <View style={styles.row}>
              <View style={styles.halfWrap}>
                <Text style={styles.fieldLabel}>Years of experience</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  placeholderTextColor={colors.gray[400]}
                  keyboardType="number-pad"
                  value={form.years_exp}
                  onChangeText={set('years_exp')}
                />
              </View>
              <View style={styles.halfWrap}>
                <Text style={styles.fieldLabel}>Hourly rate (€)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Optional"
                  placeholderTextColor={colors.gray[400]}
                  keyboardType="decimal-pad"
                  value={form.hourly_rate}
                  onChangeText={set('hourly_rate')}
                />
              </View>
            </View>
          </>
        );

      // ════════════════════════ STEP 2: Skills & Bio ═══════════════════════════
      case 2:
        return (
          <>
            <Text style={styles.sectionLabel}>
              Your Skills  <Text style={styles.hint}>(tap to select)</Text>
            </Text>
            <View style={styles.skillsGrid}>
              {SKILLS.map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <TouchableOpacity
                    key={skill}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => toggleSkill(skill)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{skill}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionLabel}>
              Short Bio  <Text style={styles.hint}>(optional)</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              placeholder="Tell shops what makes you a great barista..."
              placeholderTextColor={colors.gray[400]}
              multiline
              numberOfLines={4}
              value={form.bio}
              onChangeText={set('bio')}
            />
          </>
        );

      // ════════════════════════ STEP 3: Work History ═══════════════════════════
      case 3:
        return (
          <>
            <Text style={styles.sectionLabel}>
              Work Experience  <Text style={styles.hint}>(optional)</Text>
            </Text>
            <Text style={styles.subHint}>Add your previous barista or hospitality experience</Text>

            {workExperiences.map((exp, idx) => (
              <WorkExperienceCard
                key={idx}
                item={exp}
                index={idx}
                onChange={updateExperience}
                onRemove={removeExperience}
              />
            ))}

            <TouchableOpacity style={styles.addBtn} onPress={addExperience} activeOpacity={0.7}>
              <Text style={styles.addBtnText}>+ Add Experience</Text>
            </TouchableOpacity>
          </>
        );

      // ════════════════════════ STEP 4: Photo & CV ════════════════════════════
      case 4:
        return (
          <>
            <Text style={styles.sectionLabel}>Profile Photo</Text>
            <Text style={styles.subHint}>Help shops recognize you</Text>
            <PhotoPicker value={form.photo_url} onUploaded={set('photo_url')} />

            <Text style={styles.sectionLabel}>
              CV / Resume  <Text style={styles.hint}>(optional)</Text>
            </Text>
            <FilePicker value={form.cv_url} onUploaded={set('cv_url')} />
          </>
        );

      default:
        return null;
    }
  }

  // ── Main Render ──
  const isLast = step === TOTAL_STEPS - 1;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <Text style={styles.title}>Welcome, {profile?.firstName}!</Text>
        <Text style={styles.subtitle}>Let's set up your barista profile</Text>

        <StepIndicator current={step} total={TOTAL_STEPS} />

        {renderStep()}

        {/* Navigation Buttons */}
        <View style={styles.navRow}>
          {step > 0 && (
            <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.nextBtn, step === 0 && { flex: 1 }]}
            onPress={isLast ? handleSubmit : handleNext}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.nextBtnText}>
                {isLast ? 'Complete Setup  ☕' : 'Next'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll:         { flex: 1, backgroundColor: colors.coffee.dark },
  container:      { padding: spacing.xl, paddingBottom: 48 },
  title:          { fontSize: font.sizes.xxl, fontWeight: font.weights.bold, color: colors.brand[300], fontFamily: 'Georgia', textAlign: 'center', marginTop: 50 },
  subtitle:       { fontSize: font.sizes.md, color: '#d4b896', textAlign: 'center', marginTop: spacing.xs, marginBottom: spacing.sm, lineHeight: 22 },

  sectionLabel:   { fontSize: font.sizes.sm, fontWeight: font.weights.semibold, color: '#d4b896', marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.8 },
  hint:           { fontSize: font.sizes.xs, color: colors.gray[400], textTransform: 'none', letterSpacing: 0 },
  fieldLabel:     { fontSize: font.sizes.sm, color: colors.gray[400], marginBottom: spacing.xs },
  subHint:        { fontSize: font.sizes.sm, color: colors.gray[400], marginBottom: spacing.md },
  question:       { fontSize: font.sizes.md, color: colors.white, marginBottom: spacing.md, lineHeight: 22 },

  input:          { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.xl, padding: spacing.md, color: colors.white, fontSize: font.sizes.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  bioInput:       { height: 100, textAlignVertical: 'top' },
  row:            { flexDirection: 'row', gap: spacing.sm },
  halfWrap:       { flex: 1 },

  // Toggle buttons (Yes/No)
  toggleRow:      { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  toggle:         { flex: 1, paddingVertical: spacing.md, borderRadius: radius.xl, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  toggleActive:   { backgroundColor: colors.brand[500], borderColor: colors.brand[500] },
  toggleNo:       { backgroundColor: '#7f1d1d', borderColor: '#991b1b' },
  toggleText:     { color: '#d4b896', fontSize: font.sizes.md, fontWeight: font.weights.semibold },
  toggleTextActive: { color: colors.white },
  errorText:      { color: '#ff6b6b', fontSize: font.sizes.sm, marginBottom: spacing.sm, lineHeight: 20 },

  // Skills chips
  skillsGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  chip:           { paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.05)' },
  chipActive:     { backgroundColor: colors.brand[500], borderColor: colors.brand[500] },
  chipText:       { color: '#d4b896', fontSize: font.sizes.sm },
  chipTextActive: { color: colors.white, fontWeight: font.weights.semibold },

  // Add experience button
  addBtn:         { borderWidth: 1.5, borderColor: colors.brand[500], borderRadius: radius.xl, padding: spacing.md, alignItems: 'center', borderStyle: 'dashed' },
  addBtnText:     { color: colors.brand[300], fontSize: font.sizes.md, fontWeight: font.weights.semibold },

  // Navigation
  navRow:         { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl },
  backBtn:        { flex: 0.4, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.xl, padding: spacing.md, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  backBtnText:    { color: '#d4b896', fontSize: font.sizes.md, fontWeight: font.weights.semibold },
  nextBtn:        { flex: 0.6, backgroundColor: colors.brand[500], borderRadius: radius.xl, padding: spacing.md, alignItems: 'center' },
  nextBtnText:    { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
});
