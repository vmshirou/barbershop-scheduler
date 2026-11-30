import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  Stack,
  Typography,
  Chip,
} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import TodayIcon from '@mui/icons-material/Today';
import AddIcon from '@mui/icons-material/Add';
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

  const handlePrev = () => {
    setCursor((c) => (c.month === 0
      ? { year: c.year - 1, month: 11 }
      : { ...c, month: c.month - 1 }));
  };
  const handleNext = () => {
    setCursor((c) => (c.month === 11
      ? { year: c.year + 1, month: 0 }
      : { ...c, month: c.month + 1 }));
  };

  const handleDayClick = (iso: string) => {
    const hasJornada = workdaysByDate.has(iso);
    if (hasJornada) {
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

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Card sx={{ p: 2 }}>
        <CardContent>
          <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <IconButton
                onClick={handlePrev}
                sx={{ color: '#F5F0E8' }}
                aria-label="Mes anterior"
              >
                <ChevronLeftIcon />
              </IconButton>
              <Typography
                variant="h5"
                sx={{
                  minWidth: 200,
                  textAlign: 'center',
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontWeight: 400,
                  letterSpacing: '0.02em',
                  color: '#F5F0E8',
                }}
              >
                {MONTH_NAMES[cursor.month]} {cursor.year}
              </Typography>
              <IconButton
                onClick={handleNext}
                sx={{ color: '#F5F0E8' }}
                aria-label="Mes siguiente"
              >
                <ChevronRightIcon />
              </IconButton>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                startIcon={<TodayIcon fontSize="small" />}
                onClick={handleGoToToday}
                sx={{ borderColor: '#333333', color: '#F5F0E8' }}
              >
                Ir a hoy
              </Button>
              {user?.rol === 'ADMIN' && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon fontSize="small" />}
                  onClick={() => setCreateOpen(true)}
                  sx={{
                    backgroundColor: '#C9A96E',
                    color: '#121212',
                    '&:hover': {
                      backgroundColor: '#D8C194',
                    },
                  }}
                >
                  Crear jornada
                </Button>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress color="primary" />
        </Box>
      )}

      {error && (
        <Alert
          severity="error"
          sx={{
            borderRadius: 8,
            backgroundColor: 'rgba(207, 102, 121, 0.15)',
            border: '1px solid rgba(207, 102, 121, 0.3)',
            color: '#E89AA0',
          }}
        >
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <Card sx={{ overflow: 'hidden' }}>
          <CardContent sx={{ p: 2 }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 1,
              }}
            >
              {/* Weekday headers */}
              {WEEKDAYS.map((d) => (
                <Typography
                  key={d}
                  variant="caption"
                  sx={{
                    textAlign: 'center',
                    py: 1,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: '#A0A0A0',
                    fontSize: '0.7rem',
                  }}
                >
                  {d}
                </Typography>
              ))}

              {/* Calendar days */}
              {cells.map((iso, idx) => {
                if (!iso) return <Box key={`empty-${idx}`} />;

                const hasJornada = workdaysByDate.has(iso);
                const isToday = iso === today;
                const isPast = iso < today;
                const isClickable = hasJornada || user?.rol === 'ADMIN';

                // Get appointment count for the day
                const jornada = workdaysByDate.get(iso);
                const appointmentCount = jornada ? 'Jornada' : null;

                return (
                  <Box
                    key={iso}
                    onClick={() => isClickable && handleDayClick(iso)}
                    sx={{
                      p: 1.5,
                      minHeight: 80,
                      borderRadius: 8,
                      cursor: isClickable ? 'pointer' : 'default',
                      border: 1,
                      borderColor: isToday ? '#C9A96E' : '#333333',
                      backgroundColor: hasJornada
                        ? 'rgba(111, 207, 151, 0.12)'
                        : isPast
                        ? 'rgba(255,255,255,0.02)'
                        : '#1E1E1E',
                      opacity: isPast && !hasJornada ? 0.5 : 1,
                      transition: 'all 150ms ease',
                      '&:hover': isClickable
                        ? {
                            backgroundColor: hasJornada
                              ? 'rgba(111, 207, 151, 0.2)'
                              : 'rgba(201, 169, 110, 0.08)',
                            borderColor: hasJornada ? '#6FCF97' : '#C9A96E',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                          }
                        : undefined,
                    }}
                  >
                    <Stack spacing={0.5} sx={{alignItems: "flex-start"}}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: isToday ? 700 : 500,
                          fontSize: '1.125rem',
                          color: isToday ? '#C9A96E' : '#F5F0E8',
                        }}
                      >
                        {Number(iso.slice(8))}
                      </Typography>
                      {isToday && (
                        <Chip
                          label="Hoy"
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: '#C9A96E',
                            color: '#C9A96E',
                            fontSize: '0.625rem',
                            height: 18,
                          }}
                        />
                      )}
                      {appointmentCount && (
                        <Typography variant="caption" sx={{ color: '#6FCF97', fontWeight: 500 }}>
                          {appointmentCount}
                        </Typography>
                      )}
                    </Stack>
                  </Box>
                );
              })}
            </Box>
          </CardContent>
        </Card>
      )}

      {selectedDate && (
        <WorkdayCreateDialog
          open={createOpen}
          datestamp={selectedDate}
          onClose={() => setCreateOpen(false)}
          onSaved={() => void reload()}
        />
      )}
    </Stack>
  );
}