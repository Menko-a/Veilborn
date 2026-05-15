import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Run } from '../types';

export const createRun = async (userId: string): Promise<string> => {
  const ref = await addDoc(collection(db, 'runs'), {
    userId,
    status: 'active',
    currentFloor: 1,
    totalFloorsCleared: 0,
    shardsEarned: 0,
    hollowSlain: 0,
    startedAt: serverTimestamp(),
    endedAt: null,
  });
  // Store runId in document
  await updateDoc(ref, { runId: ref.id });
  return ref.id;
};

export const getActiveRun = async (userId: string): Promise<Run | null> => {
  const q = query(
    collection(db, 'runs'),
    where('userId', '==', userId),
    where('status', '==', 'active'),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { ...snap.docs[0].data(), runId: snap.docs[0].id } as Run;
};

export const getRun = async (runId: string): Promise<Run | null> => {
  const snap = await getDoc(doc(db, 'runs', runId));
  if (!snap.exists()) return null;
  return snap.data() as Run;
};

export const updateRun = async (runId: string, updates: Partial<Run>): Promise<void> => {
  await updateDoc(doc(db, 'runs', runId), updates as any);
};

export const advanceFloor = async (
  runId: string,
  currentFloor: number,
  shardsEarned: number,
  hollowSlain: number
): Promise<void> => {
  await updateDoc(doc(db, 'runs', runId), {
    currentFloor: currentFloor + 1,
    totalFloorsCleared: currentFloor,
    shardsEarned,
    hollowSlain,
  });
};

export const endRun = async (
  runId: string,
  status: 'escaped' | 'failed',
  finalStats: { totalFloorsCleared: number; shardsEarned: number; hollowSlain: number }
): Promise<void> => {
  await updateDoc(doc(db, 'runs', runId), {
    status,
    ...finalStats,
    endedAt: serverTimestamp(),
  });
};

export const getUserRuns = async (userId: string): Promise<Run[]> => {
  const q = query(
    collection(db, 'runs'),
    where('userId', '==', userId),
    orderBy('startedAt', 'desc'),
    limit(20)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Run);
};
