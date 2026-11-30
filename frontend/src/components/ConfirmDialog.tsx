import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Eliminar',
  cancelLabel = 'Cancelar',
  busy = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      sx={{ '& .MuiDialog-paper': { borderRadius: 14 } }}
    >
      <DialogTitle sx={{ px: 3, py: 2, borderBottom: '1px solid #333333' }}>
        {title}
      </DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="body1" sx={{ color: '#F5F0E8' }}>
            {message}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #333333', gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={busy}
          variant="outlined"
          sx={{ borderColor: '#333333', color: '#F5F0E8' }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          type="button"
          variant="contained"
          color="secondary"
          disabled={busy}
          sx={{
            py: 1,
            px: 3,
            backgroundColor: '#C1292E',
            color: '#F5F0E8',
            '&:hover': {
              backgroundColor: '#D45458',
            },
          }}
        >
          {busy ? 'Eliminando...' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
