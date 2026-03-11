import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { baristaAPI } from '../../services/api';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function FilePicker({ value, onUploaded, label = 'Upload CV (PDF)' }) {
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState(null);

  async function pickFile() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setFileName(file.name);
      setUploading(true);

      const { data } = await baristaAPI.getUploadUrl({
        file_type: 'cv',
        content_type: 'application/pdf',
      });

      const resp = await fetch(file.uri);
      const blob = await resp.blob();
      await fetch(data.upload_url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/pdf' },
        body: blob,
      });

      onUploaded(data.cdn_url);
    } catch (err) {
      Alert.alert('Upload failed', err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <TouchableOpacity style={styles.picker} onPress={pickFile} activeOpacity={0.7}>
      {uploading ? (
        <ActivityIndicator color={colors.brand[500]} />
      ) : (
        <>
          <Text style={styles.icon}>{value ? '✅' : '📄'}</Text>
          <View style={styles.info}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.hint}>
              {value ? (fileName || 'CV uploaded') : 'Tap to select a PDF file'}
            </Text>
          </View>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  picker: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.xl, padding: spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', marginBottom: spacing.sm, gap: spacing.md },
  icon:   { fontSize: 28 },
  info:   { flex: 1 },
  label:  { color: colors.white, fontSize: font.sizes.md, fontWeight: font.weights.semibold },
  hint:   { color: colors.gray[400], fontSize: font.sizes.sm, marginTop: 2 },
});
