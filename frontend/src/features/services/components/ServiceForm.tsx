import { useEffect, useState, type SubmitEvent } from 'react';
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
  Box,
  Typography
} from '@mui/material';
import { ApiError } from '../../../api/client';
import { createService, updateService } from '../api';
import type { Service } from '../../../types/domain';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import EditIcon from '@mui/icons-material/Edit';

interface ServiceFormProps {
  open: boolean;
  initial?: Service | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ServiceForm({ open, initial, onClose, onSaved }: ServiceFormProps) {
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('30');
  const [price, setPrice] = useState('0');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setDuration(String(initial?.duration ?? 30));
    setPrice(String(initial?.price ?? 0));
    setTouched(false);
    setServerError(null);
  }, [open, initial]);

  const durationNumber = Number(duration);
  const priceNumber = Number(price);

  const errors = {
    name: name.trim() ? null : 'El nombre es obligatorio',
    duration:
      Number.isFinite(durationNumber) && durationNumber > 0
        ? null
        : 'La duración debe ser mayor a 0',
    price:
      Number.isFinite(priceNumber) && priceNumber >= 0
        ? null
        : 'El precio no puede ser negativo',
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (hasErrors) return;

    setSubmitting(true);
    setServerError(null);

    try {
      const payload = {
        name: name.trim(),
        duration: durationNumber,
        price: priceNumber,
      };

      if (initial) {
        await updateService(initial.id, payload);
      } else {
        await createService(payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setServerError(err.message);
      } else {
        setServerError(err instanceof Error ? err.message : 'No se pudo guardar');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      sx={{ '& .MuiDialog-paper': { borderRadius: 14 } }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle sx={{ px: 3, py: 2, borderBottom: '1px solid #333333' }}>
          <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
            <Box
              sx={{
                p: 1,
                backgroundColor: 'rgba(201, 169, 110, 0.15)',
                borderRadius: 8,
              }}
            >
              {initial ? (
                <EditIcon sx={{ fontSize: 20, color: '#C9A96E' }} />
              ) : (
                <ContentCutIcon sx={{ fontSize: 20, color: '#C9A96E' }} />
              )}
            </Box>
            <Typography
              variant="h6"
              sx={{ fontFamily: "'Bebas Neue', sans-serif", fontWeight: 400 }}
            >
              {initial ? 'Editar servicio' : 'Nuevo servicio'}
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
              label="Nombre"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={touched && !!errors.name}
              helperText={touched ? errors.name : ' '}
              required
              autoFocus
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#2A2A2A',
                },
              }}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Duración"
                type="number"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                error={touched && !!errors.duration}
                helperText={touched ? errors.duration : ' '}
                slotProps={{
                  input: {
                    endAdornment: <InputAdornment position="end">min</InputAdornment>,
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
                label="Precio"
                type="number"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                error={touched && !!errors.price}
                helperText={touched ? errors.price : ' '}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">$</InputAdornment>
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
            </Stack>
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
            disabled={submitting || hasErrors}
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