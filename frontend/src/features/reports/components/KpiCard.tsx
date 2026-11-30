import { Card, CardContent, Stack, Typography } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  trend?: 'up' | 'down';
  iconColor?: string;
}

export function KpiCard({ label, value, hint, trend, iconColor = '#C9A96E' }: KpiCardProps) {
  return (
    <Card variant="outlined" sx={{ height: '100%', borderColor: '#333333' }}>
      <CardContent>
        <Typography variant="overline" sx={{ color: '#C9A96E', fontWeight: 600, letterSpacing: '0.1em' }}>
          {label}
        </Typography>
        <Typography
          variant="h4"
          sx={{ mt: 1, fontWeight: 700, color: '#F5F0E8', fontFamily: "'Inter', sans-serif" }}
        >
          {value}
        </Typography>
        {hint && (
          <Stack direction="row" spacing={0.5} sx={{ mt: 1.5, alignItems: 'center' }}>
            {trend === 'up' && <TrendingUpIcon fontSize="small" color="success" />}
            {trend === 'down' && <TrendingDownIcon fontSize="small" color="error" />}
            <Typography variant="caption" sx={{ color: '#A0A0A0' }}>
              {hint}
            </Typography>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}