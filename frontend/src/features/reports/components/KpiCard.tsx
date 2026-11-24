import { Card, CardContent, Stack, Typography } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  trend?: 'up' | 'down';
}

export function KpiCard({ label, value, hint, trend }: KpiCardProps) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h4" sx={{ mt: 1, fontWeight: 700 }}>
          {value}
        </Typography>
        {hint && (
          <Stack direction="row" spacing={0.5} sx={{ mt: 1 , alignItems: "center"}}>
            {trend === 'up' && <TrendingUpIcon fontSize="small" color="success" />}
            {trend === 'down' && <TrendingDownIcon fontSize="small" color="error" />}
            <Typography variant="caption" color="text.secondary">
              {hint}
            </Typography>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}