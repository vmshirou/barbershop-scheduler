import { Card, CardContent, Stack, Typography, Divider } from '@mui/material';
import type { PropsWithChildren } from 'react';

interface ReportSectionProps {
  title: string;
  subtitle?: string;
}

export function ReportSection({ title, subtitle, children }: PropsWithChildren<ReportSectionProps>) {
  return (
    <Card variant="outlined" sx={{ height: '100%', borderColor: '#333333' }}>
      <CardContent>
        <Stack spacing={0.5} sx={{ mb: 2, flexWrap: 'wrap' }}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontWeight: 400,
              letterSpacing: '0.02em',
              color: '#F5F0E8',
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: '#A0A0A0' }}>
              {subtitle}
            </Typography>
          )}
        </Stack>
        <Divider sx={{ mb: 2, borderColor: '#333333' }} />
        {children}
      </CardContent>
    </Card>
  );
}