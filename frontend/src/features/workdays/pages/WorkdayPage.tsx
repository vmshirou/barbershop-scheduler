import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  Chip,
  Avatar,
} from '@mui/material';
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
    if (user?.rol === 'BARBER') {
      return data.appointments;
    }
    // For ADMIN: if no barber selected, show all appointments; otherwise filter by selected barber
    if (isAdmin && !selectedBarberId) return data.appointments;
    return data.appointments.filter((a) => a.id_barber === selectedBarberId);
  }, [data, user, isAdmin, selectedBarberId]);

  if (!date) return <Alert severity="error">Fecha inválida</Alert>;
  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return null;

  if (!data.jornada) {
    return (
      <Stack spacing={3}>
        <Card sx={{ p: 3 }}>
          <CardContent>
            <Stack spacing={2} direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <Stack spacing={0.5}>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontWeight: 400,
                    letterSpacing: '0.02em',
                    color: '#F5F0E8',
                  }}
                >
                  {formatDateLabel(date)}
                </Typography>
                <Typography variant="body1" sx={{ color: '#A0A0A0' }}>
                  No hay jornada creada para este día.
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap' }}>
                <Button variant="outlined" startIcon={<ArrowBackIcon fontSize="small" />} onClick={() => navigate('/calendario')}>
                  Volver al calendario
                </Button>
                {isAdmin && (
                  <Button variant="contained" startIcon={<AddIcon fontSize="small" />} onClick={() => setCreateJornadaOpen(true)}>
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
    <Stack spacing={3}>
      {/* Header Card */}
      <Card sx={{ p: 2 }}>
        <CardContent>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' } }}
            spacing={2}
          >
            <Stack spacing={0.5}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontWeight: 400,
                    letterSpacing: '0.02em',
                    color: '#F5F0E8',
                  }}
                >
                  {formatDateLabel(date)}
                </Typography>
                <Chip
                  label="Activa"
                  size="small"
                  color="success"
                  variant="outlined"
                  sx={{
                    borderColor: '#6FCF97',
                    color: '#6FCF97',
                    fontWeight: 500,
                  }}
                />
              </Stack>
              <Typography variant="body1" sx={{ color: '#A0A0A0' }}>
                Jornada {jornada.start_time} – {minutesToTime(jornadaEnd)} ({jornada.duration} min)
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap' }}>
              <Button variant="outlined" startIcon={<ArrowBackIcon fontSize="small" />} onClick={() => navigate('/calendario')}>
                Volver
              </Button>
              {isAdmin && (
                <>
                  <Button variant="outlined" onClick={() => setEditJornadaOpen(true)}>Editar jornada</Button>
                  <Button variant="contained" startIcon={<AddIcon fontSize="small" />} onClick={handleCreateAppointment}>
                    Nuevo turno
                  </Button>
                </>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Barber Selector (Admin only) */}
      {isAdmin && barbers.length > 0 && (
        <Card sx={{ p: 2 }}>
          <CardContent>
            <FormControl size="small" sx={{ minWidth: 260 }}>
              <InputLabel id="jornada-barber" sx={{ color: '#A0A0A0' }}>
                Peluquero
              </InputLabel>
              <Select
                labelId="jornada-barber"
                label="Peluquero"
                value={selectedBarberId}
                onChange={(e) => setSelectedBarberId(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2A2A2A',
                  },
                }}
              >
                {barbers.map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
                      <Avatar sx={{ width: 28, height: 28, fontSize: '0.75rem', backgroundColor: '#C9A96E', color: '#121212' }}>
                        {b.name.charAt(0).toUpperCase()}
                      </Avatar>
                      {b.name}
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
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

      {actionError && (
        <Alert
          severity="error"
          sx={{
            borderRadius: 8,
            backgroundColor: 'rgba(207, 102, 121, 0.15)',
            border: '1px solid rgba(207, 102, 121, 0.3)',
            color: '#E89AA0',
          }}
        >
          {actionError}
        </Alert>
      )}

      {/* Dialogs */}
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
          deleteTarget
            ? '¿Eliminar este turno? Esta acción no se puede deshacer.'
            : ''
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
