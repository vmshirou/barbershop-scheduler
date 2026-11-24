import { apiRequest } from '../../api/client';
import type { ReportPeriod, ReportsBundle } from '../../types/reports';

export interface ReportsParams {
  period: ReportPeriod;
  barberId?: string;
}

export function getReports(params: ReportsParams): Promise<ReportsBundle> {
  const search = new URLSearchParams({ period: params.period });
  if (params.barberId) search.set('barber_id', params.barberId);

  return apiRequest<ReportsBundle>(`/reports?${search.toString()}`);
}