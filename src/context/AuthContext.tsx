import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { User } from '../types';
import { agentLog } from '../debug/agentLog';
import { subscribeToAuthState, getUserProfile } from '../services/authService';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  userProfile: User | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  firebaseUser: null,
  userProfile: null,
  loading: true,
  refreshProfile: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (!firebaseUser) return;
    try {
      const profile = await getUserProfile(firebaseUser.uid);
      setUserProfile(profile);
    } catch (e: any) {
      // #region agent log
      agentLog({
        location: 'AuthContext.tsx:refreshProfile',
        message: 'refreshProfile_err',
        data: { code: e?.code, name: e?.name },
        hypothesisId: 'H3',
        runId: 'pre-fix',
      });
      // #endregion
      setUserProfile(null);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const profile = await getUserProfile(fbUser.uid);
          setUserProfile(profile);
        } catch (e: any) {
          // #region agent log
          agentLog({
            location: 'AuthContext.tsx:onAuthStateChanged',
            message: 'getUserProfile_in_listener_err',
            data: { code: e?.code, name: e?.name },
            hypothesisId: 'H4',
            runId: 'pre-fix',
          });
          // #endregion
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ firebaseUser, userProfile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
export default AuthContext;
