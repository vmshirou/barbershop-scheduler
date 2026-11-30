import { useState } from 'react';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useApiResource } from '../../../hooks/useApiResource';
import { deleteClient, listClients } from '../api';
import { ClientForm } from '../components/ClientForm';
import { ClientList } from '../components/ClientList';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import type { Client } from '../../../types/domain';

export function ClientsPage() {
  const { data, loading, error, reload } = useApiResource(listClients);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEdit = (client: Client) => {
    setEditing(client);
    setFormOpen(true);
  };

  const handleDelete = (client: Client) => {
    setActionError(null);
    setDeleteTarget(client);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    try {
      await deleteClient(deleteTarget.id);
      setDeleteTarget(null);
      void reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No se pudo eliminar');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{justifyContent: "space-between", alignItems: "center"}}>
        <Typography variant="h5">Clientes</Typography>
        <Button startIcon={<AddIcon />} variant="contained" onClick={handleCreate}>
          Nuevo cliente
        </Button>
      </Stack>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {actionError && (
        <Alert
          severity="error"
          sx={{
            borderRadius: 8,
            backgroundColor: 'rgba(207, 102, 121, 0.15)',
            border: '1px solid rgba(207, 102, 121, 0.3)',
            color: '#E89AA0',
          }}
        >
          {actionError}
        </Alert>
      )}
      {data && (
        <ClientList clients={data} onEdit={handleEdit} onDelete={handleDelete} />
      )}

      <ClientForm
        open={formOpen}
        initial={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => void reload()}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar cliente"
        message={
          deleteTarget
            ? `¿Eliminar a ${deleteTarget.name}? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        busy={deleteSubmitting}
        onConfirm={() => void handleConfirmDelete()}
        onClose={() => {
          setDeleteTarget(null);
          setActionError(null);
        }}
      />
    </Stack>
  );
}
