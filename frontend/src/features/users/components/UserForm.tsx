import { useEffect, useState, type SubmitEvent } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Box,
  Typography,
  InputAdornment,
} from '@mui/material';
import { ApiError } from '../../../api/client';
import { createUser, updateUser } from '../api';
import type { User, UserRole } from '../../../types/domain';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import IconButton from '@mui/material/IconButton';

interface UserFormProps {
  open: boolean;
  initial?: User | null;
  onClose: () => void;
  onSaved: () => void;
}

export function UserForm({ open, initial, onClose, onSaved }: UserFormProps) {
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState<UserRole>('BARBER');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setPhoneNumber(initial?.phone_number ?? '');
    setRole(initial?.rol ?? 'BARBER');
    setPassword('');
    setTouched(false);
    setServerError(null);
  }, [open, initial]);

  const handlePhoneChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value.replace(/\D/g, '');
    setPhoneNumber(value);
  };

  const isEditing = !!initial;

  const errors = {
    name: name.trim() ? null : 'El nombre es obligatorio',
    phoneNumber: phoneNumber.trim() ? null : 'El teléfono es obligatorio',
    password: isEditing ? null : (password.trim() ? null : 'La contraseña es obligatoria'),
    minPassword: password.trim().length >= 8 ? null : 'La contraseña debe tener mínimo 8 caracteres',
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
        phone_number: phoneNumber.trim(),
        password: password.trim(),
        rol: role,
      };

      if (initial) {
        await updateUser(initial.id, payload);
      } else {
        await createUser(payload);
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
              {initial ? 'Editar usuario' : 'Nuevo usuario'}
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
              value={phoneNumber}
              onChange={handlePhoneChange}
              error={touched && !!errors.phoneNumber}
              helperText={touched ? errors.phoneNumber : 'Con este número inicia sesión'}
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
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={touched && (!!errors.password || !!errors.minPassword)}
              helperText={
                touched
                  ? errors.password
                  : errors.minPassword
                  ? errors.minPassword
                  : isEditing
                  ? 'Deja en blanco para mantener la actual'
                  : 'Mínimo 8 caracteres'
              }
              required={!isEditing}
              fullWidth
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{ color: '#A0A0A0' }}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      >
                        {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#2A2A2A',
                },
              }}
            />

            <FormControl fullWidth>
              <InputLabel id="user-role-label" sx={{ color: '#A0A0A0' }}>
                Rol
              </InputLabel>
              <Select
                labelId="user-role-label"
                label="Rol"
                value={role}
                onChange={(event) => setRole(event.target.value as UserRole)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2A2A2A',
                  },
                }}
              >
                <MenuItem value="BARBER">
                  <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
                    <PersonIcon sx={{ fontSize: 18, color: '#C9A96E' }} />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>Peluquero</Typography>
                  </Stack>
                </MenuItem>
                <MenuItem value="ADMIN">
                  <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
                    <AdminPanelSettingsIcon sx={{ fontSize: 18, color: '#C1292E' }} />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>Administrador</Typography>
                  </Stack>
                </MenuItem>
              </Select>
              <FormHelperText sx={{ color: '#A0A0A0' }}>
                Los peluqueros solo verán su propia agenda.
              </FormHelperText>
            </FormControl>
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