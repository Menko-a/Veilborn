import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Run, Unit, Card } from '../types';

interface RunContextValue {
  activeRun: Run | null;
  setActiveRun: (run: Run | null) => void;
  draftedUnits: Unit[];
  setDraftedUnits: (units: Unit[]) => void;
  hand: Card[];
  setHand: (cards: Card[]) => void;
  currentFloor: number;
  setCurrentFloor: (floor: number) => void;
  shards: number;
  setShards: (shards: number) => void;
  hollowSlain: number;
  setHollowSlain: (n: number) => void;
  clearRun: () => void;
}

const RunContext = createContext<RunContextValue>({
  activeRun: null,
  setActiveRun: () => {},
  draftedUnits: [],
  setDraftedUnits: () => {},
  hand: [],
  setHand: () => {},
  currentFloor: 1,
  setCurrentFloor: () => {},
  shards: 0,
  setShards: () => {},
  hollowSlain: 0,
  setHollowSlain: () => {},
  clearRun: () => {},
});

export const RunProvider = ({ children }: { children: ReactNode }) => {
  const [activeRun, setActiveRun] = useState<Run | null>(null);
  const [draftedUnits, setDraftedUnits] = useState<Unit[]>([]);
  const [hand, setHand] = useState<Card[]>([]);
  const [currentFloor, setCurrentFloor] = useState(1);
  const [shards, setShards] = useState(0);
  const [hollowSlain, setHollowSlain] = useState(0);

  const clearRun = () => {
    setActiveRun(null);
    setDraftedUnits([]);
    setHand([]);
    setCurrentFloor(1);
    setShards(0);
    setHollowSlain(0);
  };

  return (
    <RunContext.Provider
      value={{
        activeRun,
        setActiveRun,
        draftedUnits,
        setDraftedUnits,
        hand,
        setHand,
        currentFloor,
        setCurrentFloor,
        shards,
        setShards,
        hollowSlain,
        setHollowSlain,
        clearRun,
      }}
    >
      {children}
    </RunContext.Provider>
  );
};

export const useRunContext = () => useContext(RunContext);
export default RunContext;
