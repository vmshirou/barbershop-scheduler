# AGENTS.md — Barber Shop Scheduler

> Documento unificado de dirección para agentes que trabajen en este proyecto.
> Monorepo con backend FastAPI y frontend React/Vite, con un sistema de diseño "Barbería Premium Moderna" basado en Material UI v5+.

---

## 1. Visión general del proyecto

Aplicación de agenda/turnos para barbería. Monorepo con:

```
barber-shop_app/
├── backend/          # FastAPI API (ver backend/AGENTS.md)
└── frontend/         # React + TypeScript + Vite + MUI
```

- **Roles**: `ADMIN` y `BARBER` (role-based access).
- **Auth**: JWT en `localStorage` bajo la key `agenda_token`.
- **Idioma de dominio**: español (jornadas, turnos, barberos, clientes, servicios).
- **Frontend**: React 19 + TypeScript strict + Vite + MUI + Tailwind v4 + React Router v7 + Oxlint.
- **Backend**: FastAPI + SQLAlchemy + SQLite (`backend/database.db`).

---

## 2. Backend (FastAPI)

Ver `backend/AGENTS.md` para detalle completo.

### Comandos rápidos

| Objetivo | Comando |
|---|---|
| Instalar deps | `cd backend && pip install -r requirements.txt` |
| Instalar dev deps | `cd backend && pip install -r requirements-dev.txt` |
| Correr dev server | `cd backend && uvicorn app.main:app --reload` |
| Correr tests | `cd backend && pytest` |
| Generar SECRET_KEY | `python -c "import secrets; print(secrets.token_urlsafe(64))"` |

### Puntos clave

- API en `http://127.0.0.1:8000/api/v1`
- SQLite en `backend/database.db` (auto-creada)
- CORS permite `http://localhost:5173` y `http://127.0.0.1:5173`
- Admin seed en primer run desde `.env`: `FIRST_ADMIN_NOMBRE`, `FIRST_ADMIN_TELEFONO`, `FIRST_ADMIN_PASSWORD`
- **Obligatorio** setear `SECRET_KEY` en `.env` antes del primer run
- SQLite foreign keys: deshabilitadas por defecto; la app las activa vía SQLAlchemy event hook (`PRAGMA foreign_keys=ON`)
- Validación de turnos compleja en `backend/app/crud/turn.py::validate_turn()` — overlap, bounds de jornada, rol de barbero, etc.

---

## 3. Frontend (React + Vite + TypeScript)

### Comandos rápidos

| Objetivo | Comando |
|---|---|
| Instalar deps | `cd frontend && npm install` |
| Correr dev server | `cd frontend && npm run dev` |
| Build | `cd frontend && npm run build` |
| Lint | `cd frontend && npm run lint` |
| Preview build | `cd frontend && npm run preview` |

### Entorno

Crear `.env` en `frontend/`:
```
VITE_API_URL=http://127.0.0.1:8000/api/v1
```
Dev server en `http://localhost:5173` (puerto Vite default).

### Archivos clave

- `src/api/client.ts` — wrapper API tipado con `fetch`, adjunta Bearer token desde `localStorage`
- `src/config/env.ts` — lee `VITE_API_URL` del entorno Vite
- `src/features/auth/` — login, auth context, protected/admin routes
- `src/hooks/useApiResource.ts` — hook reutilizable de data fetching
- `src/theme/theme.tsx` — definición completa del tema
- `src/app/providers.tsx` — wrapper de providers
- `src/main.tsx` — entry con providers

### Stack notes

- React 19, TypeScript strict mode
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- MUI (Material UI) para componentes
- React Router v7
- Oxlint (`npm run lint`)
- Sin test runner configurado aún

---

## 4. Sistema de diseño: "Barbería Premium Moderna"

Sistema sofisticado, dark-theme por defecto, inspirado en estética de barbería premium — dorado envejecido sobre carbón profundo.

### 4.1 Arquitectura del tema

```
src/
├── theme/
│   └── theme.tsx          # Definición central (createTheme + CssVarsProvider)
├── app/
│   └── providers.tsx      # Wrapper del theme provider
└── index.css              # Estilos globales (mínimos)
```

#### Provider setup

```tsx
// main.tsx
import { Providers } from './app/providers';
import { CssBaseline } from '@mui/material';

<Providers>
  <CssBaseline />
  <AuthProvider>
    <RouterProvider router={router} />
  </AuthProvider>
</Providers>

// providers.tsx
import { ThemeProviderWrapper } from '../../theme/theme';

export function Providers({ children }) {
  return <ThemeProviderWrapper>{children}</ThemeProviderWrapper>;
}

// theme.tsx - ThemeProviderWrapper
export function ThemeProviderWrapper({ children }) {
  return (
    <CssVarsProvider theme={theme}>
      <MuiThemeProvider theme={theme}>
        {children}
      </MuiThemeProvider>
    </CssVarsProvider>
  );
}
```

### 4.2 Paleta de colores (Dark Mode default)

| Token | Hex | Uso |
|-------|-----|-----|
| `background.default` | `#121212` | Fondo de página |
| `background.paper` | `#1E1E1E` | Cards, Dialogs, Paper |
| `surface.variant` | `#2A2A2A` | Inputs, hover states |
| `primary.main` | `#C9A96E` | **Gold aged** — CTAs, acentos, focus |
| `primary.light` | `#D8C194` | Hover primario |
| `primary.dark` | `#A68B5A` | Active/pressed |
| `secondary.main` | `#C1292E` | **Deep red** — acciones destructivas, badges admin |
| `secondary.light` | `#D45458` | Hover destructivo |
| `success.main` | `#6FCF97` | Turnos completados, éxito |
| `warning.main` | `#E8B84D` | Turnos pendientes, warnings |
| `error.main` | `#CF6679` | No-show, errores |
| `text.primary` | `#F5F0E8` | Texto primario (off-white) |
| `text.secondary` | `#A0A0A0` | Texto secundario, labels |
| `divider` | `#333333` | Bordes, divisores |
| `action.hover` | `rgba(201, 169, 110, 0.08)` | Overlay hover |
| `action.selected` | `rgba(201, 169, 110, 0.16)` | Estado seleccionado |

#### Colores de estado (semánticos)

```typescript
status: {
  completed: '#6FCF97',    // SERVED — Verde
  inProgress: '#E8B84D',   // PENDING — Ámbar
  cancelled: '#CF6679',    // NO_SHOW — Rojo
  pending: '#A0A0A0',      // Default — Gris
}
```

#### Accesibilidad (WCAG AA)

- Gold primario sobre dark: **7.2:1** ✓
- Text primary sobre background: **14.8:1** ✓
- Text secondary sobre background: **6.8:1** ✓
- Error red sobre background: **5.4:1** ✓ (Large: 8.2:1)

### 4.3 Tipografía

- **Headings (h1–h6)**: `'Bebas Neue', sans-serif` — display font (Google Fonts)
- **Body/UI (body1, body2, button, caption, etc.)**: `'Inter', sans-serif` — UI font (Google Fonts)

| Variante | Font | Size | Weight | Line Height | Letter Spacing |
|----------|------|------|--------|-------------|----------------|
| h1 | Bebas Neue | 3.5rem | 400 | 1.1 | 0.02em |
| h2 | Bebas Neue | 2.75rem | 400 | 1.15 | 0.02em |
| h3 | Bebas Neue | 2rem | 400 | 1.2 | 0.01em |
| h4 | Bebas Neue | 1.5rem | 400 | 1.25 | 0.01em |
| h5 | Bebas Neue | 1.25rem | 400 | 1.3 | 0.01em |
| h6 | Bebas Neue | 1.125rem | 400 | 1.35 | 0.01em |
| subtitle1 | Inter | 1rem | 500 | 1.5 | — |
| subtitle2 | Inter | 0.875rem | 500 | 1.5 | — |
| body1 | Inter | 1rem | 400 | 1.6 | — |
| body2 | Inter | 0.875rem | 400 | 1.5 | — |
| button | Inter | 0.875rem | 600 | 1.5 | 0.02em |
| caption | Inter | 0.75rem | 400 | 1.5 | — |
| overline | Inter | 0.75rem | 600 | 1.5 | 0.1em |

**Reglas de uso:**
- **Nunca** usar `fontFamily` directamente en componentes — usar variantes del theme.
- **h1–h4**: títulos de página, headers mayores.
- **h5–h6**: títulos de card, títulos de dialog.
- **subtitle1**: subtítulos de card, labels de formulario.
- **body1**: contenido primario.
- **body2**: contenido secundario, timestamps.
- **button**: todos los botones (`textTransform: none`).
- **overline**: labels de sección, tags de categoría.

### 4.4 Spacing & Shape

#### Border radius

```typescript
shape: {
  borderRadius: 6,
  customBorderRadius: {
    sm: 4,       // Chips, elementos pequeños
    md: 6,       // Botones, inputs (default)
    lg: 10,      // Cards, Paper
    xl: 14,      // Dialogs, contenedores mayores
    full: 9999,  // Pills, avatars
  }
}
```

#### Elevation/Shadows

Escala custom optimizada para dark mode:

```typescript
shadows: [
  'none',
  '0 1px 2px rgba(0,0,0,0.3), 0 1px 3px rgba(0,0,0,0.15)',
  '0 2px 4px rgba(0,0,0,0.3), 0 2px 6px rgba(0,0,0,0.15)',
  '0 4px 8px rgba(0,0,0,0.35), 0 4px 12px rgba(0,0,0,0.2)',
  // ... elevación progresiva
]
```

- **Cards/Paper**: `elevation: 0` con `variant="outlined"` + borde 1px.
- **Dialogs**: equivalente a `elevation 6`.
- **Dropdowns/Menu**: equivalente a `elevation 4`.
- **Hover en cards interactivas**: `box-shadow` custom con tinte dorado.

### 4.5 Componentes

#### Botones

```typescript
// Primary (Gold)
contained: {
  backgroundColor: '#C9A96E',
  color: '#121212',
  '&:hover': { backgroundColor: '#D8C194' }
}

// Secondary (Deep Red)
containedSecondary: {
  backgroundColor: '#C1292E',
  color: '#F5F0E8',
  '&:hover': { backgroundColor: '#D45458' }
}

// Outlined Primary
outlinedPrimary: {
  borderColor: '#C9A96E',
  color: '#C9A96E',
  '&:hover': { backgroundColor: 'rgba(201, 169, 110, 0.12)' }
}
```

#### Cards & Paper

```typescript
// Default Paper
backgroundColor: '#1E1E1E',
border: '1px solid #333333',
borderRadius: 10,

// Card variant="outlined"
backgroundColor: '#1E1E1E',
border: '1px solid #333333',
borderRadius: 10,
transition: 'border-color 200ms ease, box-shadow 200ms ease',
'&:hover': { borderColor: '#444444' }

// Appointment cards: borde izquierdo coloreado por status
borderLeft: `4px solid ${statusColor}`
```

#### Inputs (TextField, Select)

```typescript
backgroundColor: '#2A2A2A',
borderRadius: 6,
'& fieldset': { borderColor: '#333333', borderWidth: '1.5px' },
'&:hover fieldset': { borderColor: '#555555' },
'&.Mui-focused fieldset': { borderColor: '#C9A96E', borderWidth: '2px' },
'&.Mui-error fieldset': { borderColor: '#CF6679' }
```

#### Tablas (DataGrid / Table)

```typescript
// TableContainer
backgroundColor: '#1E1E1E',
border: '1px solid #333333',
borderRadius: 10,

// TableHead
backgroundColor: '#2A2A2A',
cells: {
  color: '#F5F0E8',
  fontWeight: 600,
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  borderBottom: '1px solid #333333'
}

// TableRow hover
'&:hover': { backgroundColor: 'rgba(201, 169, 110, 0.06)' }
```

#### Chips (Status Indicators)

```typescript
colorPrimary:   { backgroundColor: 'rgba(201, 169, 110, 0.2)', color: '#D8C194' }
colorSuccess:   { backgroundColor: 'rgba(111, 207, 151, 0.2)', color: '#9AE6B8' }
colorWarning:   { backgroundColor: 'rgba(232, 184, 77, 0.2)',  color: '#F0D17A' }
colorError:     { backgroundColor: 'rgba(207, 102, 121, 0.2)', color: '#E89AA0' }
colorSecondary: { backgroundColor: 'rgba(193, 41, 46, 0.2)',   color: '#D45458' }
```

#### Navegación (Drawer, Tabs, Sidebar)

```typescript
// Drawer paper
backgroundColor: '#1E1E1E',
borderRight: '1px solid #333333',

// ListItemButton (nav items)
borderRadius: 6,
'&.Mui-selected': {
  backgroundColor: 'rgba(201, 169, 110, 0.16)',
  color: '#C9A96E',
  '&:hover': { backgroundColor: 'rgba(201, 169, 110, 0.24)' }
}

// Tabs indicator
height: 3,
backgroundColor: '#C9A96E'
```

### 4.6 Layout

#### AppLayout (`src/components/layout/AppLayout.tsx`)
- **Top AppBar**: sticky, fondo `#1E1E1E`, borde inferior `#333333`.
- **Sidebar Drawer**: temporal en mobile, persistente en desktop (`≥md`).
  - Ancho: 260px expandido / 72px colapsado.
  - Logo: "El Corte" en Bebas Neue, color gold.
  - Nav items con iconos.
  - Sección admin separada por divider.
  - Avatar de usuario + logout en footer.
- **Main Content**: flexible, padding responsive.

#### AdminLayout (`src/features/admin/pages/AdminLayout.tsx`)
- Wrapper simple con título y subtítulo de página.
- `Outlet` para rutas anidadas.
- Sin tabs — la navegación la maneja el Sidebar.

#### Login Page (`src/features/auth/pages/LoginPage.tsx`)
- Card centrada, max-width 420px.
- Fondo dark con gradientes radiales sutiles.
- Borde superior gold (3px).
- Botón primary gold.
- Brand logo en Bebas Neue.

### 4.7 Patrones de formulario

#### Dialogs

```typescript
sx={{
  '& .MuiDialog-paper': {
    borderRadius: 14,
    backgroundColor: '#1E1E1E',
    border: '1px solid #333333',
  }
}}

// DialogTitle
px: 3, py: 2, borderBottom: '1px solid #333333',
display: 'flex', alignItems: 'center', gap: 1

// DialogContent
p: 3

// DialogActions
px: 3, py: 2, borderTop: '1px solid #333333', gap: 1
```

#### Form fields
- Todos los inputs: `size="small"`, `variant="outlined"`, `fullWidth`.
- Fondo: `#2A2A2A`.
- Helper text para validación.
- Error states con borde rojo.
- Focus states con borde gold.

#### Select menus
- Paper: `#1E1E1E` con borde `#333333`.
- Items hover: `rgba(201, 169, 110, 0.12)`.
- Selected: `rgba(201, 169, 110, 0.16)` con texto gold.

### 4.8 Iconos y lenguaje visual

- **Navegación**: Material Icons (Home, CalendarMonth, People, etc.).
- **Acciones**: Edit, Delete, Add, Visibility, etc.
- **Status**: dots coloreados en selects/chips.
- **Avatars**: iniciales con fondo por rol (Admin=red, Barber=gold).
- **Decorativos**: gradientes radiales sutiles en login; bordes superiores de acento; empty states con borde dashed e iconos muted.

### 4.9 Responsive breakpoints

```typescript
xs: 0,
sm: 600px,    // Tablet
md: 900px,    // Small desktop
lg: 1200px,   // Desktop
xl: 1536px,   // Large desktop
```

**Sidebar behavior:**
- `xs–sm`: drawer temporal (hamburguesa en AppBar).
- `md+`: drawer persistente (siempre visible, colapsable).

### 4.10 Animación y transiciones

```typescript
transitions: {
  fast: '150ms ease',
  normal: '200ms ease',
  slow: '300ms ease',
}
```

Aplicado a: card hover (border/box-shadow), button hover (transform/box-shadow), sidebar collapse (width), dialog open/close (defaults MUI), table row hover (background-color), calendar day hover (transform/box-shadow).

**Reduced motion**: respeta `prefers-reduced-motion: reduce` — desactiva todas las animaciones.

### 4.11 Checklist de accesibilidad

- [x] Contraste WCAG AA para todas las combinaciones texto/fondo.
- [x] Focus visible (outline 2px gold, offset 2px).
- [x] HTML semántico (`header`, `main`, `nav`, `aside`).
- [x] ARIA labels en icon buttons.
- [x] Form labels asociados a inputs.
- [x] Mensajes de error via `aria-describedby`.
- [x] Navegación por teclado para todos los elementos interactivos.
- [x] Soporte de reduced motion.
- [x] Declaración de idioma (`es-AR`).

### 4.12 Reglas de implementación

**DO ✅**
- Usar tokens del palette: `theme.palette.primary.main`.
- Usar spacing del theme: `theme.spacing(2)`.
- Usar variantes tipográficas: `variant="h4"`.
- Usar el prop `sx` para estilos de componente.
- Extender el theme via `components` overrides en `createTheme`.
- Importar fonts via `@font-face` en `MuiCssBaseline`.

**DON'T ❌**
- **Nunca** hardcodear colores: `color: '#C9A96E'` → `color: 'primary.main'`.
- **Nunca** usar colores default de MUI (azul, violeta, etc.).
- **Nunca** usar estilos inline para valores del theme.
- **Nunca** overridear `borderRadius` individual — usar theme shape.
- **Nunca** usar `Box` con backgrounds hardcodeados para surfaces.

---

## 5. Páginas y features clave

### Calendar Page (`CalendarPage.tsx`)
- Grilla mensual con celdas estilizadas.
- Hoy destacado con borde gold.
- Días con jornadas: tinte verde + label "Jornada".
- Días pasados: opacidad reducida (no clickeables).
- Header con navegación de mes + acciones "Ir a hoy" / "Crear jornada".

### Jornada/Workday Page (`WorkdayPage.tsx`)
- Card header con fecha, rango horario de jornada, chip de status.
- Selector de barbero (solo admin) con avatar chips.
- **Timeline view** (no tabla):
  - Appointment cards con borde izquierdo 4px por status.
  - Rango horario + status chip + info cliente/servicio.
  - Admin: nombre de barbero, acciones edit/delete.
  - Barber: dropdown de status.
  - Gaps mostrados como secciones "Disponible" con borde dashed.
- Dialogs para crear/editar turnos y editar jornada.

### Admin Tables (Clients, Services, Users)
- Tablas dark con headers sticky.
- Hover row con tinte gold.
- Avatar chips en primera columna.
- Action icons con hover gold / red hover para delete.
- Role chips con colores semánticos (Admin=red, Barber=gold).

### Reports Page
- KPI Cards con labels de acento gold.
- Charts con colores del theme:
  - Revenue: area chart gold.
  - Barber Revenue: barras horizontales gold.
  - Service Popularity: pie multi-color (gold, green, amber, red, gray).
  - Hourly Distribution: barras gold.
- Top Clients Table con avatars rankeados (gold/silver/bronze).

---

## 6. Endpoint de Reports (Backend)

Nuevo endpoint para analytics del dashboard admin:

- **Endpoint**: `GET /api/v1/reports`
- **Auth**: requiere rol admin (Bearer token).
- **Query params**: `period` (week|month|year), opcional `barber_id`, `start_date`, `end_date`.
- **Returns**: `ReportsBundle` con KPIs, revenue over time, ranking de barberos, popularidad de servicios, top clients, distribución horaria.

Ver `backend/AGENTS.md` para detalle completo del response y ejemplos.

---

## 7. Workflow de desarrollo full-stack

1. **Backend primero**: levantar API con `uvicorn app.main:app --reload` desde `backend/`.
2. **Frontend**: levantar Vite con `npm run dev` desde `frontend/`.
3. El frontend llama a la API vía `VITE_API_URL` (no hay Vite proxy — asegurar CORS correcto en backend).

---

## 8. Gotchas comunes

- **CORS backend**: solo permite `localhost:5173` / `127.0.0.1:5173`. Si cambiás el puerto del frontend, actualizar `backend/app/main.py`.
- **SQLite foreign keys**: deshabilitadas por defecto; la app las activa vía event hook de SQLAlchemy (`PRAGMA foreign_keys=ON`).
- **Token storage**: JWT en `localStorage` bajo key `agenda_token`.
- **Admin vs Barber**: role-based access — endpoints admin requieren `rol == ADMIN`; barberos solo pueden ver su propio schedule.
- **Turn validation**: reglas complejas en `backend/app/crud/turn.py::validate_turn()` — overlap, bounds de jornada, rol de barbero, etc.

---

## 9. Referencia de archivos

### Theme & Providers
- `src/theme/theme.tsx` — definición completa del tema.
- `src/app/providers.tsx` — wrapper de providers.
- `src/main.tsx` — entry con providers.

### Layout
- `src/components/layout/AppLayout.tsx` — layout principal con sidebar.
- `src/components/layout/Sidebar.tsx` — drawer de navegación.
- `src/features/admin/pages/AdminLayout.tsx` — layout de sección admin.

### Pages
- `src/features/auth/pages/LoginPage.tsx` — login.
- `src/features/calendar/pages/CalendarPage.tsx` — vista mensual.
- `src/features/workdays/pages/WorkdayPage.tsx` — timeline de jornada.
- `src/pages/HomePage.tsx` — dashboard.
- `src/pages/NotFoundPage.tsx` — 404.

### Components
- `src/features/appointments/components/WorkdayTimeline.tsx` — timeline view.
- `src/features/appointments/components/AppointmentForm.tsx` — dialog de turno.
- `src/features/appointments/components/AppointmentStatusSelect.tsx` — dropdown de status.
- `src/features/workdays/components/WorkdayCreateDialog.tsx`
- `src/features/workdays/components/WorkdayEditDialog.tsx`
- `src/features/clients/components/ClientList.tsx`
- `src/features/clients/components/ClientForm.tsx`
- `src/features/services/components/ServiceList.tsx`
- `src/features/services/components/ServiceForm.tsx`
- `src/features/users/components/UserList.tsx`
- `src/features/users/components/UserForm.tsx`
- `src/features/reports/components/*.tsx` — widgets de reportes.

### Infra frontend
- `src/api/client.ts` — wrapper API tipado.
- `src/config/env.ts` — lectura de `VITE_API_URL`.
- `src/features/auth/` — login, auth context, protected/admin routes.
- `src/hooks/useApiResource.ts` — hook de data fetching.

---

## 10. Notas de migración (desde versión anterior)

### Cambiado
- Theme: Light → Dark mode default con CSS Variables.
- Colores: Brown/teal → paleta Gold/Red/Charcoal.
- Tipografía: default → Bebas Neue + Inter.
- Layout: top nav solo → Sidebar + Top AppBar.
- Tablas: básicas → dark-themed con hover states.
- Jornada: tabla → timeline cards con bordes por status.
- Forms: dialogs básicos → dialogs estilizados con acentos gold.
- Charts: colores default → paleta del theme.

### Preservado
- Toda la funcionalidad y contratos de API existentes.
- Estructura de React Router.
- Auth context y protected routes.
- Tipos TypeScript y modelos de dominio.
- Utilidades (date, time, validation).

---

## 11. Extensiones futuras

### Planeadas
- [ ] Variante Light mode (override de CSS variables).
- [ ] Opciones de densidad (compact/comfortable).
- [ ] Modo alto contraste.
- [ ] Custom scrollbar styling (ya presente en theme).
- [ ] Print stylesheets para reportes.
- [ ] Integración de animaciones (Framer Motion).

### Librería de componentes (candidatas a extraer)
- `StatCard` — display de KPI.
- `DataTable` — wrapper de tablas estilizadas.
- `FormDialog` — dialog base para formularios.
- `StatusChip` — indicador semántico de status.
- `PageHeader` — títulos de página consistentes.

---

## 12. Reglas de oro para agentes

1. **Nunca hardcodear colores ni spacing** — usar tokens del theme.
2. **Nunca usar colores default de MUI** — respetar paleta Gold/Red/Charcoal.
3. **Backend primero** al agregar features que tocan datos; verificar CORS y contratos.
4. **Validar tipos** — TS strict mode está activo.
5. **Preservar contratos API** existentes salvo que el requerimiento indique lo contrario.
6. **Respetar accesibilidad** — WCAG AA, focus visible, ARIA labels, reduced motion.
7. **Seguir el patrón de UI** — Paper `#1E1E1E` + borde `#333333`, dialogs `borderRadius: 14`, inputs `#2A2A2A`.
8. **Roles**: `ADMIN` vs `BARBER` — respetar el acceso en frontend y backend.
9. **Rama de desarrollo**: usar el workflow full-stack descripto en la sección 7.
10. **Consultar `backend/AGENTS.md`** para detalles profundos del backend (validación de turnos, estructura de DB, etc.).