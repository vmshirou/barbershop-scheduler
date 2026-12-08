import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  Typography,
  alpha,
} from '@mui/material';
import { keyframes } from '@emotion/react';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import TodayIcon from '@mui/icons-material/Today';
import AddIcon from '@mui/icons-material/Add';
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded';
import { useNavigate } from 'react-router-dom';
import { useApiResource } from '../../../hooks/useApiResource';
import { useAuth } from '../../auth/hooks/useAuth';
import { listWorkdays } from '../../workdays/api';
import { WorkdayCreateDialog } from '../../workdays/components/WorkdayCreateDialog';
import { buildMonthGrid, todayISO } from '../../../utils/date';
import type { Workday } from '../../../types/domain';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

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
  0%, 100% { box-shadow: 0 0 0 0 ${alpha('#6FCF97', 0.65)}; }
  50%      { box-shadow: 0 0 0 4px ${alpha('#6FCF97', 0)}; }
`;

/* --------------------------------- Page ---------------------------------- */

export function CalendarPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = todayISO();

  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const { data: workdays, loading, error, reload } = useApiResource(listWorkdays);

  const workdaysByDate = useMemo(() => {
    const map = new Map<string, Workday>();
    (workdays ?? []).forEach((w) => map.set(w.datestamp, w));
    return map;
  }, [workdays]);

  const cells = useMemo(
    () => buildMonthGrid(cursor.year, cursor.month),
    [cursor],
  );

  const monthKey = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`;
  const monthWorkdayCount = useMemo(
    () => Array.from(workdaysByDate.keys()).filter((k) => k.startsWith(monthKey)).length,
    [workdaysByDate, monthKey],
  );

  const handlePrev = () =>
    setCursor((c) =>
      c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 },
    );
  const handleNext = () =>
    setCursor((c) =>
      c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 },
    );

  const handleDayClick = (iso: string) => {
    if (workdaysByDate.has(iso)) {
      navigate(`/jornada/${iso}`);
      return;
    }
    if (user?.rol === 'ADMIN') {
      setSelectedDate(iso);
      setCreateOpen(true);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    navigate(`/jornada/${today}`);
  };

  const openCreate = () => {
    setSelectedDate(today);
    setCreateOpen(true);
  };
  const closeDialog = () => {
    setCreateOpen(false);
    setSelectedDate(null);
  };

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
        <HeaderArt />
        <CardContent sx={{ position: 'relative', zIndex: 1, p: { xs: 2, sm: 2.5, md: 3 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 2, sm: 2 }}
            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
          >
            {/* Month navigator */}
            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                width: { xs: '100%', sm: 'auto' },
                justifyContent: 'space-between',
              }}
            >
              <IconButton
                onClick={handlePrev}
                aria-label="Mes anterior"
                sx={{
                  color: '#F5F0E8',
                  border: `1px solid ${alpha('#C9A96E', 0.3)}`,
                  transition: 'all 250ms ease',
                  '&:hover': {
                    borderColor: '#C9A96E',
                    backgroundColor: alpha('#C9A96E', 0.1),
                    transform: 'scale(1.06)',
                  },
                  '&:active': { transform: 'scale(0.94)' },
                }}
              >
                <ChevronLeftIcon />
              </IconButton>

              <Stack sx={{ textAlign: 'center', flex: 1 }}>
                <Typography
                  sx={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontWeight: 400,
                    letterSpacing: '0.03em',
                    color: '#F5F0E8',
                    fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' },
                    lineHeight: 1.1,
                  }}
                >
                  {MONTH_NAMES[cursor.month]}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: '#C9A96E',
                    letterSpacing: '0.18em',
                    fontWeight: 500,
                    fontSize: '0.7rem',
                  }}
                >
                  {cursor.year}
                </Typography>
              </Stack>

              <IconButton
                onClick={handleNext}
                aria-label="Mes siguiente"
                sx={{
                  color: '#F5F0E8',
                  border: `1px solid ${alpha('#C9A96E', 0.3)}`,
                  transition: 'all 250ms ease',
                  '&:hover': {
                    borderColor: '#C9A96E',
                    backgroundColor: alpha('#C9A96E', 0.1),
                    transform: 'scale(1.06)',
                  },
                  '&:active': { transform: 'scale(0.94)' },
                }}
              >
                <ChevronRightIcon />
              </IconButton>
            </Stack>

            {/* Actions */}
            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
                width: { xs: '100%', sm: 'auto' },
                justifyContent: { xs: 'center', sm: 'flex-end' },
              }}
            >
              <Chip
                icon={<CalendarTodayRoundedIcon sx={{ fontSize: 14 }} />}
                label={`${monthWorkdayCount} jornada${monthWorkdayCount === 1 ? '' : 's'}`}
                size="small"
                sx={{
                  backgroundColor: alpha('#6FCF97', 0.12),
                  color: '#6FCF97',
                  border: `1px solid ${alpha('#6FCF97', 0.3)}`,
                  fontWeight: 500,
                  '& .MuiChip-icon': { color: '#6FCF97' },
                }}
              />
              <Button
                size="small"
                variant="outlined"
                startIcon={<TodayIcon fontSize="small" />}
                onClick={handleGoToToday}
                sx={{
                  borderColor: alpha('#C9A96E', 0.3),
                  color: '#F5F0E8',
                  transition: 'all 250ms ease',
                  '&:hover': {
                    borderColor: '#C9A96E',
                    backgroundColor: alpha('#C9A96E', 0.08),
                  },
                }}
              >
                Hoy
              </Button>
              {user?.rol === 'ADMIN' && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<AddIcon fontSize="small" />}
                  onClick={openCreate}
                  sx={{
                    backgroundColor: '#C9A96E',
                    color: '#121212',
                    fontWeight: 600,
                    transition: 'all 250ms ease',
                    '&:hover': {
                      backgroundColor: '#D8C194',
                      transform: 'translateY(-1px)',
                      boxShadow: `0 8px 20px ${alpha('#C9A96E', 0.35)}`,
                    },
                  }}
                >
                  Nueva jornada
                </Button>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* ------------------------- LOADING / ERROR ------------------------- */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress sx={{ color: '#C9A96E' }} />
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

      {/* ----------------------------- CALENDAR ---------------------------- */}
      {!loading && !error && (
        <Card
          variant="outlined"
          sx={{
            overflow: 'hidden',
            borderColor: '#333333',
            animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 100ms both`,
          }}
        >
          <CardContent sx={{ p: { xs: 1, sm: 1.5, md: 2 } }}>
            <Box
              key={monthKey}
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: { xs: 0.5, sm: 0.75, md: 1 },
              }}
            >
              {/* Weekday headers */}
              {WEEKDAYS.map((d) => (
                <Typography
                  key={d}
                  variant="caption"
                  sx={{
                    textAlign: 'center',
                    py: { xs: 0.5, sm: 1 },
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: '#A0A0A0',
                    fontSize: { xs: '0.6rem', sm: '0.7rem' },
                  }}
                >
                  {d}
                </Typography>
              ))}

              {/* Days */}
              {cells.map((iso, idx) => {
                if (!iso) return <Box key={`empty-${idx}`} />;

                const hasJornada = workdaysByDate.has(iso);
                const isToday = iso === today;
                const isPast = iso < today;
                const isClickable = hasJornada || user?.rol === 'ADMIN';

                return (
                  <Box
                    key={iso}
                    onClick={() => isClickable && handleDayClick(iso)}
                    role={isClickable ? 'button' : undefined}
                    tabIndex={isClickable ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleDayClick(iso);
                      }
                    }}
                    sx={{
                      position: 'relative',
                      minHeight: { xs: 52, sm: 72, md: 88 },
                      p: { xs: 0.75, sm: 1, md: 1.25 },
                      borderRadius: { xs: 1.5, sm: 2, md: 2.5 },
                      cursor: isClickable ? 'pointer' : 'default',
                      border: `1px solid ${
                        isToday
                          ? '#C9A96E'
                          : hasJornada
                          ? alpha('#6FCF97', 0.3)
                          : '#333333'
                      }`,
                      backgroundColor: hasJornada
                        ? alpha('#6FCF97', 0.1)
                        : isPast
                        ? alpha('#FFFFFF', 0.02)
                        : '#1E1E1E',
                      opacity: isPast && !hasJornada ? 0.5 : 1,
                      transition: 'all 250ms cubic-bezier(0.4, 0, 0.2, 1)',
                      animation: `${fadeIn} 300ms cubic-bezier(0.4, 0, 0.2, 1) ${Math.min(
                        idx * 12,
                        350,
                      )}ms both`,
                      '&:focus-visible': {
                        outline: `2px solid #C9A96E`,
                        outlineOffset: 2,
                      },
                      ...(isClickable && {
                        '&:hover': {
                          backgroundColor: hasJornada
                            ? alpha('#6FCF97', 0.18)
                            : alpha('#C9A96E', 0.1),
                          borderColor: hasJornada ? '#6FCF97' : '#C9A96E',
                          transform: 'translateY(-2px)',
                          boxShadow: hasJornada
                            ? `0 6px 16px ${alpha('#6FCF97', 0.15)}`
                            : `0 6px 16px ${alpha('#C9A96E', 0.15)}`,
                        },
                        '&:active': {
                          transform: 'translateY(0) scale(0.96)',
                        },
                      }),
                    }}
                  >
                    <Stack
                      direction="row"
                      sx={{
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        height: '100%',
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: isToday ? 700 : 500,
                          fontSize: { xs: '0.9rem', sm: '1rem', md: '1.125rem' },
                          color: isToday
                            ? '#C9A96E'
                            : hasJornada
                            ? '#6FCF97'
                            : '#F5F0E8',
                          lineHeight: 1.1,
                          position: 'relative',
                          ...(isToday && {
                            '&::after': {
                              content: '""',
                              position: 'absolute',
                              bottom: -2,
                              left: 0,
                              right: 0,
                              height: 2,
                              borderRadius: 1,
                              backgroundColor: '#C9A96E',
                            },
                          }),
                        }}
                      >
                        {Number(iso.slice(8))}
                      </Typography>

                      {hasJornada && (
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: '#6FCF97',
                            animation: `${pulseDot} 2s ease-in-out infinite`,
                            flexShrink: 0,
                            mt: 0.25,
                          }}
                        />
                      )}
                    </Stack>

                    {isToday && (
                      <Chip
                        label="Hoy"
                        size="small"
                        sx={{
                          display: { xs: 'none', sm: 'inline-flex' },
                          position: 'absolute',
                          bottom: { sm: 6, md: 8 },
                          left: { sm: 8, md: 10 },
                          height: 18,
                          fontSize: '0.625rem',
                          color: '#C9A96E',
                          backgroundColor: alpha('#C9A96E', 0.1),
                          border: `1px solid ${alpha('#C9A96E', 0.4)}`,
                        }}
                      />
                    )}
                  </Box>
                );
              })}
            </Box>

            {/* Legend */}
            <Stack
              direction="row"
              spacing={{ xs: 2, sm: 3 }}
              sx={{
                justifyContent: 'center',
                alignItems: 'center',
                mt: { xs: 1.5, sm: 2 },
                pt: { xs: 1.5, sm: 2 },
                borderTop: `1px solid ${alpha('#333333', 0.6)}`,
              }}
            >
              <LegendItem color="#6FCF97" label="Jornada" />
              <LegendItem color="#C9A96E" label="Hoy" outlined />
            </Stack>
          </CardContent>
        </Card>
      )}

      {createOpen && (
        <WorkdayCreateDialog
          open={createOpen}
          datestamp={selectedDate ?? today}
          onClose={closeDialog}
          onSaved={() => void reload()}
        />
      )}
    </Stack>
  );
}

/* ------------------------------- Sub-parts ------------------------------- */

function LegendItem({
  color,
  label,
  outlined = false,
}: {
  color: string;
  label: string;
  outlined?: boolean;
}) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
      <Box
        sx={{
          width: 10,
          height: 10,
          borderRadius: outlined ? 1 : '50%',
          backgroundColor: outlined ? 'transparent' : color,
          border: outlined ? `2px solid ${color}` : 'none',
        }}
      />
      <Typography
        variant="caption"
        sx={{ color: '#A0A0A0', fontSize: '0.7rem', fontWeight: 500 }}
      >
        {label}
      </Typography>
    </Stack>
  );
}

function HeaderArt() {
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
        <radialGradient id="calGoldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="calRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.02" />
        </linearGradient>
        <pattern id="calDots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="#C9A96E" fillOpacity="0.2" />
        </pattern>
      </defs>
      <rect width="600" height="200" fill="url(#calDots)" opacity="0.4" />
      <circle cx="520" cy="50" r="120" fill="url(#calGoldGlow)" />
      <circle cx="520" cy="50" r="40" fill="none" stroke="url(#calRing)" strokeWidth="1" />
      <circle cx="520" cy="50" r="65" fill="none" stroke="url(#calRing)" strokeWidth="0.75" />
      <circle cx="520" cy="50" r="90" fill="none" stroke="url(#calRing)" strokeWidth="0.5" />
      <rect
        x="470"
        y="140"
        width="8"
        height="8"
        rx="2"
        fill="#C9A96E"
        fillOpacity="0.4"
        transform="rotate(20 474 144)"
      />
      <circle cx="580" cy="150" r="4" fill="#E8B84D" fillOpacity="0.5" />
    </Box>
  );
}
