import {
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  Avatar,
  Box,
  Stack,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonIcon from '@mui/icons-material/Person';
import type { User } from '../../../types/domain';

interface UserListProps {
  users: User[];
  currentUserId: string;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export function UserList({ users, currentUserId, onEdit, onDelete }: UserListProps) {
  if (users.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', backgroundColor: '#1E1E1E', borderColor: '#333333' }}>
        <Typography variant="body1" sx={{ color: '#A0A0A0' }}>
          No hay usuarios cargados.
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer
      component={Paper}
      sx={{
        backgroundColor: '#1E1E1E',
        border: '1px solid #333333',
        borderRadius: 10,
        overflow: 'hidden',
      }}
    >
      <Table stickyHeader>
        <TableHead>
          <TableRow sx={{ '& .MuiTableCell-head': { backgroundColor: '#2A2A2A' } }}>
            <TableCell>Usuario</TableCell>
            <TableCell>Teléfono</TableCell>
            <TableCell>Rol</TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            const isAdmin = user.rol === 'ADMIN';

            return (
              <TableRow
                key={user.id}
                sx={{
                  opacity: isSelf ? 1 : 1,
                  '&:hover': {
                    backgroundColor: 'rgba(201, 169, 110, 0.06)',
                  },
                  '&:last-child .MuiTableCell-root': {
                    borderBottom: 'none',
                  },
                }}
              >
                <TableCell sx={{ py: 1.25 }}>
                  <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        backgroundColor: isAdmin ? '#C1292E' : '#C9A96E',
                        color: '#F5F0E8',
                      }}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                      <Stack direction="row" spacing={0.75} sx={{alignItems: "center"}}>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                          {user.name}
                        </Typography>
                        {isSelf && (
                          <Chip
                            label="Tú"
                            size="small"
                            variant="outlined"
                            sx={{
                              borderColor: '#C9A96E',
                              color: '#C9A96E',
                              fontWeight: 500,
                              height: 20,
                            }}
                          />
                        )}
                      </Stack>
                    </Box>
                  </Stack>
                </TableCell>
                <TableCell sx={{ py: 1.25 }}>
                  <Typography variant="body2" sx={{ color: '#F5F0E8', fontFamily: 'monospace' }}>
                    {user.phone_number}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 1.25 }}>
                  <Chip
                    size="small"
                    label={isAdmin ? 'Administrador' : 'Peluquero'}
                    icon={isAdmin ? <AdminPanelSettingsIcon fontSize="small" /> : <PersonIcon fontSize="small" />}
                    variant="outlined"
                    sx={{
                      borderColor: isAdmin ? 'rgba(193, 41, 46, 0.5)' : 'rgba(201, 169, 110, 0.5)',
                      color: isAdmin ? '#D45458' : '#D8C194',
                      fontWeight: 500,
                      '& .MuiChip-icon': {
                        color: isAdmin ? '#D45458' : '#D8C194',
                      },
                    }}
                  />
                </TableCell>
                <TableCell align="right" sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
                  <Tooltip title="Editar">
                    <IconButton
                      onClick={() => onEdit(user)}
                      sx={{ color: '#A0A0A0', '&:hover': { backgroundColor: 'rgba(201, 169, 110, 0.12)', color: '#C9A96E' } }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={isSelf ? 'No puedes eliminar tu propio usuario' : 'Eliminar'}>
                    <IconButton
                      color="error"
                      disabled={isSelf}
                      onClick={() => onDelete(user)}
                      sx={{
                        '&:hover': { backgroundColor: 'rgba(193, 41, 46, 0.12)' },
                        opacity: isSelf ? 0.4 : 1,
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}