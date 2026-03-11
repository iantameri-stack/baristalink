import { useState } from 'react';
import {
  View, Text, TouchableOpacity, Modal, FlatList,
  StyleSheet, SafeAreaView,
} from 'react-native';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function RegionPicker({ regions = [], value, onSelect, placeholder = 'Select region' }) {
  const [open, setOpen] = useState(false);

  if (regions.length === 0) return null;

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setOpen(true)} activeOpacity={0.7}>
        <Text style={[styles.triggerText, !value && styles.placeholder]}>
          {value || placeholder}
        </Text>
        <Text style={styles.arrow}>▾</Text>
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" transparent>
        <SafeAreaView style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Region</Text>
            <TouchableOpacity onPress={() => setOpen(false)}>
              <Text style={styles.close}>Done</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={regions}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.row, item === value && styles.rowActive]}
                onPress={() => { onSelect(item); setOpen(false); }}
              >
                <Text style={styles.name}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger:     { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.xl, padding: spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  triggerText: { color: colors.white, fontSize: font.sizes.md },
  placeholder: { color: colors.gray[400] },
  arrow:       { color: colors.gray[400], fontSize: 16 },
  modal:       { flex: 1, backgroundColor: colors.coffee.dark },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  title:       { color: colors.white, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  close:       { color: colors.brand[300], fontSize: font.sizes.md, fontWeight: font.weights.semibold },
  row:         { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.06)' },
  rowActive:   { backgroundColor: 'rgba(192,120,48,0.15)' },
  name:        { color: colors.white, fontSize: font.sizes.md },
});
