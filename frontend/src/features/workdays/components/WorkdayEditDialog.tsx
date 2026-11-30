import { useEffect, useMemo, useState, type SubmitEvent } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  Box,
} from '@mui/material';
import type { Appointment, Service, Workday } from '../../../types/domain';
import { updateWorkday } from '../api';
import { validateWorkdayChange } from '../utils/validateWorkdayChange';
import ScheduleIcon from '@mui/icons-material/Schedule';
import EditIcon from '@mui/icons-material/Edit';

interface WorkdayEditDialogProps {
  open: boolean;
  jornada: Workday;
  appointments: Appointment[];
  services: Service[];
  onClose: () => void;
  onSaved: () => void;
}

export function WorkdayEditDialog({
  open, jornada, appointments, services, onClose, onSaved,
}: WorkdayEditDialogProps) {
  const [startTime, setStartTime] = useState(jornada.start_time);
  const [hours, setHours] = useState(String(jornada.duration / 60));
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStartTime(jornada.start_time);
    setHours(String(jornada.duration / 60));
    setTouched(false);
    setServerError(null);
  }, [open, jornada]);

  const durationMinutes = Math.round(Number(hours) * 60);

  const validationError = useMemo(() => {
    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
      return 'Ingresá una duración mayor a 0.';
    }
    return validateWorkdayChange({
      newStartTime: startTime,
      newDuration: durationMinutes,
      appointments,
      services,
    });
  }, [startTime, durationMinutes, appointments, services]);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (validationError) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await updateWorkday(Number(jornada.id), {
        datestamp: jornada.datestamp,
        start_time: startTime,
        duration: durationMinutes,
      });
      onSaved();
      onClose();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'No se pudo actualizar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" sx={{ '& .MuiDialog-paper': { borderRadius: 14 } }}>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle sx={{ px: 3, py: 2, borderBottom: '1px solid #333333' }}>
          <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
            <Box sx={{ p: 1, backgroundColor: 'rgba(201, 169, 110, 0.15)', borderRadius: 8 }}>
              <EditIcon sx={{ fontSize: 20, color: '#C9A96E' }} />
            </Box>
            <Typography variant="h6" sx={{ fontFamily: "'Bebas Neue', sans-serif", fontWeight: 400 }}>
              Editar jornada
            </Typography>
          </Stack>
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

            <TextField
              label="Hora de inicio"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <ScheduleIcon sx={{ color: '#A0A0A0', mr: 1 }} />
                    </InputAdornment>
                  ),
                },
              }}
              required
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#2A2A2A',
                },
              }}
            />

            <TextField
              label="Duración"
              type="number"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              slotProps={{
                input: {
                  endAdornment: <InputAdornment position="end">hs</InputAdornment>,
                },
                htmlInput: {
                  step: 0.5,
                  min: 0.5,
                }
              }}
              required
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#2A2A2A',
                },
              }}
            />

            {touched && validationError && (
              <Alert
                severity="warning"
                sx={{
                  borderRadius: 8,
                  backgroundColor: 'rgba(232, 184, 77, 0.15)',
                  border: '1px solid rgba(232, 184, 77, 0.3)',
                  color: '#F0D17A',
                }}
              >
                {validationError}
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #333333', gap: 1 }}>
          <Button onClick={onClose} disabled={submitting} variant="outlined" sx={{ borderColor: '#333333', color: '#F5F0E8' }}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting || !!validationError}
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