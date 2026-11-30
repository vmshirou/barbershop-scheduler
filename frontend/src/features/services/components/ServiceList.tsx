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
  Box,
  Stack,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import type { Service } from '../../../types/domain';

interface ServiceListProps {
  services: Service[];
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
}

export function ServiceList({ services, onEdit, onDelete }: ServiceListProps) {
  if (services.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', backgroundColor: '#1E1E1E', borderColor: '#333333' }}>
        <Typography variant="body1" sx={{ color: '#A0A0A0' }}>
          No hay servicios cargados.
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
            <TableCell>Servicio</TableCell>
            <TableCell align="right">Duración</TableCell>
            <TableCell align="right">Precio</TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {services.map((service) => (
            <TableRow
              key={service.id}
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
                  <Box
                    sx={{
                      p: 0.75,
                      backgroundColor: 'rgba(201, 169, 110, 0.15)',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ContentCutIcon sx={{ fontSize: 20, color: '#C9A96E' }} />
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                    {service.name}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right" sx={{ py: 1.25 }}>
                <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end', alignItems: "center" }}>
                  <AccessTimeIcon sx={{ fontSize: 16, color: '#A0A0A0' }} />
                  <Typography variant="body2" sx={{ color: '#F5F0E8', fontWeight: 500 }}>
                    {service.duration} min
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right" sx={{ py: 1.25 }}>
                <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end', alignItems: "center"}}>
                  <AttachMoneyIcon sx={{ fontSize: 16, color: '#A0A0A0' }} />
                  <Typography variant="body2" sx={{ color: '#F5F0E8', fontWeight: 600, fontFamily: 'monospace' }}>
                    ${service.price}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right" sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
                <Tooltip title="Editar">
                  <IconButton
                    onClick={() => onEdit(service)}
                    sx={{ color: '#A0A0A0', '&:hover': { backgroundColor: 'rgba(201, 169, 110, 0.12)', color: '#C9A96E' } }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Eliminar">
                  <IconButton
                    color="error"
                    onClick={() => onDelete(service)}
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