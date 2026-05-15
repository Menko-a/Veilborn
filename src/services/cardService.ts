import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Card } from '../types';
import { CardDefinition, STARTER_CARDS, ALL_CARDS } from '../constants/cardTypes';

export type CardSource = 'starter' | 'fog_clearing' | 'floor_reward';

export const addCard = async (
  userId: string,
  runId: string,
  cardDef: CardDefinition,
  source: CardSource
): Promise<string> => {
  const ref = await addDoc(collection(db, 'cards'), {
    runId,
    userId,
    name: cardDef.name,
    type: cardDef.type,
    manaCost: cardDef.manaCost,
    effect: cardDef.effect,
    targetType: cardDef.targetType,
    source,
    acquiredAt: serverTimestamp(),
  });
  await updateDoc(ref, { cardId: ref.id });
  return ref.id;
};

export const addStarterCards = async (userId: string, runId: string): Promise<string[]> => {
  return Promise.all(STARTER_CARDS.map((card) => addCard(userId, runId, card, 'starter')));
};

export const getRunCards = async (runId: string): Promise<Card[]> => {
  const q = query(collection(db, 'cards'), where('runId', '==', runId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Card);
};

export const upgradeCard = async (cardId: string, newManaCost: number): Promise<void> => {
  await updateDoc(doc(db, 'cards', cardId), { manaCost: newManaCost });
};

export const getRandomUnownedCard = (ownedCardNames: string[]): CardDefinition | null => {
  const unowned = ALL_CARDS.filter((c) => !ownedCardNames.includes(c.name));
  if (unowned.length === 0) return ALL_CARDS[Math.floor(Math.random() * ALL_CARDS.length)];
  return unowned[Math.floor(Math.random() * unowned.length)];
};
