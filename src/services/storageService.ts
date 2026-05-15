import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../firebase';

export const uploadAvatar = async (
  userId: string,
  localUri: string
): Promise<string> => {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const storageRef = ref(storage, `avatars/${userId}/avatar.jpg`);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  return await getDownloadURL(storageRef);
};

export const uploadUnitPortrait = async (
  userId: string,
  unitId: string,
  localUri: string
): Promise<string> => {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const storageRef = ref(storage, `units/${userId}/${unitId}.jpg`);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  return await getDownloadURL(storageRef);
};

export const deleteAvatar = async (userId: string): Promise<void> => {
  try {
    const storageRef = ref(storage, `avatars/${userId}/avatar.jpg`);
    await deleteObject(storageRef);
  } catch {
    // ignore if not found
  }
};
