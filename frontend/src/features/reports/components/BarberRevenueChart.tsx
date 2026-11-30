import { BarChart } from '@mui/x-charts/BarChart';
import type { BarberRevenue } from '../../../types/reports';

interface BarberRevenueChartProps {
  data: BarberRevenue[];
}

export function BarberRevenueChart({ data }: BarberRevenueChartProps) {
  return (
    <BarChart
      height={300}
      layout="horizontal"
      yAxis={[{ scaleType: 'band', data: data.map((d) => d.barber_name) }]}
      xAxis={[{ label: 'Ingresos ($)' }]}
      series={[
        {
          data: data.map((d) => d.revenue),
          label: 'Ingresos',
          color: '#C9A96E',
        },
      ]}
      margin={{ top: 20, right: 20, bottom: 40, left: 100 }}
      skipAnimation={false}
    />
  );
}