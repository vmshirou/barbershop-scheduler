import { Card, CardContent, Stack, Typography } from '@mui/material';
import type { PropsWithChildren } from 'react';

interface ReportSectionProps {
  title: string;
  subtitle?: string;
}

export function ReportSection({ title, subtitle, children }: PropsWithChildren<ReportSectionProps>) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Stack spacing={0.5} sx={{ mb: 2 }}>
          <Typography variant="h6">{title}</Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Stack>
        {children}
      </CardContent>
    </Card>
  );
}