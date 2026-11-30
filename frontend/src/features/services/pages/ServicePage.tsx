import { useState } from 'react';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useApiResource } from '../../../hooks/useApiResource';
import { deleteService, listServices } from '../api';
import { ServiceForm } from '../components/ServiceForm';
import { ServiceList } from '../components/ServiceList';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import type { Service } from '../../../types/domain';

export function ServicesPage() {
  const { data, loading, error, reload } = useApiResource(listServices);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleDelete = (service: Service) => {
    setActionError(null);
    setDeleteTarget(service);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    try {
      await deleteService(deleteTarget.id);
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
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h5">Servicios</Typography>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          Nuevo servicio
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
        <ServiceList
          services={data}
          onEdit={(service) => {
            setEditing(service);
            setFormOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}

      <ServiceForm
        open={formOpen}
        initial={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => void reload()}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar servicio"
        message={
          deleteTarget
            ? `¿Eliminar el servicio "${deleteTarget.name}"? Esta acción no se puede deshacer.`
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
