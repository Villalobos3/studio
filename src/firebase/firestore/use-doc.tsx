'use client';
import { useState, useEffect } from 'react';
import { doc, onSnapshot, DocumentData } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

interface UseDocOptions<T> {
  transform?: (data: DocumentData | undefined) => T;
}

export function useDoc<T>(path: string, options?: UseDocOptions<T>) {
  const firestore = useFirestore();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!firestore) return;

    const docRef = doc(firestore, path);
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        let resultData = snapshot.data();
        if (options?.transform) {
          const transformedData = options.transform(resultData);
          setData(transformedData);
        } else {
          setData(resultData as T);
        }
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, path, options]);

  return { data, loading, error };
}
