import { useState, useEffect } from 'react';
import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface PageContentState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

/**
 * React hook to fetch dynamic page content from Firestore collection 'siteContent' with instant local fallback.
 */
export function usePageContent<T extends Record<string, any>>(pageKey: string, defaultContent: T): PageContentState<T> {
  const [data, setData] = useState<T>(defaultContent);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const docRef = doc(db, 'siteContent', pageKey);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remoteData = snap.data();
        if (remoteData && remoteData.contentData) {
          setData(prev => ({ ...prev, ...remoteData.contentData }));
        } else if (remoteData) {
          setData(prev => ({ ...prev, ...remoteData }));
        }
      }
      setError(null);
    } catch (err: any) {
      console.warn(`[SiteContent] Error fetching content for ${pageKey}, using defaults:`, err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, [pageKey]);

  return {
    data,
    loading,
    error,
    refresh: fetchContent
  };
}

/**
 * Save dynamic page content to Firestore 'siteContent' document
 */
export async function savePageContent<T extends Record<string, any>>(pageKey: string, contentData: T): Promise<boolean> {
  try {
    const docRef = doc(db, 'siteContent', pageKey);
    await setDoc(docRef, {
      contentData,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (err) {
    console.error(`[SiteContent] Failed to save content for ${pageKey}:`, err);
    throw err;
  }
}
