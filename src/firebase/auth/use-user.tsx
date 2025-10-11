'use client';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, setDoc, getFirestore } from 'firebase/firestore';
import { useFirebaseApp, useFirebaseAuth } from '@/firebase/provider';

export const useUser = () => {
  const app = useFirebaseApp();
  const auth = useFirebaseAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!app || !auth) {
      // If firebase app or auth is not yet available, we are in a loading state.
      setLoading(true);
      return;
    }
    
    const unsubscribe = onAuthStateChanged(auth, async (userAuth) => {
      if (userAuth) {
        setUser(userAuth);
        const db = getFirestore(app);
        const userRef = doc(db, 'users', userAuth.uid);
        try {
          // Save user data to Firestore, merge to avoid overwriting
          await setDoc(
            userRef,
            {
              displayName: userAuth.displayName,
              email: userAuth.email,
              photoURL: userAuth.photoURL,
            },
            { merge: true }
          );
        } catch (error) {
          console.error("Error saving user to Firestore:", error);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [app, auth]);

  return { user, loading };
};