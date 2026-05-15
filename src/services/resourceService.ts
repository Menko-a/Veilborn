import {
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import { agentLog } from '../debug/agentLog';
import { db } from '../firebase';
import { Resource } from '../types';

export const initResources = async (userId: string, runId: string): Promise<void> => {
  await setDoc(doc(db, 'resources', userId), {
    userId,
    runId,
    shards: 0,
    mana: 5,
    maxMana: 10,
    potions: 1,
    updatedAt: serverTimestamp(),
  });
};

export const getResources = async (userId: string): Promise<Resource | null> => {
  const snap = await getDoc(doc(db, 'resources', userId));
  if (!snap.exists()) return null;
  return snap.data() as Resource;
};

export const updateResources = async (
  userId: string,
  updates: Partial<Omit<Resource, 'userId' | 'runId'>>
): Promise<void> => {
  await updateDoc(doc(db, 'resources', userId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
};

export const addShards = async (userId: string, amount: number): Promise<void> => {
  const current = await getResources(userId);
  if (!current) return;
  await updateResources(userId, { shards: current.shards + amount });
};

export const spendShards = async (
  userId: string,
  amount: number
): Promise<boolean> => {
  const current = await getResources(userId);
  if (!current || current.shards < amount) return false;
  await updateResources(userId, { shards: current.shards - amount });
  return true;
};

export const updateMana = async (userId: string, mana: number): Promise<void> => {
  await updateDoc(doc(db, 'resources', userId), {
    mana,
    updatedAt: serverTimestamp(),
  });
};

/**
 * Subscribe to real-time resource updates (onSnapshot).
 * Returns the unsubscribe function.
 */
export const subscribeToResources = (
  userId: string,
  callback: (resource: Resource | null) => void
): (() => void) => {
  return onSnapshot(
    doc(db, 'resources', userId),
    (snap) => {
      if (snap.exists()) {
        callback(snap.data() as Resource);
      } else {
        callback(null);
      }
    },
    (err) => {
      // #region agent log
      agentLog({
        location: 'resourceService.ts:subscribeToResources',
        message: 'onSnapshot_err',
        data: { userId, code: (err as { code?: string })?.code, name: (err as { name?: string })?.name },
        hypothesisId: 'H6',
        runId: 'pre-fix',
      });
      // #endregion
      callback(null);
    }
  );
};
