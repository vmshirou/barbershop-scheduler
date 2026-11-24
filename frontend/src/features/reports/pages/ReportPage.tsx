import { useMemo, useState } from 'react';
import {
  Alert, Box, CircularProgress, FormControl, InputLabel,
  MenuItem, Select, Stack, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import { useApiResource } from '../../../hooks/useApiResource';
import { useAuth } from '../../auth/hooks/useAuth';
import { listUsers } from '../../users/api';
import { useReports } from '../hooks/useReports';
import { KpiCard } from '../components/KpiCard';
import { ReportSection } from '../components/ReportSection';
import { RevenueChart } from '../components/RevenueChart';
import { BarberRevenueChart } from '../components/BarberRevenueChart';
import { ServicePopularityChart } from '../components/ServicePopularityChart';
import { HourlyDistributionChart } from '../components/HourlyDistributionChart';
import { TopClientsTable } from '../components/TopClientsTable';
import type { ReportPeriod } from '../../../types/reports';

const PERIOD_LABELS: Record<ReportPeriod, string> = {
  week: 'Semana',
  month: 'Mes',
  year: 'Año',
};

export function ReportsPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [barberId, setBarberId] = useState('');

  const { data: users } = useApiResource(listUsers);
  const { data, loading, error } = useReports({ period, barberId: barberId || undefined });

  const barbers = useMemo(
    () => (users ?? []).filter((u) => u.rol === 'BARBER'),
    [users],
  );

  if (user?.rol !== 'ADMIN') {
    return <Alert severity="warning">Solo el administrador puede ver reportes.</Alert>;
  }

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
            justifyContent: "space-between",
            alignItems: { xs: 'flex-start', sm: 'center' }
        }}
        spacing={2}
      >
        <Typography variant="h4">Reportes</Typography>

        <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap"}}>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={period}
            onChange={(_, next) => next && setPeriod(next)}
          >
            {(Object.keys(PERIOD_LABELS) as ReportPeriod[]).map((p) => (
              <ToggleButton key={p} value={p}>{PERIOD_LABELS[p]}</ToggleButton>
            ))}
          </ToggleButtonGroup>

          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel id="report-barber">Peluquero</InputLabel>
            <Select
              labelId="report-barber"
              label="Peluquero"
              value={barberId}
              onChange={(e) => setBarberId(e.target.value)}
            >
              <MenuItem value="">Todos</MenuItem>
              {barbers.map((b) => (
                <MenuItem key={b.id} value={b.id}>{b.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Stack>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}

      {data && (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              gap: 2,
            }}
          >
            <KpiCard
              label="Ingresos"
              value={`$${data.summary.revenue.toLocaleString('es-AR')}`}
            />
            <KpiCard
              label="Turnos"
              value={String(data.summary.appointments)}
            />
            <KpiCard
              label="Ticket promedio"
              value={`$${data.summary.averageTicket.toLocaleString('es-AR')}`}
            />
            <KpiCard
              label="Tasa de no-show"
              value={`${(data.summary.noShowRate * 100).toFixed(1)}%`}
            />
          </Box>

          <ReportSection
            title="Ingresos en el tiempo"
            subtitle={`Período: ${PERIOD_LABELS[period]}`}
          >
            <RevenueChart data={data.revenueOverTime} />
          </ReportSection>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            <ReportSection title="Ingresos por barbero">
              <BarberRevenueChart data={data.barbers} />
            </ReportSection>

            <ReportSection title="Servicios más populares">
              <ServicePopularityChart data={data.services} />
            </ReportSection>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            <ReportSection title="Clientes que más aportan">
              <TopClientsTable data={data.topClients} />
            </ReportSection>

            <ReportSection title="Horas más concurridas">
              <HourlyDistributionChart data={data.hourlyDistribution} />
            </ReportSection>
          </Box>
        </>
      )}
    </Stack>
  );
}