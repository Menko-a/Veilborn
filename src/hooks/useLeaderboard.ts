import { useEffect, useState } from 'react';
import { LeaderboardEntry } from '../types';
import { subscribeToLeaderboard } from '../services/leaderboardService';

/**
 * Real-time hook that subscribes to the top leaderboard via onSnapshot.
 */
const useLeaderboard = (topN: number = 50) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToLeaderboard(topN, (data) => {
      setEntries(data);
      setLoading(false);
    });
    return unsub;
  }, [topN]);

  return { entries, loading };
};

export default useLeaderboard;
