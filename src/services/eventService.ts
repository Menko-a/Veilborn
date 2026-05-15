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
import { GameEvent } from '../types';

export const createEvent = async (
  eventData: Omit<GameEvent, 'eventId'>
): Promise<string> => {
  const ref = await addDoc(collection(db, 'events'), {
    ...eventData,
    status: 'pending',
    choiceMade: '',
    immediateOutcome: '',
    hiddenOutcome: '',
    resolvedAt: null,
  });
  await updateDoc(ref, { eventId: ref.id });
  return ref.id;
};

export const resolveEvent = async (
  eventId: string,
  choiceMade: 'A' | 'B' | 'C',
  immediateOutcome: string,
  hiddenOutcome: string
): Promise<void> => {
  await updateDoc(doc(db, 'events', eventId), {
    choiceMade,
    immediateOutcome,
    hiddenOutcome,
    status: 'resolved',
    resolvedAt: serverTimestamp(),
  });
};

export const getRunEvents = async (runId: string): Promise<GameEvent[]> => {
  const q = query(
    collection(db, 'events'),
    where('runId', '==', runId),
    orderBy('floorNumber', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as GameEvent);
};
