import { PieChart } from '@mui/x-charts/PieChart';
import type { ServicePopularity } from '../../../types/reports';

const CHART_COLORS = [
  '#C9A96E', // Gold
  '#6FCF97', // Success green
  '#E8B84D', // Warning amber
  '#D45458', // Error red light
  '#A0A0A0', // Gray
  '#8B7D6B', // Muted gold
  '#54A676', // Dark green
  '#B8903A', // Dark amber
  '#961F24', // Dark red
];

interface ServicePopularityChartProps {
  data: ServicePopularity[];
}

export function ServicePopularityChart({ data }: ServicePopularityChartProps) {
  return (
    <PieChart
      height={300}
      colors= {CHART_COLORS}
      series={[
        {
          data: data.map((d, i) => ({
            id: i,
            value: d.count,
            label: d.service_name,
          })),
          innerRadius: 60,
          paddingAngle: 2,
          cornerRadius: 4,
        },
      ]}
      slotProps={{
        legend: { direction: 'vertical', position: { vertical: 'middle', horizontal: 'end' } },
      }}
      skipAnimation={false}
    />
  );
}