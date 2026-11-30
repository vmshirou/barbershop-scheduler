import { useState } from 'react';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useApiResource } from '../../../hooks/useApiResource';
import { useAuth } from '../../auth/hooks/useAuth';
import { deleteUser, listUsers } from '../api';
import { UserForm } from '../components/UserForm';
import { UserList } from '../components/UserList';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import type { User } from '../../../types/domain';

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const { data, loading, error, reload } = useApiResource(listUsers);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleDelete = (user: User) => {
    setActionError(null);
    setDeleteTarget(user);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    try {
      await deleteUser(deleteTarget.id);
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
        <Typography variant="h5">Usuarios</Typography>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          Nuevo usuario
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
      {data && currentUser && (
        <UserList
          users={data}
          currentUserId={currentUser.id}
          onEdit={(user) => {
            setEditing(user);
            setFormOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}

      <UserForm
        open={formOpen}
        initial={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => void reload()}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar usuario"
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
