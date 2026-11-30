import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Avatar,
  Stack,
} from '@mui/material';
import type { TopClient } from '../../../types/reports';

interface TopClientsTableProps {
  data: TopClient[];
}

export function TopClientsTable({ data }: TopClientsTableProps) {
  if (data.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 3, textAlign: 'center', backgroundColor: '#1E1E1E', borderColor: '#333333' }}>
        <Typography variant="body2" sx={{ color: '#A0A0A0' }}>
          No hay datos de clientes para mostrar.
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{
        backgroundColor: '#1E1E1E',
        border: '1px solid #333333',
        borderRadius: 10,
        overflow: 'hidden',
      }}
    >
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow sx={{ '& .MuiTableCell-head': { backgroundColor: '#2A2A2A' } }}>
            <TableCell>Cliente</TableCell>
            <TableCell align="right">Visitas</TableCell>
            <TableCell align="right">Ingresos</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((client, index) => (
            <TableRow
              key={client.client_id}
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
                      backgroundColor: index === 0 ? '#C9A96E' : index === 1 ? '#A0A0A0' : index === 2 ? '#C1292E' : '#C9A96E',
                      color: '#121212',
                    }}
                  >
                    {index + 1}
                  </Avatar>
                  <Typography variant="body1" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                    {client.client_name}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right" sx={{ py: 1.25 }}>
                <Typography variant="body2" sx={{ color: '#F5F0E8', fontWeight: 600, fontFamily: 'monospace' }}>
                  {client.visits}
                </Typography>
              </TableCell>
              <TableCell align="right" sx={{ py: 1.25 }}>
                <Typography variant="body2" sx={{ color: '#6FCF97', fontWeight: 700, fontFamily: 'monospace' }}>
                  ${client.revenue.toLocaleString('es-AR')}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}