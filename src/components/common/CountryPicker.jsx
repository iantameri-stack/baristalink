import { useState } from 'react';
import {
  View, Text, TouchableOpacity, Modal, FlatList,
  TextInput, StyleSheet, SafeAreaView,
} from 'react-native';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function CountryPicker({ data, value, onSelect, placeholder = 'Select country' }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selected = data.find((c) => c.code === value);
  const filtered = search
    ? data.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : data;

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setOpen(true)} activeOpacity={0.7}>
        <Text style={[styles.triggerText, !selected && styles.placeholder]}>
          {selected ? `${selected.flag}  ${selected.name}` : placeholder}
        </Text>
        <Text style={styles.arrow}>▾</Text>
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" transparent>
        <SafeAreaView style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Country</Text>
            <TouchableOpacity onPress={() => { setOpen(false); setSearch(''); }}>
              <Text style={styles.close}>Done</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.search}
            placeholder="Search..."
            placeholderTextColor={colors.gray[400]}
            value={search}
            onChangeText={setSearch}
            autoFocus
          />

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.row, item.code === value && styles.rowActive]}
                onPress={() => { onSelect(item.code); setOpen(false); setSearch(''); }}
              >
                <Text style={styles.flag}>{item.flag}</Text>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.phone}>{item.phoneCode}</Text>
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
  search:      { backgroundColor: 'rgba(255,255,255,0.08)', margin: spacing.lg, borderRadius: radius.xl, padding: spacing.md, color: colors.white, fontSize: font.sizes.md },
  row:         { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.06)' },
  rowActive:   { backgroundColor: 'rgba(192,120,48,0.15)' },
  flag:        { fontSize: 22, marginRight: spacing.md },
  name:        { flex: 1, color: colors.white, fontSize: font.sizes.md },
  phone:       { color: colors.gray[400], fontSize: font.sizes.sm },
});
