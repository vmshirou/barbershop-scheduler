import { PieChart } from '@mui/x-charts/PieChart';
import type { ServicePopularity } from '../../../types/reports';

interface ServicePopularityChartProps {
  data: ServicePopularity[];
}

export function ServicePopularityChart({ data }: ServicePopularityChartProps) {
  return (
    <PieChart
      height={300}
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
    />
  );
}