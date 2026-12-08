import { useMemo } from 'react';
import {
  Stack,
  Typography,
  Card,
  CardContent,
  Grid,
  Box,
  Avatar,
  alpha,
} from '@mui/material';
import { keyframes } from '@emotion/react';
import { useAuth } from '../features/auth/hooks/useAuth';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonIcon from '@mui/icons-material/Person';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded';
import type { SvgIconComponent } from '@mui/icons-material';

type Stat = {
  label: string;
  value: string;
  icon: SvgIconComponent;
  color: string;
};

/* ---------------------------------- Anim ---------------------------------- */

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const pulseGlow = keyframes`
  0%, 100% { opacity: 0.45; transform: scale(1); }
  50%      { opacity: 0.75; transform: scale(1.06); }
`;

const getGreeting = (hour: number) => {
  if (hour < 12) return 'Buenos días';
  if (hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
};

/* -------------------------------- Hero Art -------------------------------- */

function HeroArt() {
  return (
    <Box
      component="svg"
      viewBox="0 0 800 320"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <radialGradient id="heroGoldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="heroRedGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C1292E" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#C1292E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="heroRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.03" />
        </linearGradient>
        <pattern id="heroDots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="#C9A96E" fillOpacity="0.16" />
        </pattern>
      </defs>

      <rect width="800" height="320" fill="url(#heroDots)" opacity="0.45" />

      <circle cx="640" cy="90" r="200" fill="url(#heroGoldGlow)" />
      <circle cx="720" cy="260" r="150" fill="url(#heroRedGlow)" />

      <circle cx="640" cy="90" r="70" fill="none" stroke="url(#heroRing)" strokeWidth="1" />
      <circle cx="640" cy="90" r="110" fill="none" stroke="url(#heroRing)" strokeWidth="1" />
      <circle cx="640" cy="90" r="150" fill="none" stroke="url(#heroRing)" strokeWidth="0.75" />
      <circle cx="640" cy="90" r="190" fill="none" stroke="url(#heroRing)" strokeWidth="0.5" />

      <rect x="700" y="40" width="10" height="10" rx="2" fill="#C9A96E" fillOpacity="0.5" transform="rotate(25 705 45)" />
      <rect x="760" y="200" width="8" height="8" rx="2" fill="#E8B84D" fillOpacity="0.5" transform="rotate(-15 764 204)" />
      <circle cx="560" cy="250" r="5" fill="#C1292E" fillOpacity="0.5" />
      <path d="M 700 160 L 720 160 L 710 140 Z" fill="#C9A96E" fillOpacity="0.35" />
    </Box>
  );
}

/* -------------------------------- HomePage -------------------------------- */

export function HomePage() {
  const { user } = useAuth();
  const isAdmin = user?.rol === 'ADMIN';

  const { greeting, dateLabel } = useMemo(() => {
    const now = new Date();
    return {
      greeting: getGreeting(now.getHours()),
      dateLabel: now.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    };
  }, []);

  const stats: Stat[] = [
    {
      label: 'Tu rol',
      value: isAdmin ? 'Administrador' : 'Peluquero',
      icon: isAdmin ? AdminPanelSettingsIcon : PersonIcon,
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
    {
      label: 'Ver Calendario',
      description: 'Gestiona jornadas y turnos',
      icon: CalendarMonthIcon,
      path: '/calendario',
      color: '#C9A96E',
    },
    {
      label: 'Clientes',
      description: 'Administra la base de clientes',
      icon: PeopleIcon,
      path: '/admin/clientes',
      color: '#6FCF97',
      adminOnly: true,
    },
    {
      label: 'Reportes',
      description: 'Estadísticas e insights',
      icon: AssessmentIcon,
      path: '/admin/reportes',
      color: '#E8B84D',
      adminOnly: true,
    },
  ].filter((a) => !a.adminOnly || isAdmin);

  return (
    <Stack spacing={3}>
      {/* -------------------------------- HERO -------------------------------- */}
      <Card
        variant="outlined"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderColor: alpha('#C9A96E', 0.25),
          background:
            'linear-gradient(135deg, rgba(201,169,110,0.08) 0%, transparent 65%)',
          animation: `${fadeInUp} 600ms cubic-bezier(0.4, 0, 0.2, 1) both`,
        }}
      >
        <HeroArt />
        <CardContent sx={{ position: 'relative', zIndex: 1, p: { xs: 3, sm: 4 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 2.5, sm: 3 }}
            sx={{ alignItems: { xs: 'flex-start', sm: 'center' } }}
          >
            {/* Avatar con halo pulsante */}
            <Box sx={{ position: 'relative', flexShrink: 0 }}>
              <Box
                sx={{
                  position: 'absolute',
                  inset: -6,
                  borderRadius: '50%',
                  background:
                    'conic-gradient(from 0deg, #C9A96E, #C1292E, #E8B84D, #C9A96E)',
                  filter: 'blur(10px)',
                  animation: `${pulseGlow} 4s ease-in-out infinite`,
                }}
              />
              <Avatar
                sx={{
                  width: 72,
                  height: 72,
                  position: 'relative',
                  backgroundColor: 'rgba(20,20,20,0.85)',
                  border: `1.5px solid ${alpha('#C9A96E', 0.6)}`,
                }}
              >
                <ContentCutIcon sx={{ fontSize: 36, color: '#C9A96E' }} />
              </Avatar>
            </Box>

            {/* Copy */}
            <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <CalendarTodayRoundedIcon sx={{ fontSize: 14, color: '#C9A96E' }} />
                <Typography
                  variant="caption"
                  sx={{
                    color: '#C9A96E',
                    textTransform: 'capitalize',
                    letterSpacing: '0.06em',
                    fontWeight: 500,
                  }}
                >
                  {dateLabel}
                </Typography>
              </Stack>

              <Typography
                variant="h3"
                sx={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontWeight: 400,
                  letterSpacing: '0.02em',
                  lineHeight: 1.05,
                  background:
                    'linear-gradient(135deg, #F5F0E8 0%, #C9A96E 120%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {greeting}, {user?.name}
              </Typography>

              <Typography variant="body1" sx={{ color: '#A0A0A0', maxWidth: 560 }}>
                Bienvenido a{' '}
                <Box component="strong" sx={{ color: '#F5F0E8', fontWeight: 600 }}>
                  Agenda El Corte
                </Box>
                , tu panel de gestión interno.
              </Typography>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* -------------------------------- STATS ------------------------------- */}
      <Grid container spacing={2}>
        {stats.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6 }} key={stat.label}>
            <Card
              variant="outlined"
              sx={{
                position: 'relative',
                overflow: 'hidden',
                borderColor: '#333333',
                height: '100%',
                transition: 'all 350ms cubic-bezier(0.4, 0, 0.2, 1)',
                animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) ${
                  index * 100 + 100
                }ms both`,
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 2,
                  background: `linear-gradient(90deg, transparent, ${stat.color}, transparent)`,
                  opacity: 0,
                  transition: 'opacity 350ms ease',
                },
                '&:hover': {
                  borderColor: alpha(stat.color, 0.5),
                  backgroundColor: alpha(stat.color, 0.03),
                  transform: 'translateY(-3px)',
                  boxShadow: `0 12px 32px ${alpha(stat.color, 0.18)}`,
                },
                '&:hover::before': { opacity: 1 },
                '&:hover .stat-avatar': {
                  backgroundColor: alpha(stat.color, 0.22),
                  transform: 'scale(1.06) rotate(-3deg)',
                },
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                  <Avatar
                    className="stat-avatar"
                    sx={{
                      width: 56,
                      height: 56,
                      backgroundColor: alpha(stat.color, 0.14),
                      color: stat.color,
                      transition: 'all 350ms cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    <stat.icon sx={{ fontSize: 26 }} />
                  </Avatar>
                  <Stack spacing={0.25}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: '#A0A0A0',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        fontSize: 11,
                        fontWeight: 500,
                      }}
                    >
                      {stat.label}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 600, color: '#F5F0E8', lineHeight: 1.2 }}
                    >
                      {stat.value}
                    </Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* ---------------------------- QUICK ACTIONS --------------------------- */}
      <Card
        variant="outlined"
        sx={{
          borderColor: '#333333',
          animation: `${fadeInUp} 500ms cubic-bezier(0.4, 0, 0.2, 1) 300ms both`,
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontWeight: 400,
              letterSpacing: '0.04em',
              color: '#F5F0E8',
              mb: 2.5,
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
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    p: 2.5,
                    borderRadius: 3,
                    border: '1px solid #333333',
                    textDecoration: 'none',
                    color: 'inherit',
                    height: '100%',
                    overflow: 'hidden',
                    transition: 'all 350ms cubic-bezier(0.4, 0, 0.2, 1)',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      inset: 0,
                      background: `radial-gradient(circle at top right, ${alpha(
                        action.color,
                        0.14,
                      )}, transparent 65%)`,
                      opacity: 0,
                      transition: 'opacity 350ms ease',
                      pointerEvents: 'none',
                    },
                    '&:hover': {
                      borderColor: alpha(action.color, 0.5),
                      transform: 'translateY(-4px)',
                      boxShadow: `0 16px 36px ${alpha(action.color, 0.22)}`,
                    },
                    '&:hover::after': { opacity: 1 },
                    '&:hover .action-arrow': {
                      transform: 'translateX(4px)',
                      opacity: 1,
                    },
                    '&:hover .action-icon': {
                      transform: 'scale(1.1) rotate(-6deg)',
                      backgroundColor: alpha(action.color, 0.22),
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      mb: 2,
                    }}
                  >
                    <Box
                      className="action-icon"
                      sx={{
                        p: 1.25,
                        borderRadius: 2.5,
                        backgroundColor: alpha(action.color, 0.14),
                        color: action.color,
                        display: 'inline-flex',
                        transition: 'all 350ms cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      <action.icon sx={{ fontSize: 22 }} />
                    </Box>

                    <ArrowForwardRoundedIcon
                      className="action-arrow"
                      sx={{
                        fontSize: 20,
                        color: action.color,
                        opacity: 0.4,
                        transition: 'all 350ms cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    />
                  </Box>

                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 600, color: '#F5F0E8', mb: 0.5 }}
                  >
                    {action.label}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#A0A0A0', lineHeight: 1.5 }}>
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
