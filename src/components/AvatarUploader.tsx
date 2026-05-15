import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

interface Props {
  currentUri?: string | null;
  onImageSelected: (localUri: string) => void;
  uploading?: boolean;
  size?: number;
}

const AvatarUploader: React.FC<Props> = ({
  currentUri,
  onImageSelected,
  uploading = false,
  size = 100,
}) => {
  const [localUri, setLocalUri] = useState<string | null>(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission required',
        'Gallery access is needed to upload your commander portrait.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      setLocalUri(uri);
      onImageSelected(uri);
    }
  };

  const displayUri = localUri ?? currentUri;

  return (
    <TouchableOpacity style={[styles.container, { width: size, height: size }]} onPress={pickImage}>
      {displayUri ? (
        <Image source={{ uri: displayUri }} style={[styles.avatar, { width: size, height: size }]} />
      ) : (
        <View style={[styles.placeholder, { width: size, height: size }]}>
          <Text style={styles.placeholderIcon}>👤</Text>
          <Text style={styles.placeholderText}>TAP TO UPLOAD</Text>
        </View>
      )}

      {uploading && (
        <View style={[styles.overlay, { width: size, height: size }]}>
          <ActivityIndicator color={COLORS.accentGlow} />
        </View>
      )}

      {!uploading && (
        <View style={styles.editBadge}>
          <Text style={styles.editIcon}>✎</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.round,
    overflow: 'visible',
    position: 'relative',
  },
  avatar: {
    borderRadius: RADIUS.round,
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  placeholder: {
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.veil,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: { fontSize: 28 },
  placeholderText: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 7,
    letterSpacing: 0.5,
    marginTop: 2,
    textAlign: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.background,
  },
  editIcon: {
    color: COLORS.text,
    fontSize: 12,
  },
});

export default AvatarUploader;
