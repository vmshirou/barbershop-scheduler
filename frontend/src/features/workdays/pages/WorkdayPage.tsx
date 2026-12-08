import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  Avatar,
  alpha,
} from '@mui/material';
import { keyframes } from '@emotion/react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApiResource } from '../../../hooks/useApiResource';
import { useAuth } from '../../auth/hooks/useAuth';
import { listWorkdays } from '../api';
import { deleteAppointment, getWorkdayDetail } from '../../appointments/api';
import { AppointmentForm } from '../../appointments/components/AppointmentForm';
import { JornadaTimeline } from '../../appointments/components/WorkdayTimeline';
import { WorkdayCreateDialog } from '../components/WorkdayCreateDialog';
import { WorkdayEditDialog } from '../components/WorkdayEditDialog';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { formatDateLabel } from '../../../utils/date';
import { minutesToTime, timeToMinutes } from '../../../utils/time';
import type { Appointment } from '../../../types/domain';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded';
import EventNoteIcon from '@mui/icons-material/EventNote';

/* ------------------------------- Animations ------------------------------- */

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
`;

const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 ${alpha('#6FCF97', 0.55)}; }
  50%      { box-shadow: 0 0 0 5px ${alpha('#6FCF97', 0)}; }
`;

/* --------------------------------- Page ---------------------------------- */

export function JornadaPage() {
  const { date } = useParams<{ date: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    if (!date) throw new Error('Fecha no especificada');

    const workdays = await listWorkdays();
    const jornada = workdays.find((w) => w.datestamp === date) ?? null;
    if (!jornada) {
      return { jornada: null, appointments: [], clients: [], services: [], barbers: [] };
    }

    const detail = await getWorkdayDetail(Number(jornada.id));
    return {
      jornada: detail.workday,
      appointments: detail.appointments,
      clients: detail.clients,
      services: detail.services,
      barbers: detail.barbers,
    };
  }, [date]);

  const { data, loading, error, reload } = useApiResource(fetchData);

  const [selectedBarberId, setSelectedBarberId] = useState<string>('');
  const [createJornadaOpen, setCreateJornadaOpen] = useState(false);
  const [editJornadaOpen, setEditJornadaOpen] = useState(false);
  const [appointmentFormOpen, setAppointmentFormOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isAdmin = user?.rol === 'ADMIN';

  useEffect(() => {
    if (!data || !user) return;
    if (user.rol === 'BARBER') {
      setSelectedBarberId(user.id);
    } else if (isAdmin && data.barbers.length > 0 && !selectedBarberId) {
      const firstBarber = data.barbers[0];
      setSelectedBarberId(firstBarber?.id ?? '');
    }
  }, [data, user, isAdmin, selectedBarberId]);

  const barbers = useMemo(() => data?.barbers ?? [], [data]);

  const visibleAppointments = useMemo(() => {
    if (!data) return [];
    if (user?.rol === 'BARBER') return data.appointments;
    if (isAdmin && !selectedBarberId) return data.appointments;
    return data.appointments.filter((a) => a.id_barber === selectedBarberId);
  }, [data, user, isAdmin, selectedBarberId]);

  const stats = useMemo(() => {
    return {
      total: visibleAppointments.length,
      pending: visibleAppointments.filter((a) => a.state === 'PENDING').length,
      served: visibleAppointments.filter((a) => a.state === 'SERVED').length,
      noShow: visibleAppointments.filter((a) => a.state === 'NO_SHOW').length,
    };
  }, [visibleAppointments]);

  /* ------------------------------ Guard clauses ----------------------------- */

  if (!date) return <Alert severity="error">Fecha inválida</Alert>;

  if (loading) {
    return (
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
          Cargando jornada…
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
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
    );
  }

  if (!data) return null;

  /* --------------------------- No jornada state ---------------------------- */

  if (!data.jornada) {
    return (
      <Stack spacing={2.5}>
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
          <WorkdayHeaderArt />
          <CardContent
            sx={{
              position: 'relative',
              zIndex: 1,
              p: { xs: 3, sm: 4, md: 5 },
              textAlign: 'center',
            }}
          >
            <Stack spacing={2.5} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: '50%',
                  border: `2px dashed ${alpha('#C9A96E', 0.4)}`,
                  backgroundColor: alpha('#C9A96E', 0.06),
                  display: 'flex',
                  animation: `${fadeIn} 400ms ease 200ms both`,
                }}
              >
                <CalendarTodayRoundedIcon sx={{ fontSize: 40, color: '#C9A96E' }} />
              </Box>

              <Stack spacing={0.75}>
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
                  {formatDateLabel(date)}
                </Typography>
                <Typography variant="body1" sx={{ color: '#A0A0A0' }}>
                  No hay jornada creada para este día
                </Typography>
              </Stack>

              <Stack
                direction="row"
                spacing={1.5}
                sx={{ flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}
              >
                <Button
                  variant="outlined"
                  startIcon={<ArrowBackIcon fontSize="small" />}
                  onClick={() => navigate('/calendario')}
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
                  Volver al calendario
                </Button>
                {isAdmin && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon fontSize="small" />}
                    onClick={() => setCreateJornadaOpen(true)}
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
                    Crear jornada
                  </Button>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <WorkdayCreateDialog
          open={createJornadaOpen}
          datestamp={date}
          onClose={() => setCreateJornadaOpen(false)}
          onSaved={() => void reload()}
        />
      </Stack>
    );
  }

  /* ------------------------------- Main view ------------------------------- */

  const jornada = data.jornada;
  const jornadaEnd = timeToMinutes(jornada.start_time) + jornada.duration;

  const handleCreateAppointment = () => {
    setEditingAppointment(null);
    setAppointmentFormOpen(true);
  };

  const handleEditAppointment = (appt: Appointment) => {
    if (!isAdmin) {
      setActionError('Solo el admin puede editar turnos');
      return;
    }
    setEditingAppointment(appt);
    setAppointmentFormOpen(true);
  };

  const handleDeleteAppointment = (appt: Appointment) => {
    if (!isAdmin) {
      setActionError('Solo el admin puede eliminar turnos');
      return;
    }
    setActionError(null);
    setDeleteTarget(appt);
  };

  const handleConfirmDeleteAppointment = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    try {
      await deleteAppointment(Number(deleteTarget.id));
      setDeleteTarget(null);
      void reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No se pudo eliminar');
    } finally {
      setDeleteSubmitting(false);
    }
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
        <WorkdayHeaderArt />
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
                  {formatDateLabel(date)}
                </Typography>
                <Chip
                  label="Activa"
                  size="small"
                  variant="outlined"
                  sx={{
                    borderColor: alpha('#6FCF97', 0.5),
                    color: '#6FCF97',
                    fontWeight: 600,
                    height: 24,
                    animation: `${pulseGlow} 2.4s ease-in-out infinite`,
                  }}
                />
              </Stack>

              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}
              >
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                  <AccessTimeIcon sx={{ fontSize: 16, color: '#C9A96E' }} />
                  <Typography variant="body2" sx={{ color: '#A0A0A0' }}>
                    {jornada.start_time} – {minutesToTime(jornadaEnd)}
                  </Typography>
                </Stack>
                <Chip
                  label={`${jornada.duration} min`}
                  size="small"
                  sx={{
                    backgroundColor: alpha('#C9A96E', 0.12),
                    color: '#C9A96E',
                    border: `1px solid ${alpha('#C9A96E', 0.3)}`,
                    height: 22,
                    fontWeight: 500,
                    fontSize: '0.7rem',
                  }}
                />
                <Chip
                  icon={<EventNoteIcon sx={{ fontSize: 14 }} />}
                  label={`${stats.total} turno${stats.total === 1 ? '' : 's'}`}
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

            {/* Actions */}
            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
                width: { xs: '100%', md: 'auto' },
                justifyContent: { xs: 'flex-start', md: 'flex-end' },
              }}
            >
              <Button
                size="small"
                variant="outlined"
                startIcon={<ArrowBackIcon fontSize="small" />}
                onClick={() => navigate('/calendario')}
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
                Volver
              </Button>
              {isAdmin && (
                <>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<EditIcon fontSize="small" />}
                    onClick={() => setEditJornadaOpen(true)}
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
                    Editar jornada
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon fontSize="small" />}
                    onClick={handleCreateAppointment}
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
                    Nuevo turno
                  </Button>
                </>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* -------------------------------- STATS -------------------------------- */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          flexWrap: 'wrap',
          gap: 1,
          animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 75ms both`,
        }}
      >
        <StatBadge
          icon={<PeopleAltIcon fontSize="small" />}
          label="Total"
          value={stats.total}
          color="#C9A96E"
        />
        <StatBadge
          icon={<HourglassEmptyIcon fontSize="small" />}
          label="Pendientes"
          value={stats.pending}
          color="#E8B84D"
        />
        <StatBadge
          icon={<CheckCircleIcon fontSize="small" />}
          label="Atendidos"
          value={stats.served}
          color="#6FCF97"
        />
        <StatBadge
          icon={<CancelIcon fontSize="small" />}
          label="No vino"
          value={stats.noShow}
          color="#CF6679"
        />
      </Stack>

      {/* ---------------------------- BARBER SELECTOR -------------------------- */}
      {isAdmin && barbers.length > 0 && (
        <Card
          variant="outlined"
          sx={{
            borderColor: '#333333',
            animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 150ms both`,
          }}
        >
          <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between' }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#C9A96E',
                    boxShadow: `0 0 8px ${alpha('#C9A96E', 0.6)}`,
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    color: '#A0A0A0',
                    letterSpacing: '0.15em',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    fontSize: '0.7rem',
                  }}
                >
                  Filtrar por peluquero
                </Typography>
              </Stack>

              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 260 } }}>
                <InputLabel id="jornada-barber" sx={{ color: '#A0A0A0' }}>
                  Peluquero
                </InputLabel>
                <Select
                  labelId="jornada-barber"
                  label="Peluquero"
                  value={selectedBarberId}
                  onChange={(e) => setSelectedBarberId(e.target.value)}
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
                  {barbers.map((b) => (
                    <MenuItem key={b.id} value={b.id}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Avatar
                          sx={{
                            width: 26,
                            height: 26,
                            fontSize: '0.7rem',
                            backgroundColor: '#C9A96E',
                            color: '#121212',
                            fontWeight: 700,
                          }}
                        >
                          {b.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Typography variant="body2">{b.name}</Typography>
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* -------------------------------- TIMELINE ----------------------------- */}
      <Stack
        spacing={1.5}
        sx={{
          animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 200ms both`,
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
        >
          <Typography
            sx={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontWeight: 400,
              letterSpacing: '0.03em',
              color: '#F5F0E8',
              fontSize: { xs: '1.25rem', sm: '1.5rem' },
              lineHeight: 1.1,
            }}
          >
            Turnos del día
          </Typography>
          <Chip
            label={`${visibleAppointments.length} turno${visibleAppointments.length === 1 ? '' : 's'}`}
            size="small"
            sx={{
              backgroundColor: alpha('#C9A96E', 0.1),
              color: '#C9A96E',
              border: `1px solid ${alpha('#C9A96E', 0.3)}`,
              fontWeight: 500,
              height: 24,
            }}
          />
        </Stack>

        <JornadaTimeline
          jornada={jornada}
          appointments={visibleAppointments}
          clients={data.clients}
          services={data.services}
          users={barbers}
          currentUserId={user?.id ?? ''}
          isAdmin={isAdmin}
          onChangeStatus={() => void reload()}
          onEditAppointment={handleEditAppointment}
          onDeleteAppointment={handleDeleteAppointment}
        />
      </Stack>

      {actionError && (
        <Alert
          severity="error"
          sx={{
            borderRadius: 3,
            backgroundColor: alpha('#CF6679', 0.15),
            border: `1px solid ${alpha('#CF6679', 0.3)}`,
            color: '#E89AA0',
            animation: `${fadeIn} 200ms ease both`,
          }}
        >
          {actionError}
        </Alert>
      )}

      {/* --------------------------------- DIALOGS ----------------------------- */}
      <WorkdayEditDialog
        open={editJornadaOpen}
        jornada={jornada}
        appointments={data.appointments}
        services={data.services}
        onClose={() => setEditJornadaOpen(false)}
        onSaved={() => void reload()}
      />

      <AppointmentForm
        open={appointmentFormOpen}
        jornada={jornada}
        appointments={data.appointments}
        clients={data.clients}
        services={data.services}
        barbers={barbers}
        initial={editingAppointment}
        defaultBarberId={selectedBarberId}
        onClose={() => setAppointmentFormOpen(false)}
        onSaved={() => void reload()}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar turno"
        message={
          deleteTarget ? '¿Eliminar este turno? Esta acción no se puede deshacer.' : ''
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        busy={deleteSubmitting}
        onConfirm={() => void handleConfirmDeleteAppointment()}
        onClose={() => {
          setDeleteTarget(null);
          setActionError(null);
        }}
      />
    </Stack>
  );
}

/* ------------------------------- Sub-parts ------------------------------- */

function StatBadge({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <Box
      sx={{
        flex: { xs: '1 1 calc(50% - 4px)', sm: '1 1 0' },
        minWidth: { xs: 120, sm: 0 },
        px: 1.5,
        py: 1.25,
        borderRadius: 2,
        border: `1px solid ${alpha(color, 0.25)}`,
        backgroundColor: alpha(color, 0.06),
        transition: 'all 200ms ease',
        '&:hover': {
          backgroundColor: alpha(color, 0.1),
          borderColor: alpha(color, 0.5),
          transform: 'translateY(-1px)',
        },
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
        <Box sx={{ color, display: 'flex' }}>{icon}</Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontWeight: 400,
              fontSize: '1.35rem',
              lineHeight: 1,
              color: '#F5F0E8',
            }}
          >
            {value}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: '#A0A0A0',
              fontSize: '0.65rem',
              letterSpacing: '0.05em',
              display: 'block',
              mt: 0.25,
            }}
          >
            {label}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

function WorkdayHeaderArt() {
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
        <radialGradient id="wdGoldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wdRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.02" />
        </linearGradient>
        <pattern id="wdDots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="#C9A96E" fillOpacity="0.2" />
        </pattern>
      </defs>

      <rect width="600" height="200" fill="url(#wdDots)" opacity="0.4" />
      <circle cx="520" cy="100" r="130" fill="url(#wdGoldGlow)" />

      {/* Concentric "clock" rings */}
      <circle cx="520" cy="100" r="50" fill="none" stroke="url(#wdRing)" strokeWidth="1" />
      <circle cx="520" cy="100" r="75" fill="none" stroke="url(#wdRing)" strokeWidth="0.75" />
      <circle cx="520" cy="100" r="100" fill="none" stroke="url(#wdRing)" strokeWidth="0.5" />

      {/* Clock hands */}
      <line
        x1="520"
        y1="100"
        x2="520"
        y2="60"
        stroke="#C9A96E"
        strokeWidth="2"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      <line
        x1="520"
        y1="100"
        x2="550"
        y2="100"
        stroke="#C9A96E"
        strokeWidth="2"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      <circle cx="520" cy="100" r="3.5" fill="#C9A96E" fillOpacity="0.7" />

      {/* Accents */}
      <circle cx="580" cy="150" r="4" fill="#E8B84D" fillOpacity="0.5" />
      <rect
        x="470"
        y="30"
        width="8"
        height="8"
        rx="2"
        fill="#C9A96E"
        fillOpacity="0.4"
        transform="rotate(20 474 34)"
      />
    </Box>
  );
}
