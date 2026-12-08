import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
} from '@mui/material';
import { keyframes } from '@emotion/react';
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
import InsightsIcon from '@mui/icons-material/Insights';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';

/* ------------------------------- Animations ------------------------------- */

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
`;

const pulseDot = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 ${alpha('#C9A96E', 0.55)}; }
  50%      { box-shadow: 0 0 0 4px ${alpha('#C9A96E', 0)}; }
`;

const PERIOD_LABELS: Record<ReportPeriod, string> = {
  week: 'Semana',
  month: 'Mes',
  year: 'Año',
};

/* --------------------------------- Page ---------------------------------- */

export function ReportsPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [barberId, setBarberId] = useState('');

  const { data: users } = useApiResource(listUsers);
  const { data, loading, error } = useReports({
    period,
    barberId: barberId || undefined,
  });

  const barbers = useMemo(
    () => (users ?? []).filter((u) => u.rol === 'BARBER'),
    [users],
  );

  if (user?.rol !== 'ADMIN') {
    return (
      <Alert
        severity="warning"
        sx={{
          borderRadius: 3,
          backgroundColor: alpha('#E8B84D', 0.12),
          border: `1px solid ${alpha('#E8B84D', 0.3)}`,
          color: '#F0D17A',
        }}
      >
        Solo el administrador puede ver reportes.
      </Alert>
    );
  }

  const activeBarber = barbers.find((b) => b.id === barberId);

  return (
    <Stack spacing={2.5}>
      {/* -------------------------------- HEADER ------------------------------- */}
      <Card
        variant="outlined"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderColor: alpha('#C9A96E', 0.25),
          background:
            'linear-gradient(135deg, rgba(201,169,110,0.08) 0%, transparent 65%)',
          animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) both`,
        }}
      >
        <ReportHeaderArt />
        <CardContent sx={{ position: 'relative', zIndex: 1, p: { xs: 2, sm: 2.5, md: 3 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={{ xs: 2, md: 2 }}
            sx={{
              alignItems: { xs: 'flex-start', md: 'center' },
              justifyContent: 'space-between',
            }}
          >
            {/* Title block */}
            <Stack spacing={1} sx={{ minWidth: 0 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
              >
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    border: `1px solid ${alpha('#C9A96E', 0.35)}`,
                    backgroundColor: alpha('#C9A96E', 0.08),
                    display: 'flex',
                  }}
                >
                  <InsightsIcon sx={{ fontSize: 22, color: '#C9A96E' }} />
                </Box>
                <Typography
                  sx={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontWeight: 400,
                    letterSpacing: '0.03em',
                    color: '#F5F0E8',
                    fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' },
                    lineHeight: 1.1,
                  }}
                >
                  Reportes
                </Typography>
              </Stack>

              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}
              >
                <Typography variant="body2" sx={{ color: '#A0A0A0' }}>
                  Rendimiento del negocio ·{' '}
                  <Box component="span" sx={{ color: '#C9A96E', fontWeight: 500 }}>
                    {PERIOD_LABELS[period]}
                  </Box>
                </Typography>

                {activeBarber && (
                  <Chip
                    icon={<PersonRoundedIcon sx={{ fontSize: 14 }} />}
                    label={activeBarber.name}
                    size="small"
                    sx={{
                      backgroundColor: alpha('#C9A96E', 0.12),
                      color: '#C9A96E',
                      border: `1px solid ${alpha('#C9A96E', 0.3)}`,
                      height: 22,
                      fontWeight: 500,
                      fontSize: '0.7rem',
                      '& .MuiChip-icon': { color: '#C9A96E' },
                    }}
                  />
                )}

                <Chip
                  icon={<CalendarMonthRoundedIcon sx={{ fontSize: 14 }} />}
                  label={PERIOD_LABELS[period]}
                  size="small"
                  sx={{
                    backgroundColor: alpha('#6FCF97', 0.12),
                    color: '#6FCF97',
                    border: `1px solid ${alpha('#6FCF97', 0.3)}`,
                    height: 22,
                    fontWeight: 500,
                    fontSize: '0.7rem',
                    '& .MuiChip-icon': { color: '#6FCF97' },
                  }}
                />
              </Stack>
            </Stack>

            {/* Controls */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{
                alignItems: { xs: 'stretch', sm: 'center' },
                width: { xs: '100%', md: 'auto' },
                justifyContent: { xs: 'flex-start', md: 'flex-end' },
                gap: 1.5,
              }}
            >
              <ToggleButtonGroup
                size="small"
                exclusive
                value={period}
                onChange={(_, next) => next && setPeriod(next)}
                sx={{
                  backgroundColor: alpha('#121212', 0.35),
                  borderRadius: 2,
                  '& .MuiToggleButton-root': {
                    color: '#A0A0A0',
                    borderColor: alpha('#C9A96E', 0.25),
                    textTransform: 'none',
                    fontWeight: 500,
                    fontSize: '0.8rem',
                    px: 1.75,
                    transition: 'all 250ms ease',
                    '&:hover': {
                      backgroundColor: alpha('#C9A96E', 0.08),
                      color: '#F5F0E8',
                    },
                    '&.Mui-selected': {
                      backgroundColor: '#C9A96E',
                      color: '#121212',
                      fontWeight: 600,
                      '&:hover': {
                        backgroundColor: '#D8C194',
                      },
                    },
                  },
                }}
              >
                {(Object.keys(PERIOD_LABELS) as ReportPeriod[]).map((p) => (
                  <ToggleButton key={p} value={p}>
                    {PERIOD_LABELS[p]}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>

              <FormControl
                size="small"
                sx={{ minWidth: { xs: '100%', sm: 200 } }}
              >
                <InputLabel id="report-barber" sx={{ color: '#A0A0A0' }}>
                  Peluquero
                </InputLabel>
                <Select
                  labelId="report-barber"
                  label="Peluquero"
                  value={barberId}
                  onChange={(e) => setBarberId(e.target.value)}
                  sx={{
                    backgroundColor: alpha('#121212', 0.4),
                    transition: 'all 200ms ease',
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: alpha('#C9A96E', 0.5),
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#C9A96E',
                    },
                  }}
                >
                  <MenuItem value="">
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Box
                        sx={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          border: `1.5px dashed ${alpha('#C9A96E', 0.6)}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <PersonRoundedIcon sx={{ fontSize: 12, color: '#C9A96E' }} />
                      </Box>
                      <Typography variant="body2">Todos</Typography>
                    </Stack>
                  </MenuItem>
                  {barbers.map((b) => (
                    <MenuItem key={b.id} value={b.id}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Box
                          sx={{
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            backgroundColor: '#C9A96E',
                            color: '#121212',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {b.name.charAt(0).toUpperCase()}
                        </Box>
                        <Typography variant="body2">{b.name}</Typography>
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* -------------------------- LOADING / ERROR ------------------------- */}
      {loading && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 8,
            gap: 2,
            animation: `${fadeIn} 300ms ease both`,
          }}
        >
          <CircularProgress sx={{ color: '#C9A96E' }} />
          <Typography variant="body2" sx={{ color: '#A0A0A0' }}>
            Cargando reportes…
          </Typography>
        </Box>
      )}

      {error && (
        <Alert
          severity="error"
          sx={{
            borderRadius: 3,
            backgroundColor: alpha('#CF6679', 0.15),
            border: `1px solid ${alpha('#CF6679', 0.3)}`,
            color: '#E89AA0',
          }}
        >
          {error}
        </Alert>
      )}

      {/* ------------------------------- CONTENT ------------------------------- */}
      {data && (
        <>
          {/* KPI grid */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                lg: 'repeat(4, 1fr)',
              },
              gap: 2,
            }}
          >
            {[
              {
                label: 'Ingresos',
                value: `$${data.summary.revenue.toLocaleString('es-AR')}`,
              },
              {
                label: 'Turnos',
                value: String(data.summary.appointments),
              },
              {
                label: 'Ticket promedio',
                value: `$${data.summary.averageTicket.toLocaleString('es-AR')}`,
              },
              {
                label: 'Tasa de no-show',
                value: `${(data.summary.noShowRate * 100).toFixed(1)}%`,
              },
            ].map((kpi, idx) => (
              <Box
                key={kpi.label}
                sx={{
                  animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) ${100 + idx * 60}ms both`,
                }}
              >
                <KpiCard label={kpi.label} value={kpi.value} />
              </Box>
            ))}
          </Box>

          {/* Revenue chart */}
          <Box
            sx={{
              animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 400ms both`,
            }}
          >
            <ReportSection
              title="Ingresos en el tiempo"
              subtitle={`Período: ${PERIOD_LABELS[period]}`}
            >
              <RevenueChart data={data.revenueOverTime} />
            </ReportSection>
          </Box>

          {/* Two-column charts */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            <Box
              sx={{
                animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 500ms both`,
              }}
            >
              <ReportSection title="Ingresos por barbero">
                <BarberRevenueChart data={data.barbers} />
              </ReportSection>
            </Box>

            <Box
              sx={{
                animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 560ms both`,
              }}
            >
              <ReportSection title="Servicios más populares">
                <ServicePopularityChart data={data.services} />
              </ReportSection>
            </Box>
          </Box>

          {/* Two-column charts */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            <Box
              sx={{
                animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 620ms both`,
              }}
            >
              <ReportSection title="Clientes que más aportan">
                <TopClientsTable data={data.topClients} />
              </ReportSection>
            </Box>

            <Box
              sx={{
                animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 680ms both`,
              }}
            >
              <ReportSection title="Horas más concurridas">
                <HourlyDistributionChart data={data.hourlyDistribution} />
              </ReportSection>
            </Box>
          </Box>
        </>
      )}
    </Stack>
  );
}

/* ------------------------------- Sub-parts ------------------------------- */

function ReportHeaderArt() {
  return (
    <Box
      component="svg"
      viewBox="0 0 600 200"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <radialGradient id="rptGoldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rptLine" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.75" />
        </linearGradient>
        <pattern id="rptDots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="#C9A96E" fillOpacity="0.2" />
        </pattern>
      </defs>

      {/* Dot pattern background */}
      <rect width="600" height="200" fill="url(#rptDots)" opacity="0.4" />

      {/* Soft glow */}
      <circle cx="520" cy="100" r="130" fill="url(#rptGoldGlow)" />

      {/* Ascending bars */}
      <rect x="422" y="130" width="14" height="40" rx="2" fill="#C9A96E" fillOpacity="0.25" />
      <rect x="444" y="112" width="14" height="58" rx="2" fill="#C9A96E" fillOpacity="0.35" />
      <rect x="466" y="92" width="14" height="78" rx="2" fill="#C9A96E" fillOpacity="0.45" />
      <rect x="488" y="74" width="14" height="96" rx="2" fill="#C9A96E" fillOpacity="0.55" />
      <rect x="510" y="54" width="14" height="116" rx="2" fill="#C9A96E" fillOpacity="0.7" />

      {/* Trend line */}
      <path
        d="M 422 138 Q 460 118 490 92 T 545 52"
        fill="none"
        stroke="url(#rptLine)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Data points */}
      <circle cx="422" cy="138" r="3" fill="#C9A96E" fillOpacity="0.8" />
      <circle cx="490" cy="92" r="3" fill="#C9A96E" fillOpacity="0.9" />
      <circle cx="545" cy="52" r="4" fill="#E8B84D" fillOpacity="0.95" />

      {/* Concentric rings top-right */}
      <circle cx="560" cy="30" r="28" fill="none" stroke="#C9A96E" strokeOpacity="0.18" strokeWidth="1" />
      <circle cx="560" cy="30" r="18" fill="none" stroke="#C9A96E" strokeOpacity="0.28" strokeWidth="0.75" />

      {/* Accent shapes */}
      <rect
        x="80"
        y="40"
        width="8"
        height="8"
        rx="2"
        fill="#C9A96E"
        fillOpacity="0.4"
        transform="rotate(20 84 44)"
      />
      <circle cx="120" cy="150" r="4" fill="#E8B84D" fillOpacity="0.45" />
    </Box>
  );
}
