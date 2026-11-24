export type ReportPeriod = 'week' | 'month' | 'year';

export interface KpiSummary {
  revenue: number;
  appointments: number;
  averageTicket: number;
  noShowRate: number; // 0..1
}

export interface RevenuePoint {
  label: string; // "Lun", "Sem 1", "Ene"
  revenue: number;
}

export interface BarberRevenue {
  barber_id: string;
  barber_name: string;
  revenue: number;
  appointments: number;
}

export interface ServicePopularity {
  service_id: string;
  service_name: string;
  count: number;
  revenue: number;
}

export interface TopClient {
  client_id: string;
  client_name: string;
  visits: number;
  revenue: number;
}

export interface HourlyDistribution {
  hour: string; // "09:00"
  count: number;
}

export interface ReportsBundle {
  summary: KpiSummary;
  revenueOverTime: RevenuePoint[];
  barbers: BarberRevenue[];
  services: ServicePopularity[];
  topClients: TopClient[];
  hourlyDistribution: HourlyDistribution[];
}