import { useCallback, useEffect, useState } from 'react';
import { fetchPublicCatalog } from '../lib/api';
import { PublicCatalogData } from '../types/database';

interface UsePublicCatalogState {
  data: PublicCatalogData;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const EMPTY_CATALOG: PublicCatalogData = {
  vehiclePrices: [],
  additionalServices: [],
  specialPackages: [],
  settings: null,
};

export function usePublicCatalog(): UsePublicCatalogState {
  const [data, setData] = useState<PublicCatalogData>(EMPTY_CATALOG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const catalog = await fetchPublicCatalog();
      setData(catalog);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load MN WASHOUSE prices right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}
