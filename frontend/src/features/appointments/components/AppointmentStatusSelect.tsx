import { FormControl, InputLabel, MenuItem, Select, Stack, Box, Typography, type SelectChangeEvent } from '@mui/material';
import { useState } from 'react';
import type { AppointmentStatus } from '../../../types/domain';
import { updateAppointmentStatus } from '../api';

interface AppointmentStatusSelectProps {
  appointmentId: number;
  status: AppointmentStatus;
  onChange: () => void;
}

const LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Pendiente',
  SERVED: 'Atendido',
  NO_SHOW: 'No vino',
};

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  PENDING: '#E8B84D',   // Ámbar
  SERVED: '#6FCF97',    // Verde
  NO_SHOW: '#CF6679',   // Rojo
};

export function AppointmentStatusSelect({
  appointmentId,
  status,
  onChange,
}: AppointmentStatusSelectProps) {
  const [updating, setUpdating] = useState(false);

  const handleChange = async (event: SelectChangeEvent<AppointmentStatus>) => {
    const next = event.target.value as AppointmentStatus;
    if (next === status) return;
    setUpdating(true);
    try {
      // Backend expects "state" field, not "status"
      await updateAppointmentStatus(appointmentId, next);
      onChange();
    } finally {
      setUpdating(false);
    }
  };

  return (
    <FormControl size="small" sx={{ minWidth: 140 }}>
      <Select
        labelId="appointment-status"
        label="Estado"
        value={status}
        onChange={handleChange}
        disabled={updating}
        renderValue={(value) => (
          <Stack direction="row" spacing={0.5} sx={{alignItems: "center"}}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: STATUS_COLORS[value],
              }}
            />
            <Typography variant="caption" sx={{ fontWeight: 500, color: STATUS_COLORS[value] }}>
              {LABELS[value]}
            </Typography>
          </Stack>
        )}
        sx={{
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#2A2A2A',
          },
        }}
      >
        {(Object.keys(LABELS) as AppointmentStatus[]).map((key) => (
          <MenuItem key={key} value={key}>
            <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: STATUS_COLORS[key],
                }}
              />
              <Typography variant="body2" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                {LABELS[key]}
              </Typography>
            </Stack>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}