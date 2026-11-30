import { useEffect, useMemo, useState, type SubmitEvent } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Avatar,
  Box,
} from '@mui/material';
import type {
  Appointment, Client, Service, User, Workday,
} from '../../../types/domain';
import { createAppointment, updateAppointment } from '../api';
import { findConflict } from '../utils/overlap';

interface AppointmentFormProps {
  open: boolean;
  jornada: Workday;
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  barbers: User[];
  initial?: Appointment | null;
  defaultBarberId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export function AppointmentForm({
  open,
  jornada,
  appointments,
  clients,
  services,
  barbers,
  initial,
  defaultBarberId,
  onClose,
  onSaved,
}: AppointmentFormProps) {
  const [clientId, setClientId] = useState<number | ''>('');
  const [serviceId, setServiceId] = useState<number | ''>('');
  const [barberId, setBarberId] = useState<number | ''>('');
  const [startTime, setStartTime] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setClientId(initial ? Number(initial.id_client) : '');
    setServiceId(initial ? Number(initial.id_service) : '');
    const defaultBarber = defaultBarberId ? Number(defaultBarberId) : (barbers[0] ? Number(barbers[0].id) : '');
    setBarberId(initial ? Number(initial.id_barber) : defaultBarber);
    setStartTime(initial?.start_time ?? jornada.start_time);
    setNotes(initial?.notes ?? '');
    setServerError(null);
  }, [open, initial, defaultBarberId, barbers, jornada.start_time]);

  const serviceDuration = useMemo(
    () => services.find((s) => s.id === serviceId)?.duration ?? 0,
    [services, serviceId],
  );

  const conflict = useMemo(() => findConflict({
    startTime,
    serviceDuration,
    jornada,
    barberId: barberId as string,
    appointments,
    services,
    excludeAppointmentId: initial?.id,
  }), [startTime, serviceDuration, jornada, barberId, appointments, services, initial?.id]);

  const canSubmit =
    clientId !== '' && serviceId !== '' && barberId !== '' && !!startTime && !conflict;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setServerError(null);
    try {
      const payload = {
        id_client: Number(clientId),
        id_service: Number(serviceId),
        id_barber: Number(barberId),
        id_workday: Number(jornada.id),
        start_time: startTime,
        notes: notes.trim(),
      };

      if (initial) {
        await updateAppointment(Number(initial.id), payload);
      } else {
        await createAppointment(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedClient = clients.find((c) => c.id === clientId);
  const selectedService = services.find((s) => s.id === serviceId);
  const selectedBarber = barbers.find((b) => b.id === barberId);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 14,
          padding: 0,
        },
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle sx={{ px: 3, py: 2, borderBottom: '1px solid #333333' }}>
          {initial ? 'Editar turno' : 'Nuevo turno'}
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Stack spacing={2.5}>
            {serverError && (
              <Alert
                severity="error"
                sx={{
                  borderRadius: 8,
                  backgroundColor: 'rgba(207, 102, 121, 0.15)',
                  border: '1px solid rgba(207, 102, 121, 0.3)',
                  color: '#E89AA0',
                }}
              >
                {serverError}
              </Alert>
            )}

            {/* Client Selector */}
            <FormControl fullWidth required>
              <InputLabel id="appt-client" sx={{ color: '#A0A0A0' }}>Cliente</InputLabel>
              <Select
                labelId="appt-client"
                label="Cliente"
                value={clientId}
                onChange={(e) => setClientId(Number(e.target.value))}
                renderValue={(value) => {
                  const client = clients.find((c) => c.id === String(value));
                  return client ? client.name : '';
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2A2A2A',
                  },
                }}
              >
                {clients.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          fontSize: '0.75rem',
                          backgroundColor: '#C9A96E',
                          color: '#121212',
                        }}
                      >
                        {c.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                          {c.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#A0A0A0' }}>
                          {c.phone_number}
                        </Typography>
                      </Box>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedClient && (
              <Box
                sx={{
                  p: 1.5,
                  backgroundColor: 'rgba(201, 169, 110, 0.08)',
                  border: '1px solid rgba(201, 169, 110, 0.2)',
                  borderRadius: 8,
                }}
              >
                <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
                  <Typography variant="caption" sx={{ color: '#C9A96E', fontWeight: 600, textTransform: 'uppercase' }}>
                    Cliente seleccionado
                  </Typography>
                  <Avatar
                    sx={{
                      width: 28,
                      height: 28,
                      fontSize: '0.7rem',
                      backgroundColor: '#C9A96E',
                      color: '#121212',
                    }}
                  >
                    {selectedClient.name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="body2" sx={{ color: '#F5F0E8' }}>
                    {selectedClient.name} — {selectedClient.phone_number}
                  </Typography>
                </Stack>
              </Box>
            )}

            {/* Service Selector */}
            <FormControl fullWidth required>
              <InputLabel id="appt-service" sx={{ color: '#A0A0A0' }}>Servicio</InputLabel>
              <Select
                labelId="appt-service"
                label="Servicio"
                value={serviceId}
                onChange={(e) => setServiceId(Number(e.target.value))}
                renderValue={(value) => {
                  const service = services.find((s) => s.id === String(value));
                  return service ? service.name : '';
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2A2A2A',
                  },
                }}
              >
                {services.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
                      <Box sx={{ p: 1, backgroundColor: 'rgba(201, 169, 110, 0.15)', borderRadius: 6 }}>
                        <ContentCutIcon sx={{ fontSize: 18, color: '#C9A96E' }} />
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                          {s.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#A0A0A0' }}>
                          {s.duration} min · ${s.price}
                        </Typography>
                      </Box>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedService && (
              <Box
                sx={{
                  p: 1.5,
                  backgroundColor: 'rgba(111, 207, 151, 0.08)',
                  border: '1px solid rgba(111, 207, 151, 0.2)',
                  borderRadius: 8,
                }}
              >
                <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', alignItems: "center"}}>
                  <Stack direction="row" spacing={0.5} sx={{alignItems: "center"}}>
                    <AccessTimeIcon sx={{ fontSize: 18, color: '#6FCF97' }} />
                    <Typography variant="body2" sx={{ color: '#F5F0E8' }}>
                      Duración: <strong>{selectedService.duration} min</strong>
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} sx={{alignItems: "center"}}>
                    <Typography variant="body2" sx={{ color: '#F5F0E8' }}>
                      Precio: <strong>${selectedService.price}</strong>
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            )}

            {/* Barber Selector */}
            <FormControl fullWidth required>
              <InputLabel id="appt-barber" sx={{ color: '#A0A0A0' }}>Peluquero</InputLabel>
              <Select
                labelId="appt-barber"
                label="Peluquero"
                value={barberId}
                onChange={(e) => setBarberId(Number(e.target.value))}
                renderValue={(value) => {
                  const barber = barbers.find((b) => b.id === String(value));
                  return barber ? barber.name : '';
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2A2A2A',
                  },
                }}
              >
                {barbers.map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          fontSize: '0.75rem',
                          backgroundColor: '#C9A96E',
                          color: '#121212',
                        }}
                      >
                        {b.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                        {b.name}
                      </Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Start Time */}
            <TextField
              label="Hora de inicio"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              fullWidth
              slotProps={{
                inputLabel: { shrink: true },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#2A2A2A',
                },
              }}
            />

            {/* Conflict Warning */}
            {conflict && (
              <Alert
                severity="warning"
                sx={{
                  borderRadius: 8,
                  backgroundColor: 'rgba(232, 184, 77, 0.15)',
                  border: '1px solid rgba(232, 184, 77, 0.3)',
                  color: '#F0D17A',
                }}
              >
                <Stack direction="row" spacing={1} sx={{alignItems: "flex-start"}}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>⚠ Conflicto de horario</Typography>
                  <Typography variant="body2">{conflict.message}</Typography>
                </Stack>
              </Alert>
            )}

            {/* Notes */}
            <TextField
              label="Notas"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              multiline
              minRows={3}
              fullWidth
              placeholder="Notas adicionales (opcional)"
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#2A2A2A',
                },
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #333333', gap: 1 }}>
          <Button
            onClick={onClose}
            disabled={submitting}
            variant="outlined"
            sx={{ borderColor: '#333333', color: '#F5F0E8' }}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting || !canSubmit}
            sx={{
              py: 1,
              px: 3,
              backgroundColor: '#C9A96E',
              color: '#121212',
              '&:hover': {
                backgroundColor: '#D8C194',
              },
              '&:disabled': {
                backgroundColor: 'rgba(201, 169, 110, 0.5)',
                color: 'rgba(18, 18, 18, 0.7)',
              },
            }}
          >
            {submitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// Import icons
import ContentCutIcon from '@mui/icons-material/ContentCut';
import AccessTimeIcon from '@mui/icons-material/AccessTime';