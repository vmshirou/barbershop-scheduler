import { useCallback, useEffect, useState } from 'react';
import { getReports, type ReportsParams } from '../api';
import type { ReportsBundle } from '../../../types/reports';

interface ReportsState {
  data: ReportsBundle | null;
  loading: boolean;
  error: string | null;
}

export function useReports(params: ReportsParams) {
  const [state, setState] = useState<ReportsState>({
    data: null,
    loading: true,
    error: null,
  });

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await getReports(params);
      setState({ data, loading: false, error: null });
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : 'Error al cargar reportes',
      });
    }
  }, [params.period, params.barberId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, reload: load };
}