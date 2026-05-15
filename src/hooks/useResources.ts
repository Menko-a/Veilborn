import { useEffect, useState } from 'react';
import { Resource } from '../types';
import { subscribeToResources } from '../services/resourceService';

/**
 * Real-time hook that subscribes to the resources document via onSnapshot.
 * Resources update live during combat (mana, shards, potions).
 */
const useResources = (userId: string | null) => {
  const [resources, setResources] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToResources(userId, (res) => {
      setResources(res);
      setLoading(false);
    });
    return unsub;
  }, [userId]);

  return { resources, loading };
};

export default useResources;
