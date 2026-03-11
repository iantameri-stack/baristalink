import { useState } from 'react';
import { View, Text, Image, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { baristaAPI } from '../../services/api';
import { colors, font, spacing, radius } from '../../utils/theme';

export default function PhotoPicker({ value, onUploaded }) {
  const [uploading, setUploading] = useState(false);

  async function pick() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      return Alert.alert('Permission needed', 'Please allow access to your photo library');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    await upload(asset);
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      return Alert.alert('Permission needed', 'Please allow camera access');
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    await upload(asset);
  }

  async function upload(asset) {
    setUploading(true);
    try {
      const ext = asset.uri.split('.').pop()?.toLowerCase() || 'jpg';
      const contentType = ext === 'png' ? 'image/png' : 'image/jpeg';

      const { data } = await baristaAPI.getUploadUrl({ file_type: 'photo', content_type: contentType });

      const resp = await fetch(asset.uri);
      const blob = await resp.blob();
      await fetch(data.upload_url, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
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
    <View style={styles.wrap}>
      <TouchableOpacity style={styles.avatar} onPress={pick} activeOpacity={0.8}>
        {uploading ? (
          <ActivityIndicator color={colors.brand[500]} size="large" />
        ) : value ? (
          <Image source={{ uri: value }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderIcon}>📷</Text>
            <Text style={styles.placeholderText}>Add Photo</Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.btn} onPress={pick}>
          <Text style={styles.btnText}>Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={takePhoto}>
          <Text style={styles.btnText}>Camera</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:            { alignItems: 'center', marginBottom: spacing.lg },
  avatar:          { width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 2, borderColor: colors.brand[500], justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  image:           { width: 120, height: 120, borderRadius: 60 },
  placeholder:     { alignItems: 'center' },
  placeholderIcon: { fontSize: 32 },
  placeholderText: { color: colors.gray[400], fontSize: font.sizes.sm, marginTop: spacing.xs },
  buttons:         { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  btn:             { backgroundColor: 'rgba(255,255,255,0.08)', paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.full, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  btnText:         { color: colors.brand[300], fontSize: font.sizes.sm, fontWeight: font.weights.semibold },
});
