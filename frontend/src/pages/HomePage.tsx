import { Stack, Typography, Card, CardContent, Grid, Box, Avatar } from '@mui/material';
import { useAuth } from '../features/auth/hooks/useAuth';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonIcon from '@mui/icons-material/Person';
import type { SvgIconComponent } from '@mui/icons-material';

type Stat = {
  label: string;
  value: string;
  icon: SvgIconComponent;
  color: string;
};

export function HomePage() {
  const { user } = useAuth();
  const isAdmin = user?.rol === 'ADMIN';

  const stats: Stat[] = [
    {
      label: 'Tu rol',
      value: isAdmin ? 'Administrador' : 'Peluquero',
      icon: isAdmin ? AdminPanelSettingsIcon : PersonIcon, // componentes, NO JSX
      color: isAdmin ? '#C1292E' : '#C9A96E',
    },
    {
      label: 'Acceso',
      value: 'Panel interno',
      icon: ContentCutIcon,
      color: '#6FCF97',
    },
  ];

  const quickActions = [
    { label: 'Ver Calendario', description: 'Gestiona jornadas y turnos', icon: CalendarMonthIcon, path: '/calendario', color: '#C9A96E' },
    { label: 'Clientes', description: 'Administra la base de clientes', icon: PeopleIcon, path: '/admin/clientes', color: '#6FCF97', adminOnly: true },
    { label: 'Reportes', description: 'Estadísticas e insights', icon: AssessmentIcon, path: '/admin/reportes', color: '#E8B84D', adminOnly: true },
  ];

  return (
    <Stack spacing={3}>
      <Card variant="outlined" sx={{ p: 3, borderColor: '#333333' }}>
        <CardContent>
          <Stack spacing={1} direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Box sx={{ p: 1.5, backgroundColor: 'rgba(201, 169, 110, 0.15)', borderRadius: 12 }}>
              <ContentCutIcon sx={{ fontSize: 36, color: '#C9A96E' }} />
            </Box>
            <Stack>
              <Typography
                variant="h3"
                sx={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontWeight: 400,
                  letterSpacing: '0.02em',
                  color: '#F5F0E8',
                }}
              >
                Hola, {user?.name}
              </Typography>
              <Typography variant="body1" sx={{ color: '#A0A0A0' }}>
                Bienvenido a <strong>Agenda El Corte</strong>, tu panel de gestión interno.
              </Typography>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        {stats.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6 }} key={index}>
            <Card variant="outlined" sx={{ p: 2, borderColor: '#333333', height: '100%' }}>
              <CardContent>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                  <Avatar sx={{ width: 56, height: 56, backgroundColor: `${stat.color}20` }}>
                    <stat.icon sx={{ fontSize: 24, color: stat.color }} />
                  </Avatar>
                  <Stack>
                    <Typography variant="caption" sx={{ color: '#A0A0A0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {stat.label}
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#F5F0E8' }}>
                      {stat.value}
                    </Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card variant="outlined" sx={{ p: 3, borderColor: '#333333' }}>
        <CardContent>
          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontWeight: 400,
              letterSpacing: '0.02em',
              color: '#F5F0E8',
              mb: 2,
            }}
          >
            Accesos rápidos
          </Typography>
          <Grid container spacing={2}>
            {quickActions.map((action) => (
              <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={action.label}>
                <Box
                  component="a"
                  href={action.path}
                  sx={{
                    p: 2,
                    border: '1px solid #333333',
                    borderRadius: 10,
                    textDecoration: 'none',
                    color: 'inherit',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    transition: 'all 200ms ease',
                    '&:hover': {
                      borderColor: action.color,
                      backgroundColor: `${action.color}10`,
                      transform: 'translateY(-2px)',
                      boxShadow: `0 8px 24px ${action.color}20`,
                    },
                  }}
                >
                  <Box
                    sx={{
                      p: 1,
                      backgroundColor: `${action.color}20`,
                      borderRadius: 10,
                      display: 'inline-flex',
                      mb: 1.5,
                    }}
                  >
                    <action.icon sx={{ fontSize: 24, color: action.color }} />
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#F5F0E8', mb: 0.5 }}>
                    {action.label}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#A0A0A0' }}>
                    {action.description}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  );
}