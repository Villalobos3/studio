'use client';
import { useState, useEffect } from 'react';
import {
  collection,
  query,
  onSnapshot,
  Query,
  DocumentData,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

interface UseCollectionOptions<T> {
  transform?: (data: DocumentData[]) => T[];
}

export function useCollection<T>(
  path: string,
  options?: UseCollectionOptions<T>
) {
  const firestore = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!firestore) return;

    const collectionQuery: Query = query(collection(firestore, path));
    const unsubscribe = onSnapshot(
      collectionQuery,
      (snapshot) => {
        let result: any[] = [];
        snapshot.forEach((doc) => {
          result.push({ id: doc.id, ...doc.data() });
        });
        if (options?.transform) {
          result = options.transform(result);
        }
        setData(result);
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
