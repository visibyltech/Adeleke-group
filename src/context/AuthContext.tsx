import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BOOTSTRAP_ADMIN_EMAIL, OrgId, StaffMember, UserProfile, UserRole } from '../types/domain';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  staffRecord: StaffMember | null;
  effectiveRole: 'guest' | UserRole;
  needsOnboarding: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  completeRegistration: (data: {
    displayName: string;
    phone: string;
    organizationName: string;
    primaryOrg: OrgId;
  }) => Promise<void>;
  updateOwnProfile: (data: {
    displayName: string;
    phone: string;
    organizationName: string;
    primaryOrg: OrgId;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [staffRecord, setStaffRecord] = useState<StaffMember | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserRecords = async (user: User) => {
    const userPath = `users/${user.uid}`;
    let profileData: UserProfile | null = null;
    try {
      const snap = await getDoc(doc(db, 'users', user.uid));
      if (snap.exists()) {
        profileData = snap.data() as UserProfile;
        setUserProfile(profileData);
        setNeedsOnboarding(false);
      } else {
        setUserProfile(null);
        setNeedsOnboarding(true);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    try {
      const staffSnap = await getDoc(doc(db, 'staff_members', user.uid));
      if (staffSnap.exists()) {
        const sData = staffSnap.data() as Omit<StaffMember, 'id'>;
        setStaffRecord({ id: staffSnap.id, ...sData });
      } else {
        setStaffRecord(null);
      }
    } catch {
      // Non-staff users simply have no staff_members doc
      setStaffRecord(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      if (user) {
        try {
          await loadUserRecords(user);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Unable to load account profile.');
        }
      } else {
        setUserProfile(null);
        setStaffRecord(null);
        setNeedsOnboarding(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in was cancelled or failed.';
      setAuthError(message);
      throw err;
    }
  };

  const completeRegistration = async (data: {
    displayName: string;
    phone: string;
    organizationName: string;
    primaryOrg: OrgId;
  }) => {
    if (!firebaseUser || !firebaseUser.email) {
      throw new Error('You must be signed in with a verified email to complete registration.');
    }
    const isBootstrapAdmin = firebaseUser.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
    const role: UserRole = isBootstrapAdmin ? 'admin' : 'client';
    const path = `users/${firebaseUser.uid}`;
    const payload = {
      uid: firebaseUser.uid,
      displayName: data.displayName.trim().slice(0, 120),
      email: firebaseUser.email.toLowerCase().slice(0, 180),
      phone: data.phone.trim().slice(0, 40),
      organizationName: data.organizationName.trim().slice(0, 160),
      primaryOrg: data.primaryOrg,
      role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'users', firebaseUser.uid), payload);
      await loadUserRecords(firebaseUser);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const updateOwnProfile = async (data: {
    displayName: string;
    phone: string;
    organizationName: string;
    primaryOrg: OrgId;
  }) => {
    if (!firebaseUser) throw new Error('Not signed in.');
    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        displayName: data.displayName.trim().slice(0, 120),
        phone: data.phone.trim().slice(0, 40),
        organizationName: data.organizationName.trim().slice(0, 160),
        primaryOrg: data.primaryOrg,
        updatedAt: serverTimestamp(),
      });
      await loadUserRecords(firebaseUser);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const refreshProfile = async () => {
    if (firebaseUser) {
      await loadUserRecords(firebaseUser);
    }
  };

  let effectiveRole: 'guest' | UserRole = 'guest';
  if (firebaseUser) {
    if (
      firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL ||
      userProfile?.role === 'admin'
    ) {
      effectiveRole = 'admin';
    } else if (staffRecord?.status === 'active' || userProfile?.role === 'staff') {
      effectiveRole = 'staff';
    } else {
      effectiveRole = 'client';
    }
  }

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        userProfile,
        staffRecord,
        effectiveRole,
        needsOnboarding,
        authError,
        signInWithGoogle,
        completeRegistration,
        updateOwnProfile,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
