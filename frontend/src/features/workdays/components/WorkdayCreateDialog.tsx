import { useEffect, useState, type FormEvent } from 'react';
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
import { ApiError } from '../../../api/client';
import { formatDateLabel } from '../../../utils/date';
import { createWorkday } from '../api';
import AddIcon from '@mui/icons-material/Add';
import ScheduleIcon from '@mui/icons-material/Schedule';

interface WorkdayCreateDialogProps {
  open: boolean;
  datestamp: string;
  onClose: () => void;
  onSaved: () => void;
}

export function WorkdayCreateDialog({ open, datestamp, onClose, onSaved }: WorkdayCreateDialogProps) {
  const [startTime, setStartTime] = useState('09:00');
  const [hours, setHours] = useState('8');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStartTime('09:00');
    setHours('8');
    setTouched(false);
    setServerError(null);
  }, [open]);

  const durationMinutes = Math.round(Number(hours) * 60);
  const durationError =
    Number.isFinite(durationMinutes) && durationMinutes > 0
      ? null
      : 'Ingresá una duración mayor a 0.';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (durationError) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await createWorkday({
        datestamp,
        start_time: startTime,
        duration: durationMinutes,
      });
      onSaved();
      onClose();
    } catch (err) {
      setServerError(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : 'No se pudo crear la jornada',
      );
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
              <AddIcon sx={{ fontSize: 20, color: '#C9A96E' }} />
            </Box>
            <Typography variant="h6" sx={{ fontFamily: "'Bebas Neue', sans-serif", fontWeight: 400 }}>
              Nueva jornada
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Stack spacing={2.5}>
            <Typography variant="body2" sx={{ color: '#A0A0A0' }}>
              {formatDateLabel(datestamp)}
            </Typography>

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
              error={touched && !!durationError}
              helperText={touched ? durationError : 'Se guarda en minutos internamente'}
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
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #333333', gap: 1 }}>
          <Button onClick={onClose} disabled={submitting} variant="outlined" sx={{ borderColor: '#333333', color: '#F5F0E8' }}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting || !!durationError}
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
            {submitting ? 'Creando...' : 'Crear jornada'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}