import {
  collection,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  doc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Transaction } from '../types';

export type TransactionType =
  | 'unit_draft'
  | 'perk_select'
  | 'shard_earn'
  | 'shard_spend'
  | 'heal'
  | 'item_buy'
  | 'card_upgrade';

export const logTransaction = async (
  userId: string,
  runId: string,
  type: TransactionType,
  amount: number,
  referenceId: string,
  description: string
): Promise<string> => {
  const ref = await addDoc(collection(db, 'transactions'), {
    userId,
    runId,
    type,
    amount,
    referenceId,
    status: 'pending',
    description,
    createdAt: serverTimestamp(),
  });
  await updateDoc(ref, { transactionId: ref.id });
  return ref.id;
};

export const completeTransaction = async (transactionId: string): Promise<void> => {
  await updateDoc(doc(db, 'transactions', transactionId), { status: 'completed' });
};

export const cancelTransaction = async (transactionId: string): Promise<void> => {
  await updateDoc(doc(db, 'transactions', transactionId), { status: 'cancelled' });
};

export const logAndComplete = async (
  userId: string,
  runId: string,
  type: TransactionType,
  amount: number,
  referenceId: string,
  description: string
): Promise<string> => {
  const txId = await logTransaction(userId, runId, type, amount, referenceId, description);
  await completeTransaction(txId);
  return txId;
};

export const getRunTransactions = async (
  runId: string,
  maxCount: number = 50
): Promise<Transaction[]> => {
  const q = query(
    collection(db, 'transactions'),
    where('runId', '==', runId),
    orderBy('createdAt', 'desc'),
    limit(maxCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Transaction);
};

export const getUserTransactions = async (
  userId: string,
  maxCount: number = 50
): Promise<Transaction[]> => {
  const q = query(
    collection(db, 'transactions'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(maxCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Transaction);
};
