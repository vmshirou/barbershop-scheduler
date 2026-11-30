import {
  Box,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
  IconButton,
  Tooltip,
  Avatar,
  Divider,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import NoteAltIcon from '@mui/icons-material/NoteAlt';
import type {
  Appointment, Client, Service, User, Workday,
} from '../../../types/domain';
import { minutesToTime, timeToMinutes } from '../../../utils/time';
import { AppointmentStatusSelect } from './AppointmentStatusSelect';

interface JornadaTimelineProps {
  jornada: Workday;
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  users: User[];
  currentUserId: string;
  isAdmin: boolean;
  onChangeStatus: () => void;
  onEditAppointment?: (appt: Appointment) => void;
  onDeleteAppointment?: (appt: Appointment) => void;
}

type TimelineItem =
  | { kind: 'gap'; start: number; end: number }
  | { kind: 'appt'; appointment: Appointment; start: number; end: number };

const STATUS_CONFIG = {
  PENDING: {
    color: 'warning' as const,
    label: 'Pendiente',
    bgColor: 'rgba(232, 184, 77, 0.15)',
    borderColor: 'rgba(232, 184, 77, 0.3)',
    textColor: '#F0D17A',
    iconColor: '#E8B84D',
  },
  SERVED: {
    color: 'success' as const,
    label: 'Atendido',
    bgColor: 'rgba(111, 207, 151, 0.15)',
    borderColor: 'rgba(111, 207, 151, 0.3)',
    textColor: '#9AE6B8',
    iconColor: '#6FCF97',
  },
  NO_SHOW: {
    color: 'error' as const,
    label: 'No vino',
    bgColor: 'rgba(207, 102, 121, 0.15)',
    borderColor: 'rgba(207, 102, 121, 0.3)',
    textColor: '#E89AA0',
    iconColor: '#CF6679',
  },
} as const;

function buildTimeline(
  jornada: Workday,
  appointments: Appointment[],
  services: Service[],
): TimelineItem[] {
  const sorted = [...appointments].sort(
    (a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time),
  );

  const jornadaStart = timeToMinutes(jornada.start_time);
  const jornadaEnd = jornadaStart + jornada.duration;

  const items: TimelineItem[] = [];
  let cursor = jornadaStart;

  for (const appt of sorted) {
    const start = timeToMinutes(appt.start_time);
    const duration = services.find((s) => s.id === appt.id_service)?.duration ?? 0;
    const end = start + duration;

    if (start > cursor) {
      items.push({ kind: 'gap', start: cursor, end: start });
    }
    items.push({ kind: 'appt', appointment: appt, start, end });
    cursor = Math.max(cursor, end);
  }

  if (cursor < jornadaEnd) {
    items.push({ kind: 'gap', start: cursor, end: jornadaEnd });
  }

  return items;
}

function AppointmentCard({
  appointment,
  client,
  service,
  barber,
  start,
  end,
  canChangeStatus,
  isAdmin,
  onChangeStatus,
  onEditAppointment,
  onDeleteAppointment,
}: {
  appointment: Appointment;
  client: Client | undefined;
  service: Service | undefined;
  barber: User | undefined;
  start: number;
  end: number;
  canChangeStatus: boolean;
  isAdmin: boolean;
  onChangeStatus: () => void;
  onEditAppointment?: (appt: Appointment) => void;
  onDeleteAppointment?: (appt: Appointment) => void;
}) {
  const statusConfig = STATUS_CONFIG[appointment.state];
  const duration = service?.duration ?? 0;

  return (
    <Card
      key={appointment.id}
      variant="outlined"
      sx={{
        borderLeft: `4px solid ${statusConfig.iconColor}`,
        backgroundColor: statusConfig.bgColor,
        borderColor: statusConfig.borderColor,
        transition: 'all 200ms ease',
        '&:hover': {
          backgroundColor: `${statusConfig.bgColor}DD`,
          borderColor: statusConfig.iconColor,
          boxShadow: `0 4px 16px ${statusConfig.iconColor}20`,
        },
      }}
    >
      <CardContent sx={{ p: '16px 20px' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          {/* Left side - Appointment info */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {/* Time and Status */}
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 1 }}>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <AccessTimeIcon sx={{ fontSize: 18, color: '#A0A0A0' }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#F5F0E8', whiteSpace: 'nowrap' }}>
                  {minutesToTime(start)} – {minutesToTime(end)}
                </Typography>
              </Stack>

              <Chip
                size="small"
                label={statusConfig.label}
                variant="outlined"
                sx={{
                  borderColor: statusConfig.borderColor,
                  color: statusConfig.textColor,
                  fontWeight: 500,
                  height: 24,
                }}
              />
            </Stack>

            {/* Client and Service */}
            <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 0.5 }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
                  <PersonIcon sx={{ fontSize: 16, color: '#A0A0A0' }} />
                  <Typography variant="body1" sx={{ fontWeight: 500, color: '#F5F0E8' }}>
                    {client?.name ?? 'Cliente desconocido'}
                  </Typography>
                </Stack>

                {service && (
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                    <ContentCutIcon sx={{ fontSize: 16, color: '#A0A0A0' }} />
                    <Typography variant="body2" sx={{ color: '#A0A0A0' }}>
                      {service.name} · {service.duration} min · ${service.price}
                    </Typography>
                  </Stack>
                )}
              </Box>
            </Stack>

            {/* Barber (Admin only) */}
            {isAdmin && barber && (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 1 }}>
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: '0.75rem',
                    backgroundColor: '#C9A96E',
                    color: '#121212',
                  }}
                >
                  {barber.name.charAt(0).toUpperCase()}
                </Avatar>
                <Typography variant="caption" sx={{ color: '#A0A0A0' }}>
                  Peluquero: {barber.name}
                </Typography>
              </Stack>
            )}

            {/* Notes */}
            {appointment.notes && (
              <Box sx={{ mt: 1, pl: 2, borderLeft: '2px solid', borderColor: '#333333' }}>
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                  <NoteAltIcon sx={{ fontSize: 14, color: '#6E6E6E', mt: 0.5 }} />
                  <Typography variant="caption" sx={{ color: '#A0A0A0', fontStyle: 'italic' }}>
                    {appointment.notes}
                  </Typography>
                </Stack>
              </Box>
            )}
          </Box>

          {/* Right side - Actions */}
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexShrink: 0 }}>
            {canChangeStatus && (
              <AppointmentStatusSelect
                appointmentId={Number(appointment.id)}
                status={appointment.state}
                onChange={onChangeStatus}
              />
            )}

            {isAdmin && (
              <Stack direction="row" spacing={0.5}>
                <Tooltip title="Editar turno">
                  <IconButton
                    color="primary"
                    size="small"
                    aria-label="Editar turno"
                    onClick={() => onEditAppointment?.(appointment)}
                    sx={{ color: '#C9A96E' }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Eliminar turno">
                  <IconButton
                    color="error"
                    size="small"
                    aria-label="Eliminar turno"
                    onClick={() => onDeleteAppointment?.(appointment)}
                    sx={{ color: '#C1292E' }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            )}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function JornadaTimeline({
  jornada,
  appointments,
  clients,
  services,
  users,
  currentUserId,
  isAdmin,
  onChangeStatus,
  onEditAppointment,
  onDeleteAppointment,
}: JornadaTimelineProps) {
  if (appointments.length === 0) {
    return (
      <Card variant="outlined" sx={{ borderStyle: 'dashed', borderColor: '#333333' }}>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Stack spacing={1.5} sx={{alignItems: "center"}}>
            <ContentCutIcon sx={{ fontSize: 48, color: '#333333' }} />
            <Typography variant="h6" sx={{ color: '#A0A0A0' }}>
              No hay turnos en esta jornada
            </Typography>
            <Typography variant="body2" sx={{ color: '#6E6E6E' }}>
              Los turnos aparecerán aquí una vez se creen.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  const items = buildTimeline(jornada, appointments, services);

  return (
    <Stack spacing={1.5}>
      {items.map((item, index) => {
        if (item.kind === 'gap') {
          return (
            <Box
              key={`gap-${index}`}
              sx={{
                pl: 2,
                py: 1.5,
                borderLeft: '2px dashed',
                borderColor: '#333333',
                borderRadius: '0 8px 8px 0',
                backgroundColor: 'rgba(255,255,255,0.02)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: '#6E6E6E' }}>
                <AccessTimeIcon sx={{ fontSize: 18 }} />
                <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                  Disponible {minutesToTime(item.start)} – {minutesToTime(item.end)} ({item.end - item.start} min)
                </Typography>
              </Stack>
            </Box>
          );
        }

        const appt = item.appointment;
        const client = clients.find((c) => c.id === appt.id_client);
        const service = services.find((s) => s.id === appt.id_service);
        const barber = users.find((u) => u.id === appt.id_barber);
        const canChangeStatus = isAdmin || appt.id_barber === currentUserId;

        return (
          <AppointmentCard
            key={appt.id}
            appointment={appt}
            client={client}
            service={service}
            barber={barber}
            start={item.start}
            end={item.end}
            canChangeStatus={canChangeStatus}
            isAdmin={isAdmin}
            onChangeStatus={onChangeStatus}
            onEditAppointment={onEditAppointment}
            onDeleteAppointment={onDeleteAppointment}
          />
        );
      })}
    </Stack>
  );
}