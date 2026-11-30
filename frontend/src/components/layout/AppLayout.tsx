import { Box, AppBar, Toolbar, Typography, IconButton, Avatar, Tooltip, Menu, MenuItem, Stack, Divider } from '@mui/material';
import { Outlet, useNavigate } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { Sidebar } from './Sidebar';
import { useState } from 'react';

export function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSignOut = () => {
    handleMenuClose();
    signOut();
    navigate('/login', { replace: true });
  };

  const handleProfile = () => {
    handleMenuClose();
    // Navigate to profile page if exists
  };

  const handleSettings = () => {
    handleMenuClose();
    // Navigate to settings page if exists
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#121212' }}>
      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        variant="temporary"
      />

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top App Bar */}
        <AppBar elevation={0} sx={{ zIndex: 1100 }}>
          <Toolbar>
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setSidebarOpen(true)}
              sx={{ mr: 1.5, color: '#F5F0E8' }}
              aria-label="Abrir menú"
            >
              <MenuIcon />
            </IconButton>

            <Typography
              variant="h6"
              sx={{
                flexGrow: 1,
                fontFamily: "'Bebas Neue', sans-serif",
                fontWeight: 400,
                letterSpacing: '0.04em',
                color: '#C9A96E',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Agenda El Corte
            </Typography>

            {/* User Menu */}
            <Tooltip title="Opciones de usuario">
              <IconButton
                onClick={handleMenuOpen}
                sx={{ ml: 1, color: '#F5F0E8' }}
              >
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    backgroundColor: '#C9A96E',
                    color: '#121212',
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase() ?? 'U'}
                </Avatar>
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        {/* User Dropdown Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          sx={{
            '& .MuiPaper-root': {
              backgroundColor: '#1E1E1E',
              border: '1px solid #333333',
              borderRadius: 10,
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid #333333' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#F5F0E8' }}>
              {user?.name}
            </Typography>
            <Typography variant="caption" sx={{ color: '#A0A0A0' }}>
              {user?.rol === 'ADMIN' ? 'Administrador' : 'Peluquero'}
            </Typography>
          </Box>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem onClick={handleProfile} sx={{ px: 2 }}>
            <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
              <PersonIcon sx={{ color: '#A0A0A0' }} fontSize="small" />
              <Typography variant="body2" sx={{ color: '#F5F0E8' }}>Mi perfil</Typography>
            </Stack>
          </MenuItem>
          <MenuItem onClick={handleSettings} sx={{ px: 2 }}>
            <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
              <SettingsIcon sx={{ color: '#A0A0A0' }} fontSize="small" />
              <Typography variant="body2" sx={{ color: '#F5F0E8' }}>Configuración</Typography>
            </Stack>
          </MenuItem>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem onClick={handleSignOut} sx={{ px: 2 }}>
            <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
              <LogoutIcon sx={{ color: '#C1292E' }} fontSize="small" />
              <Typography variant="body2" sx={{ color: '#C1292E' }}>Cerrar sesión</Typography>
            </Stack>
          </MenuItem>
        </Menu>

        {/* Page Content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, sm: 3, md: 4 },
            overflowX: 'hidden',
            bgcolor: '#121212',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}