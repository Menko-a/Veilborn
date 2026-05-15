import {
  collection,
  addDoc,
  updateDoc,
  getDocs,
  query,
  orderBy,
  limit,
  where,
  onSnapshot,
  serverTimestamp,
  doc,
} from 'firebase/firestore';
import { agentLog } from '../debug/agentLog';
import { db } from '../firebase';
import { LeaderboardEntry } from '../types';

export const submitScore = async (
  userId: string,
  username: string,
  avatarUrl: string,
  bestFloor: number,
  totalHollowSlain: number,
  score: number,
  runId: string
): Promise<void> => {
  // Check if user already has an entry with a higher score
  const q = query(
    collection(db, 'leaderboards'),
    where('userId', '==', userId),
    orderBy('score', 'desc'),
    limit(1)
  );
  const snap = await getDocs(q);

  if (!snap.empty) {
    const existing = snap.docs[0].data() as LeaderboardEntry;
    if (existing.score >= score) return; // Don't overwrite better score
    // Update existing entry
    await updateDoc(doc(db, 'leaderboards', snap.docs[0].id), {
      bestFloor,
      totalHollowSlain,
      score,
      runId,
      recordedAt: serverTimestamp(),
    });
  } else {
    const ref = await addDoc(collection(db, 'leaderboards'), {
      userId,
      username,
      avatarUrl,
      bestFloor,
      totalHollowSlain,
      score,
      runId,
      recordedAt: serverTimestamp(),
    });
    await updateDoc(ref, { entryId: ref.id });
  }
};

export const getTopLeaderboard = async (topN: number = 50): Promise<LeaderboardEntry[]> => {
  const q = query(
    collection(db, 'leaderboards'),
    orderBy('score', 'desc'),
    limit(topN)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...d.data(), entryId: d.id }) as LeaderboardEntry);
};

/**
 * Real-time leaderboard subscription (onSnapshot).
 * Returns the unsubscribe function.
 */
export const subscribeToLeaderboard = (
  topN: number = 50,
  callback: (entries: LeaderboardEntry[]) => void
): (() => void) => {
  const q = query(
    collection(db, 'leaderboards'),
    orderBy('score', 'desc'),
    limit(topN)
  );
  return onSnapshot(
    q,
    (snap) => {
      const entries = snap.docs.map(
        (d) => ({ ...d.data(), entryId: d.id }) as LeaderboardEntry
      );
      callback(entries);
    },
    (err) => {
      // #region agent log
      agentLog({
        location: 'leaderboardService.ts:subscribeToLeaderboard',
        message: 'onSnapshot_err',
        data: { code: (err as { code?: string })?.code, name: (err as { name?: string })?.name },
        hypothesisId: 'H6',
        runId: 'pre-fix',
      });
      // #endregion
      callback([]);
    }
  );
};
