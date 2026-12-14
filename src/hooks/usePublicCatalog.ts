import { useCallback, useEffect, useState } from 'react';
import { fetchPublicCatalog, getFallbackPublicCatalog } from '../lib/api';
import { PublicCatalogData } from '../types/database';

interface UsePublicCatalogState {
  data: PublicCatalogData;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePublicCatalog(): UsePublicCatalogState {
  const [data, setData] = useState<PublicCatalogData>(() =>
    getFallbackPublicCatalog()
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const catalog = await fetchPublicCatalog();
      setData(catalog);
    } catch {
      // Keep the official MN WASHOUSE default catalog visible even if network fails
      setData(getFallbackPublicCatalog());
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}
