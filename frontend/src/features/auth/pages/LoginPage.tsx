import { useState, type SubmitEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  Divider,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { type UserSend } from '../api';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function LoginPage() {
  const { signIn, status, error } = useAuth();
  const location = useLocation();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';

  if (status === 'authenticated') {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const user = {
        phone_number: phoneNumber.trim(),
        password: password.trim(),
      };
      await signIn(user as UserSend);
    } catch {
      // Error handled by auth context
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePhoneChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow digits
    const value = event.target.value.replace(/\D/g, '');
    setPhoneNumber(value);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#121212',
        p: { xs: 2, sm: 3 },
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            radial-gradient(ellipse 80% 50% at 50% -20%, rgba(201, 169, 110, 0.15), transparent),
            radial-gradient(circle at 20% 80%, rgba(193, 41, 46, 0.08), transparent)
          `,
          pointerEvents: 'none',
        },
      }}
    >
      {/* Decorative accent */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: 'linear-gradient(90deg, transparent, #C9A96E, transparent)',
          opacity: 0.6,
        }}
      />

      <Card
        sx={{
          width: '100%',
          maxWidth: 420,
          position: 'relative',
          zIndex: 1,
          backgroundColor: '#1E1E1E',
          border: '1px solid #333333',
          borderRadius: 14,
          boxShadow: '0 20px 40px rgba(0,0,0,0.5), 0 8px 16px rgba(0,0,0,0.3)',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: 'linear-gradient(90deg, #C9A96E, #D8C194, #C9A96E)',
          },
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={2} component="form" onSubmit={handleSubmit}>
            {/* Logo / Brand */}
            <Stack spacing={0.5} sx={{ mb: 1, alignItems: "center"}}>
              <Typography
                variant="h3"
                sx={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontWeight: 400,
                  letterSpacing: '0.04em',
                  color: '#C9A96E',
                  lineHeight: 1.1,
                }}
              >
                El Corte
              </Typography>
              <Typography variant="body2" sx={{ color: '#A0A0A0', textAlign: 'center' }}>
                Panel de gestión interno
              </Typography>
            </Stack>

            <Divider sx={{ my: 1, borderColor: '#333333' }} />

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

            <TextField
              label="Teléfono"
              value={phoneNumber}
              onChange={handlePhoneChange}
              required
              autoFocus
              fullWidth
              size="small"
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
              required
              fullWidth
              size="small"
              autoComplete="current-password"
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

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={isSubmitting || !phoneNumber.trim() || !password.trim()}
              sx={{
                mt: 1,
                py: 1.5,
                fontSize: '1rem',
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
              {isSubmitting ? 'Ingresando...' : 'Ingresar'}
            </Button>

            <Typography
              variant="caption"
              sx={{
                textAlign: 'center',
                color: '#6E6E6E',
              }}
            >
              ¿Problemas para acceder? Contacta al administrador.
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      {/* Version footer */}
      <Box sx={{ position: 'absolute', bottom: 16, left: 0, right: 0, textAlign: 'center' }}>
        <Typography variant="caption" sx={{ color: '#6E6E6E' }}>
          Barber Shop Scheduler v1.0.0
        </Typography>
      </Box>
    </Box>
  );
}