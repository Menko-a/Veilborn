import { useAuthContext } from '../context/AuthContext';

/**
 * Convenience hook for accessing auth context.
 * Returns { firebaseUser, userProfile, loading, refreshProfile }
 */
const useAuth = () => useAuthContext();
export default useAuth;
