import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  deleteUser,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { agentLog } from '../debug/agentLog';
import { User } from '../types';
import { getCommanderTitle } from '../constants/unitTypes';

export const registerUser = async (
  email: string,
  password: string,
  username: string,
  avatarUrl: string = ''
): Promise<FirebaseUser> => {
  // #region agent log
  agentLog({ location: 'authService.ts:registerUser', message: 'registerUser_start', data: {}, hypothesisId: 'H1', runId: 'pre-fix' });
  // #endregion
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const { uid } = credential.user;
  // #region agent log
  agentLog({ location: 'authService.ts:registerUser', message: 'after_createUser', data: { uid }, hypothesisId: 'H1', runId: 'pre-fix' });
  // #endregion

  const userData: User = {
    uid,
    username,
    email,
    avatarUrl,
    totalDescents: 0,
    bestFloor: 0,
    totalShardsEarned: 0,
    unlockedPerks: [],
    commanderTitle: getCommanderTitle(0),
    createdAt: serverTimestamp() as any,
  };

  try {
    await setDoc(doc(db, 'users', uid), userData);
    // #region agent log
    agentLog({ location: 'authService.ts:registerUser', message: 'setDoc_users_ok', data: { uid }, hypothesisId: 'H1', runId: 'pre-fix' });
    // #endregion
  } catch (e: any) {
    // #region agent log
    agentLog({
      location: 'authService.ts:registerUser',
      message: 'setDoc_users_err',
      data: { uid, code: e?.code, name: e?.name },
      hypothesisId: 'H1',
      runId: 'pre-fix',
    });
    // #endregion
    try {
      await deleteUser(credential.user);
    } catch {
      // Auth user may remain if cleanup fails (e.g. network); client will surface original error
    }
    throw e;
  }
  return credential.user;
};

export const loginUser = async (email: string, password: string): Promise<FirebaseUser> => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
};

export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};

export const getUserProfile = async (uid: string): Promise<User | null> => {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    // #region agent log
    agentLog({
      location: 'authService.ts:getUserProfile',
      message: 'getDoc_users_ok',
      data: { uid, exists: snap.exists() },
      hypothesisId: 'H2',
      runId: 'pre-fix',
    });
    // #endregion
    if (!snap.exists()) return null;
    return snap.data() as User;
  } catch (e: any) {
    // #region agent log
    agentLog({
      location: 'authService.ts:getUserProfile',
      message: 'getDoc_users_err',
      data: { uid, code: e?.code, name: e?.name },
      hypothesisId: 'H2',
      runId: 'pre-fix',
    });
    // #endregion
    throw e;
  }
};

export const updateUserProfile = async (
  uid: string,
  updates: Partial<User>
): Promise<void> => {
  await setDoc(doc(db, 'users', uid), updates, { merge: true });
};

export const subscribeToAuthState = (
  callback: (user: FirebaseUser | null) => void
) => onAuthStateChanged(auth, callback);
