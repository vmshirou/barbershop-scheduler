import {
  Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import type { TopClient } from '../../../types/reports';

interface TopClientsTableProps {
  data: TopClient[];
}

export function TopClientsTable({ data }: TopClientsTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Cliente</TableCell>
            <TableCell align="right">Visitas</TableCell>
            <TableCell align="right">Ingresos</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((client) => (
            <TableRow key={client.client_id}>
              <TableCell>{client.client_name}</TableCell>
              <TableCell align="right">{client.visits}</TableCell>
              <TableCell align="right">${client.revenue.toLocaleString('es-AR')}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}