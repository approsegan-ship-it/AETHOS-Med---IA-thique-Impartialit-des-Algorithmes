import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';

export type PlanTier = 'free' | 'pro' | 'enterprise';
export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  organization: string;
  role: UserRole;
  plan: PlanTier;
  aiQuotaUsed: number;
  aiQuotaLimit: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface AuditLogInput {
  auditType: 'fairness' | 'gemini' | 'custom-csv';
  modelName: string;
  summaryScore: number;
  status: string;
  threshold: number;
  summaryText: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isBootstrappedAdmin: boolean;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updateOrganization: (org: string) => Promise<void>;
  consumeAiQuota: () => Promise<boolean>;
  saveAuditLog: (entry: AuditLogInput) => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const BOOTSTRAPPED_ADMIN_EMAIL = 'approsegan@gmail.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthError(null);

      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const userPath = `users/${firebaseUser.uid}`;
      const userRef = doc(db, 'users', firebaseUser.uid);

      try {
        const snap = await getDoc(userRef);
        const isRootAdmin =
          firebaseUser.emailVerified && firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL;

        if (!snap.exists()) {
          const safeName = (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Praticien')
            .trim()
            .slice(0, 120);
          const safeEmail = (firebaseUser.email || 'user@aethos-med.org').trim().slice(0, 254);

          const initialProfile = {
            uid: firebaseUser.uid,
            email: safeEmail,
            displayName: safeName,
            organization: isRootAdmin ? 'Direction AETHOS-Med' : 'Établissement non renseigné',
            role: isRootAdmin ? 'admin' : 'user',
            plan: isRootAdmin ? 'enterprise' : 'free',
            aiQuotaUsed: 0,
            aiQuotaLimit: isRootAdmin ? 9999 : 3,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };

          await setDoc(userRef, initialProfile);

          if (isRootAdmin) {
            try {
              await setDoc(doc(db, 'admins', firebaseUser.uid), {
                uid: firebaseUser.uid,
                email: safeEmail,
                grantedBy: firebaseUser.uid,
                createdAt: serverTimestamp()
              });
            } catch (adminErr) {
              console.warn('Admin doc bootstrap warning:', adminErr);
            }
          }
        } else if (isRootAdmin) {
          // Ensure admin record exists for bootstrapped admin
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          if (!adminSnap.exists()) {
            await setDoc(doc(db, 'admins', firebaseUser.uid), {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              grantedBy: firebaseUser.uid,
              createdAt: serverTimestamp()
            });
          }
        }

        unsubProfile = onSnapshot(
          userRef,
          (docSnap) => {
            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfile);
            }
            setLoading(false);
          },
          (error) => {
            setLoading(false);
            handleFirestoreError(error, OperationType.GET, userPath);
          }
        );
      } catch (err: any) {
        setLoading(false);
        setAuthError(err?.message || 'Erreur lors du chargement du profil utilisateur.');
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setAuthError(err?.message || 'Connexion Google annulée ou bloquée par le navigateur.');
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const updateOrganization = async (org: string) => {
    if (!user || !profile) return;
    const cleanOrg = org.trim().slice(0, 160);
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        organization: cleanOrg,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const consumeAiQuota = async (): Promise<boolean> => {
    if (!user || !profile) return false;
    if (profile.aiQuotaUsed >= profile.aiQuotaLimit) {
      return false;
    }
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        aiQuotaUsed: profile.aiQuotaUsed + 1,
        updatedAt: serverTimestamp()
      });
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const saveAuditLog = async (entry: AuditLogInput) => {
    if (!user) return;
    const path = 'auditLogs';
    try {
      await addDoc(collection(db, path), {
        ownerId: user.uid,
        ownerEmail: (user.email || 'user@aethos-med.org').slice(0, 254),
        auditType: entry.auditType,
        modelName: entry.modelName.trim().slice(0, 200) || 'Modèle Clinique',
        summaryScore: Math.max(0, Math.min(100, Number(entry.summaryScore) || 0)),
        status: entry.status.trim().slice(0, 60) || 'AUDITE',
        threshold: Math.max(0, Math.min(1, Number(entry.threshold) || 0.5)),
        summaryText: entry.summaryText.trim().slice(0, 2000) || 'Audit enregistré.',
        createdAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const getIdToken = async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  };

  const isBootstrappedAdmin = Boolean(
    user?.emailVerified && user?.email === BOOTSTRAPPED_ADMIN_EMAIL
  );
  const isAdmin = Boolean(isBootstrappedAdmin || profile?.role === 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        isBootstrappedAdmin,
        loading,
        authError,
        signInWithGoogle,
        signOutUser,
        updateOrganization,
        consumeAiQuota,
        saveAuditLog,
        getIdToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
