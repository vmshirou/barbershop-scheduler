import {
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
  Stack,
  Avatar,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import type { Client } from '../../../types/domain';

interface ClientListProps {
  clients: Client[];
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}

export function ClientList({ clients, onEdit, onDelete }: ClientListProps) {
  if (clients.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', backgroundColor: '#1E1E1E', borderColor: '#333333' }}>
        <Typography variant="body1" sx={{ color: '#A0A0A0' }}>
          No hay clientes cargados.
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
        overflowX: 'auto',
      }}
    >
      <Table stickyHeader >
        <TableHead>
          <TableRow sx={{ '& .MuiTableCell-head': { backgroundColor: '#2A2A2A' } }}>
            <TableCell>Cliente</TableCell>
            <TableCell>Teléfono</TableCell>
            <TableCell>Notas</TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {clients.map((client) => (
            <TableRow
              key={client.id}
              sx={{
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
                      backgroundColor: '#C9A96E',
                      color: '#121212',
                    }}
                  >
                    {client.name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="body1" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                    {client.name}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell sx={{ py: 1.25 }}>
                <Typography variant="body2" sx={{ color: '#F5F0E8', fontFamily: 'monospace' }}>
                  {client.phone_number}
                </Typography>
              </TableCell>
              <TableCell sx={{ py: 1.25, maxWidth: 300 }}>
                <Typography variant="body2" sx={{ color: '#A0A0A0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                  {client.notes || '—'}
                </Typography>
              </TableCell>
              <TableCell align="right" sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
                <Tooltip title="Editar">
                  <IconButton
                    onClick={() => onEdit(client)}
                    sx={{ color: '#A0A0A0', '&:hover': { backgroundColor: 'rgba(201, 169, 110, 0.12)', color: '#C9A96E' } }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Eliminar">
                  <IconButton
                    color="error"
                    onClick={() => onDelete(client)}
                    sx={{ '&:hover': { backgroundColor: 'rgba(193, 41, 46, 0.12)' } }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}