import { Link } from 'react-router-dom';
import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';

export function NotFoundPage() {
  return (
    <Box sx={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2 }}>
      <Card variant="outlined" sx={{ maxWidth: 420, textAlign: 'center', borderColor: '#333333', backgroundColor: '#1E1E1E' }}>
        <CardContent sx={{ p: 4 }}>
          <Box
            sx={{
              mx: 'auto',
              mb: 3,
              width: 80,
              height: 80,
              borderRadius: '50%',
              backgroundColor: 'rgba(201, 169, 110, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HomeIcon sx={{ fontSize: 40, color: '#C9A96E' }} />
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontWeight: 400,
              letterSpacing: '0.02em',
              color: '#F5F0E8',
              mb: 1,
            }}
          >
            Página no encontrada
          </Typography>
          <Typography variant="body1" sx={{ color: '#A0A0A0', mb: 3 }}>
            Lo sentimos, la página que buscas no existe o ha sido movida.
          </Typography>
          <Button
            component={Link}
            to="/"
            variant="contained"
            startIcon={<HomeIcon fontSize="small" />}
            sx={{
              py: 1,
              px: 4,
              backgroundColor: '#C9A96E',
              color: '#121212',
              '&:hover': {
                backgroundColor: '#D8C194',
              },
            }}
          >
            Volver al inicio
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}