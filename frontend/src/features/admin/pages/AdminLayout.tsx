import { Box, Typography, Stack } from '@mui/material';
import { Outlet } from 'react-router-dom';

export function AdminLayout() {
  return (
    <Stack spacing={3}>
      <Box sx={{ px: 1 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontWeight: 400,
            letterSpacing: '0.02em',
            color: '#F5F0E8',
          }}
        >
          Administración
        </Typography>
        <Typography variant="body1" sx={{ color: '#A0A0A0', mt: 0.5 }}>
          Gestión de clientes, servicios, usuarios y reportes
        </Typography>
      </Box>
      <Outlet />
    </Stack>
  );
}