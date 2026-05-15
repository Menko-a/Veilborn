import {
  collection,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  doc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Floor } from '../types';

export const createFloor = async (
  runId: string,
  userId: string,
  floorNumber: number,
  enemiesSpawned: number
): Promise<string> => {
  const ref = await addDoc(collection(db, 'floors'), {
    runId,
    userId,
    floorNumber,
    enemiesSpawned,
    enemiesSlain: 0,
    veilTimerExpired: false,
    outcome: 'failed',
    shardsRewarded: 0,
    completedAt: null,
  });
  await updateDoc(ref, { floorId: ref.id });
  return ref.id;
};

export const completeFloor = async (
  floorId: string,
  enemiesSlain: number,
  veilTimerExpired: boolean,
  outcome: 'cleared' | 'failed',
  shardsRewarded: number
): Promise<void> => {
  await updateDoc(doc(db, 'floors', floorId), {
    enemiesSlain,
    veilTimerExpired,
    outcome,
    shardsRewarded,
    completedAt: serverTimestamp(),
  });
};

export const getRunFloors = async (runId: string): Promise<Floor[]> => {
  const q = query(
    collection(db, 'floors'),
    where('runId', '==', runId),
    orderBy('floorNumber', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Floor);
};
