import { BarChart } from '@mui/x-charts/BarChart';
import type { HourlyDistribution } from '../../../types/reports';

interface HourlyDistributionChartProps {
  data: HourlyDistribution[];
}

export function HourlyDistributionChart({ data }: HourlyDistributionChartProps) {
  return (
    <BarChart
      height={280}
      xAxis={[{ scaleType: 'band', data: data.map((d) => d.hour) }]}
      series={[
        {
          data: data.map((d) => d.count),
          label: 'Turnos',
          color: '#C9A96E',
        },
      ]}
      margin={{ top: 20, right: 20, bottom: 40, left: 40 }}
      skipAnimation={false}
    />
  );
}