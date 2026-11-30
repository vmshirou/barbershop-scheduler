import { useEffect, useState, type SubmitEvent } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Avatar,
  Box,
  Typography
} from '@mui/material';
import { ApiError } from '../../../api/client';
import { createClient, updateClient } from '../api';
import type { Client } from '../../../types/domain';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';

interface ClientFormProps {
  open: boolean;
  initial?: Client | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ClientForm({ open, initial, onClose, onSaved }: ClientFormProps) {
  const [name, setName] = useState('');
  const [phone_number, setPhoneNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setPhoneNumber(initial?.phone_number ?? '');
    setNotes(initial?.notes ?? '');
    setTouched(false);
    setServerError(null);
  }, [open, initial]);

  const handlePhoneChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value.replace(/\D/g, '');
    setPhoneNumber(value);
  };

  const errors = {
    name: name.trim() ? null : 'El nombre es obligatorio',
    telefono: phone_number.trim() ? null : 'El teléfono es obligatorio',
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
        phone_number: phone_number.trim(),
        notes: notes.trim(),
      };

      if (initial) {
        await updateClient(initial.id, payload);
      } else {
        await createClient(payload);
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
                <PersonIcon sx={{ fontSize: 20, color: '#C9A96E' }} />
              )}
            </Box>
            <Typography
              variant="h6"
              sx={{ fontFamily: "'Bebas Neue', sans-serif", fontWeight: 400 }}
            >
              {initial ? 'Editar cliente' : 'Nuevo cliente'}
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

            <TextField
              label="Teléfono"
              value={phone_number}
              onChange={handlePhoneChange}
              error={touched && !!errors.telefono}
              helperText={touched ? errors.telefono : ' '}
              required
              fullWidth
              slotProps={{
                htmlInput: {
                   maxLength: 15,
                  autoComplete: 'tel',
                  inputMode: 'numeric',
                }
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#2A2A2A',
                },
              }}
            />

            <TextField
              label="Notas"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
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