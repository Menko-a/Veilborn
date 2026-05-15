import {
  collection,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  doc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Unit } from '../types';
import { UNIT_DEFINITIONS, UnitName } from '../constants/unitTypes';

export const draftUnit = async (
  userId: string,
  runId: string,
  unitName: UnitName,
  portraitUrl: string = ''
): Promise<string> => {
  const def = UNIT_DEFINITIONS[unitName];
  const ref = await addDoc(collection(db, 'units'), {
    runId,
    userId,
    name: def.name,
    class: def.class,
    health: def.baseHealth,
    maxHealth: def.maxHealth,
    attackPower: def.baseAttackPower,
    status: 'alive',
    portraitUrl,
    recruitedAt: serverTimestamp(),
  });
  await updateDoc(ref, { unitId: ref.id });
  return ref.id;
};

export const updateUnitHealth = async (unitId: string, health: number): Promise<void> => {
  await updateDoc(doc(db, 'units', unitId), { health });
};

export const markUnitFallen = async (unitId: string): Promise<void> => {
  await updateDoc(doc(db, 'units', unitId), { status: 'fallen', health: 0 });
};

export const getRunUnits = async (runId: string): Promise<Unit[]> => {
  const q = query(collection(db, 'units'), where('runId', '==', runId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Unit);
};

export const batchUpdateUnits = async (
  units: Array<{ unitId: string; health: number; status: 'alive' | 'fallen' }>
): Promise<void> => {
  await Promise.all(
    units.map((u) =>
      updateDoc(doc(db, 'units', u.unitId), { health: u.health, status: u.status })
    )
  );
};
