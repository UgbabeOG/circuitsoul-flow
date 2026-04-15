import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError } from './firebase';
import { User as AppUser, Organization } from '../types';

interface AuthContextType {
  user: User | null;
  appUser: AppUser | null;
  organization: Organization | null;
  loading: boolean;
  isAuthReady: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  appUser: null,
  organization: null,
  loading: true,
  isAuthReady: false,
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
      if (!user) {
        setAppUser(null);
        setOrganization(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribeUser = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const userData = docSnap.data() as AppUser;
        setAppUser(userData);

        // Fetch organization once we have orgId
        if (userData.orgId) {
          const orgDocRef = doc(db, 'organizations', userData.orgId);
          onSnapshot(orgDocRef, (orgSnap) => {
            if (orgSnap.exists()) {
              setOrganization(orgSnap.data() as Organization);
            }
            setLoading(false);
          }, (error) => {
            handleFirestoreError(error, OperationType.GET, `organizations/${userData.orgId}`);
          });
        } else {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    return () => unsubscribeUser();
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, appUser, organization, loading, isAuthReady }}>
      {children}
    </AuthContext.Provider>
  );
}
