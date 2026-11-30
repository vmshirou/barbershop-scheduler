import { LineChart } from '@mui/x-charts/LineChart';
import type { RevenuePoint } from '../../../types/reports';

interface RevenueChartProps {
  data: RevenuePoint[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  return (
    <LineChart
      height={320}
      xAxis={[{ scaleType: 'point', data: data.map((d) => d.label) }]}
      series={[
        {
          data: data.map((d) => d.revenue),
          label: 'Ingresos',
          area: true,
          color: '#C9A96E',
        },
      ]}
      margin={{ top: 20, right: 20, bottom: 40, left: 60 }}
      grid={{ vertical: false, horizontal: true }}
      skipAnimation={false}
    />
  );
}