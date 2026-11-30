import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Divider, Typography, Stack, IconButton, Avatar, Tooltip } from '@mui/material';
import { NavLink, useLocation } from 'react-router-dom';
import {  ChevronLeft, Home, CalendarMonth, People, MiscellaneousServices, Person, Assessment, Logout, ExpandMore } from '@mui/icons-material';
import { useState } from 'react';
import { useAuth } from '../../features/auth/hooks/useAuth';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  variant?: 'permanent' | 'persistent' | 'temporary';
}

const navigationItems = [
  { path: '/', label: 'Inicio', icon: Home },
  { path: '/calendario', label: 'Calendario', icon: CalendarMonth },
  { path: '/jornada', label: 'Jornada', icon: CalendarMonth }, // Dynamic, handled separately
] as const;

const adminNavigationItems = [
  { path: '/admin/clientes', label: 'Clientes', icon: People },
  { path: '/admin/servicios', label: 'Servicios', icon: MiscellaneousServices },
  { path: '/admin/usuarios', label: 'Usuarios', icon: Person },
  { path: '/admin/reportes', label: 'Reportes', icon: Assessment },
] as const;

export function Sidebar({ open, onClose, variant = 'persistent' }: SidebarProps) {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const isAdmin = user?.rol === 'ADMIN';

  const handleSignOut = () => {
    signOut();
    onClose();
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Handle jornada dynamic routes
  const isJornadaActive = location.pathname.startsWith('/jornada/') && location.pathname !== '/jornada';

  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      sx={{
        width: collapsed ? 72 : 260,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: collapsed ? 72 : 260,
          boxSizing: 'border-box',
          backgroundColor: '#1E1E1E',
          borderRight: '1px solid #333333',
          overflowX: 'hidden',
          transition: 'width 200ms ease',
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
        {/* Header / Logo */}
        <Box
          sx={{
            px: 2,
            py: '16px',
            borderBottom: '1px solid #333333',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 64,
          }}
        >
          {!collapsed && (
            <Typography
              variant="h6"
              sx={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontWeight: 400,
                letterSpacing: '0.04em',
                color: '#C9A96E',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                flex: 1,
              }}
            >
              El Corte
            </Typography>
          )}
          <IconButton
            onClick={() => setCollapsed(!collapsed)}
            sx={{ p: 1, flexShrink: 0 }}
            aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <ChevronLeft
              sx={{
                transform: collapsed ? 'rotate(180deg)' : 'none',
                transition: 'transform 200ms ease',
              }}
            />
          </IconButton>
        </Box>

        {/* Main Navigation */}
        <List sx={{ px: 1, py: 1, flex: 1 }}>
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              style={({ isActive: active }) => ({
                textDecoration: 'none',
                color: 'inherit',
              })}
            >
              <ListItemButton
                selected={isActive(item.path)}
                sx={{
                  borderRadius: 6,
                  mx: 1,
                  my: 0.5,
                  px: 1.5,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(201, 169, 110, 0.12)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive(item.path) ? '#C9A96E' : '#A0A0A0',
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <item.icon fontSize="medium" />
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                        primary: {
                          sx: {
                            fontWeight: isActive(item.path) ? 600 : 500,
                            fontSize: '0.9375rem',
                            color: isActive(item.path) ? '#C9A96E' : '#F5F0E8',
                          }
                        }
                    }}
                  />
                )}
              </ListItemButton>
            </NavLink>
          ))}

          {/* Jornada dynamic link - only show if there's a jornada today or user is admin */}
          {!collapsed && (
            <NavLink
              to="/calendario"
              onClick={onClose}
              style={({ isActive: active }) => ({
                textDecoration: 'none',
                color: 'inherit',
              })}
            >
              <ListItemButton
                selected={isJornadaActive}
                sx={{
                  borderRadius: 6,
                  mx: 1,
                  my: 0.5,
                  px: 1.5,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(201, 169, 110, 0.12)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isJornadaActive ? '#C9A96E' : '#A0A0A0',
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <CalendarMonth fontSize="medium" />
                </ListItemIcon>
                <ListItemText
                  primary="Jornada actual"
                  slotProps={{
                    primary: {
                      sx: {
                        fontWeight: isJornadaActive ? 600 : 500,
                        fontSize: '0.9375rem',
                        color: isJornadaActive ? '#C9A96E' : '#F5F0E8',
                      }
                    }
                  }}
                />
              </ListItemButton>
            </NavLink>
          )}

          {isAdmin && (
            <>
              <Divider sx={{ my: 1.5, borderColor: '#333333' }} />
              {!collapsed && (
                <Typography
                  variant="overline"
                  sx={{
                    px: 2,
                    py: 1,
                    color: '#C9A96E',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                  }}
                >
                  Administración
                </Typography>
              )}
              {adminNavigationItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  style={({ isActive: active }) => ({
                    textDecoration: 'none',
                    color: 'inherit',
                  })}
                >
                  <ListItemButton
                    selected={isActive(item.path)}
                    sx={{
                      borderRadius: 6,
                      mx: 1,
                      my: 0.5,
                      px: 1.5,
                      py: 1,
                      '&:hover': {
                        backgroundColor: 'rgba(201, 169, 110, 0.12)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 40,
                        color: isActive(item.path) ? '#C9A96E' : '#A0A0A0',
                        display: 'flex',
                        justifyContent: 'center',
                      }}
                    >
                      <item.icon fontSize="medium" />
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={item.label}
                        slotProps={{
                          primary: {
                            sx: {
                              fontWeight: isActive(item.path) ? 600 : 500,
                              fontSize: '0.9375rem',
                              color: isActive(item.path) ? '#C9A96E' : '#F5F0E8',
                            }
                          }
                        }}
                      />
                    )}
                  </ListItemButton>
                </NavLink>
              ))}
            </>
          )}
        </List>

        {/* Footer / User */}
        <Divider sx={{ mx: 1, borderColor: '#333333' }} />
        <Box sx={{ px: 1.5, py: 1.5 }}>
          {!collapsed ? (
            <Stack spacing={1} sx={{ direction: "row", alignItems: "center"}}>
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
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: '#F5F0E8',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user?.name}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: '#A0A0A0',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user?.rol === 'ADMIN' ? 'Administrador' : 'Peluquero'}
                </Typography>
              </Box>
              <Tooltip title="Cerrar sesión">
                <IconButton
                  onClick={handleSignOut}
                  sx={{ p: 1, color: '#A0A0A0' }}
                >
                  <Logout fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          ) : (
            <Stack spacing={1} sx={{alignItems: "center"}}>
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
              <Tooltip title="Cerrar sesión">
                <IconButton
                  onClick={handleSignOut}
                  sx={{ p: 1, color: '#A0A0A0' }}
                >
                  <Logout fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Box>
      </Box>
    </Drawer>
  );
}