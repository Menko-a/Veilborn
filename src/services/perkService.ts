import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Perk } from '../types';
import { PerkDefinition } from '../constants/perkTypes';

export type PerkSource = 'fog_clearing' | 'floor_reward' | 'event';

export const addPerk = async (
  userId: string,
  runId: string,
  perk: PerkDefinition,
  source: PerkSource
): Promise<string> => {
  const ref = await addDoc(collection(db, 'perks'), {
    runId,
    userId,
    name: perk.name,
    effect: perk.effect,
    rarity: perk.rarity,
    source,
    acquiredAt: serverTimestamp(),
  });
  await updateDoc(ref, { perkId: ref.id });
  return ref.id;
};

export const getRunPerks = async (runId: string): Promise<Perk[]> => {
  const q = query(collection(db, 'perks'), where('runId', '==', runId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Perk);
};
