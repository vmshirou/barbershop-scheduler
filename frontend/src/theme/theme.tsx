import { 
  createTheme, 
  ThemeProvider as MuiThemeProvider, 
  type Shadows, 
  type Components, 
  type Theme,
  type CssVarsTheme } from '@mui/material/styles';
import { type ReactNode } from 'react';

// ============================================
// PALETA "BARBERÍA PREMIUM MODERNA" (Dark Mode)
// ============================================
const palette = {
  mode: 'dark' as const,
  primary: {
    main: '#C9A96E',      // Oro envejecido - CTA, acentos principales
    light: '#D8C194',
    dark: '#A68B5A',
    contrastText: '#121212',
  },
  secondary: {
    main: '#C1292E',      // Rojo profundo - Acciones destructivas, alertas
    light: '#D45458',
    dark: '#961F24',
    contrastText: '#F5F0E8',
  },
  error: {
    main: '#CF6679',
    light: '#E89AA0',
    dark: '#A34C5A',
  },
  warning: {
    main: '#E8B84D',      // Ámbar - En curso, advertencias
    light: '#F0D17A',
    dark: '#B8903A',
  },
  success: {
    main: '#6FCF97',      // Verde - Completado, éxito
    light: '#9AE6B8',
    dark: '#54A676',
  },
  background: {
    default: '#121212',   // Fondo principal
    paper: '#1E1E1E',     // Superficies (Cards, Paper, Dialogs)
  },
  surface: {
    main: '#1E1E1E',
    variant: '#2A2A2A',   // Hover, bordes sutiles
  },
  text: {
    primary: '#F5F0E8',   // Blanco roto - Texto principal
    secondary: '#A0A0A0', // Gris claro - Texto secundario
    disabled: '#6E6E6E',
  },
  divider: '#333333',     // Bordes sutiles
  action: {
    active: '#F5F0E8',
    hover: 'rgba(201, 169, 110, 0.08)',
    selected: 'rgba(201, 169, 110, 0.16)',
    disabled: 'rgba(245, 240, 232, 0.3)',
    disabledBackground: 'rgba(245, 240, 232, 0.12)',
  },
};

// ============================================
// TIPOGRAFÍA
// ============================================
const typography = {
  fontFamily: "'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif",
  fontFamilyHeadings: "'Bebas Neue', 'Inter', 'Roboto', sans-serif",
  h1: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '3.5rem',
    lineHeight: 1.1,
    letterSpacing: '0.02em',
    color: '#F5F0E8',
  },
  h2: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '2.75rem',
    lineHeight: 1.15,
    letterSpacing: '0.02em',
    color: '#F5F0E8',
  },
  h3: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '2rem',
    lineHeight: 1.2,
    letterSpacing: '0.01em',
    color: '#F5F0E8',
  },
  h4: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '1.5rem',
    lineHeight: 1.25,
    letterSpacing: '0.01em',
    color: '#F5F0E8',
  },
  h5: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '1.25rem',
    lineHeight: 1.3,
    letterSpacing: '0.01em',
    color: '#F5F0E8',
  },
  h6: {
    fontFamily: "'Bebas Neue', 'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '1.125rem',
    lineHeight: 1.35,
    letterSpacing: '0.01em',
    color: '#F5F0E8',
  },
  subtitle1: {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 500,
    fontSize: '1rem',
    lineHeight: 1.5,
    color: '#F5F0E8',
  },
  subtitle2: {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 500,
    fontSize: '0.875rem',
    lineHeight: 1.5,
    color: '#A0A0A0',
  },
  body1: {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '1rem',
    lineHeight: 1.6,
    color: '#F5F0E8',
  },
  body2: {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '0.875rem',
    lineHeight: 1.5,
    color: '#A0A0A0',
  },
  button: {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    fontSize: '0.875rem',
    lineHeight: 1.5,
    textTransform: 'none' as const,
    letterSpacing: '0.02em',
  },
  caption: {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '0.75rem',
    lineHeight: 1.5,
    color: '#A0A0A0',
  },
  overline: {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    fontSize: '0.75rem',
    lineHeight: 1.5,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
    color: '#C9A96E',
  },
};

// ============================================
// FORMAS Y SOMBRAS
// ============================================
const shape = {
  borderRadius: 4,
  customBorderRadius: {
    sm: 2,
    md: 4,
    lg: 6,
    xl: 8,
    full: 9999,
  },
};

const shadows: Shadows = [
  'none',
  '0 1px 2px rgba(0,0,0,0.3), 0 1px 3px rgba(0,0,0,0.15)',
  '0 2px 4px rgba(0,0,0,0.3), 0 2px 6px rgba(0,0,0,0.15)',
  '0 4px 8px rgba(0,0,0,0.35), 0 4px 12px rgba(0,0,0,0.2)',
  '0 6px 12px rgba(0,0,0,0.4), 0 6px 16px rgba(0,0,0,0.25)',
  '0 8px 16px rgba(0,0,0,0.45), 0 8px 20px rgba(0,0,0,0.3)',
  '0 10px 20px rgba(0,0,0,0.5), 0 10px 24px rgba(0,0,0,0.35)',
  '0 12px 24px rgba(0,0,0,0.5), 0 12px 28px rgba(0,0,0,0.4)',
  '0 14px 28px rgba(0,0,0,0.55), 0 14px 32px rgba(0,0,0,0.4)',
  '0 16px 32px rgba(0,0,0,0.55), 0 16px 36px rgba(0,0,0,0.45)',
  '0 18px 36px rgba(0,0,0,0.6), 0 18px 40px rgba(0,0,0,0.5)',
  '0 20px 40px rgba(0,0,0,0.6), 0 20px 44px rgba(0,0,0,0.5)',
  '0 22px 44px rgba(0,0,0,0.6), 0 22px 48px rgba(0,0,0,0.5)',
  '0 24px 48px rgba(0,0,0,0.6), 0 24px 52px rgba(0,0,0,0.5)',
  '0 26px 52px rgba(0,0,0,0.6), 0 26px 56px rgba(0,0,0,0.5)',
  '0 28px 56px rgba(0,0,0,0.6), 0 28px 60px rgba(0,0,0,0.5)',
  '0 30px 60px rgba(0,0,0,0.6), 0 30px 64px rgba(0,0,0,0.5)',
  '0 32px 64px rgba(0,0,0,0.6), 0 32px 68px rgba(0,0,0,0.5)',
  '0 34px 68px rgba(0,0,0,0.6), 0 34px 72px rgba(0,0,0,0.5)',
  '0 36px 72px rgba(0,0,0,0.6), 0 36px 76px rgba(0,0,0,0.5)',
  '0 38px 76px rgba(0,0,0,0.6), 0 38px 80px rgba(0,0,0,0.5)',
  '0 40px 80px rgba(0,0,0,0.6), 0 40px 84px rgba(0,0,0,0.5)',
  '0 42px 84px rgba(0,0,0,0.6), 0 42px 88px rgba(0,0,0,0.5)',
  '0 44px 88px rgba(0,0,0,0.6), 0 44px 92px rgba(0,0,0,0.5)',
  '0 46px 92px rgba(0,0,0,0.6), 0 46px 96px rgba(0,0,0,0.5)',
];

type AppComponents = Components<Omit<Theme, 'components' | 'palette'> & CssVarsTheme>;
// ============================================
// COMPONENT OVERRIDES
// ============================================
const components: AppComponents = {
  MuiCssBaseline: {
    styleOverrides: {
      '@font-face': [
        {
          fontFamily: 'Bebas Neue',
          fontStyle: 'normal',
          fontWeight: 400,
          fontDisplay: 'swap',
          src: 'url(https://fonts.gstatic.com/s/bebasneue/v8/JTUSjIg1_i6t8kCHKm459Wlhyw.woff2) format("woff2")',
          unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
        },
        {
          fontFamily: 'Inter',
          fontStyle: 'normal',
          fontWeight: '100 900',
          fontDisplay: 'swap',
          src: 'url(https://fonts.gstatic.com/s/inter/v19/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2) format("woff2")',
          unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
        },
      ],
      html: {
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      },
      body: {
        backgroundColor: '#121212',
        color: '#F5F0E8',
        scrollbarWidth: 'thin',
        scrollbarColor: '#333333 transparent',
      },
      '*::-webkit-scrollbar': {
        width: 8,
        height: 8,
      },
      '*::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '*::-webkit-scrollbar-thumb': {
        backgroundColor: '#333333',
        borderRadius: 4,
      },
      '*::-webkit-scrollbar-thumb:hover': {
        backgroundColor: '#444444',
      },
      '*::-webkit-scrollbar-corner': {
        background: 'transparent',
      },
    },
  },
  MuiPaper: {
    defaultProps: {
      elevation: 0,
      variant: 'outlined',
    },
    styleOverrides: {
      root: {
        backgroundImage: 'none',
        border: '1px solid #333333',
      },
      outlined: {
        borderColor: '#333333',
        '&:hover': {
          borderColor: '#444444',
        },
      },
      elevation1: {
        boxShadow: shadows[1],
      },
      elevation2: {
        boxShadow: shadows[2],
      },
      elevation3: {
        boxShadow: shadows[3],
      },
    },
  },
  MuiCard: {
    defaultProps: {
      variant: 'outlined',
    },
    styleOverrides: {
      root: {
        backgroundColor: '#1E1E1E',
        border: '1px solid #333333',
        borderRadius: 10,
        transition: 'border-color 200ms ease, box-shadow 200ms ease',
        '&:hover': {
          borderColor: '#444444',
        },
      },
    },
  },
  MuiCardContent: {
    styleOverrides: {
      root: {
        padding: '20px',
        '&:last-child': {
          paddingBottom: '20px',
        },
      },
    },
  },
  MuiButton: {
    defaultProps: {
      disableElevation: true,
      size: 'medium',
    },
    styleOverrides: {
      root: {
        borderRadius: 6,
        padding: '10px 20px',
        fontWeight: 600,
        fontSize: '0.875rem',
        textTransform: 'none',
        letterSpacing: '0.02em',
        transition: 'all 150ms ease',
        "&.MuiButton-contained.MuiButton-colorPrimary": {
          backgroundColor: '#C9A96E',
          color: '#121212',
          '&:hover': {
            backgroundColor: '#D8C194',
          },
        },
        "&.MuiButton-contained.MuiButton-colorSecondary": {
          backgroundColor: '#C1292E',
          color: '#F5F0E8',
          '&:hover': {
            backgroundColor: '#D45458',
          },
        },
        "&.MuiButton-outlinedPrimary": {
          borderColor: '#C9A96E',
          color: '#C9A96E',
          '&:hover': {
            backgroundColor: 'rgba(201, 169, 110, 0.12)',
            borderColor: '#D8C194',
          },
        }
      },
      contained: {
        boxShadow: 'none',
        '&:hover': {
          boxShadow: '0 4px 12px rgba(201, 169, 110, 0.3)',
          transform: 'translateY(-1px)',
        },
        '&:active': {
          transform: 'translateY(0)',
        },
      },
      outlined: {
        borderWidth: '1.5px',
        '&:hover': {
          borderWidth: '1.5px',
        },
      },
      text: {
        '&:hover': {
          backgroundColor: 'rgba(201, 169, 110, 0.12)',
        },
      },
      startIcon: {
        marginRight: 8,
      },
      endIcon: {
        marginLeft: 8,
      },
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: {
        borderRadius: 6,
        '&:hover': {
          backgroundColor: 'rgba(201, 169, 110, 0.12)',
        },
      },
    },
  },
  MuiTextField: {
    defaultProps: {
      size: 'small',
      variant: 'outlined',
    },
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          backgroundColor: '#1E1E1E',
          borderRadius: 6,
          '& fieldset': {
            borderColor: '#333333',
            borderWidth: '1.5px',
          },
          '&:hover fieldset': {
            borderColor: '#555555',
          },
          '&.Mui-focused fieldset': {
            borderColor: '#C9A96E',
            borderWidth: '2px',
          },
          '&.Mui-error fieldset': {
            borderColor: '#CF6679',
          },
          '& input': {
            color: '#F5F0E8',
            '&::placeholder': {
              color: '#6E6E6E',
              opacity: 1,
            },
          },
        },
        '& .MuiInputLabel-root': {
          color: '#A0A0A0',
          '&.Mui-focused': {
            color: '#C9A96E',
          },
        },
        '& .MuiFormHelperText-root': {
          color: '#A0A0A0',
        },
      },
    },
  },
  MuiSelect: {
    styleOverrides: {
      select: {
        '&:focus': {
          backgroundColor: 'rgba(201, 169, 110, 0.08)',
        },
      },
      icon: {
        color: '#A0A0A0',
      },
    },
  },
  MuiMenu: {
    styleOverrides: {
      paper: {
        backgroundColor: '#1E1E1E',
        border: '1px solid #333333',
        borderRadius: 8,
        boxShadow: shadows[4],
      },
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: {
        color: '#F5F0E8',
        '&:hover': {
          backgroundColor: 'rgba(201, 169, 110, 0.12)',
        },
        '&.Mui-selected': {
          backgroundColor: 'rgba(201, 169, 110, 0.16)',
          '&:hover': {
            backgroundColor: 'rgba(201, 169, 110, 0.24)',
          },
        },
      },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: 4,
        fontWeight: 500,
        fontSize: '0.75rem',
      },
      sizeSmall: {
        height: 22,
        fontSize: '0.7rem',
      },
      colorPrimary: {
        backgroundColor: 'rgba(201, 169, 110, 0.2)',
        color: '#D8C194',
      },
      colorSecondary: {
        backgroundColor: 'rgba(193, 41, 46, 0.2)',
        color: '#D45458',
      },
      colorSuccess: {
        backgroundColor: 'rgba(111, 207, 151, 0.2)',
        color: '#9AE6B8',
      },
      colorWarning: {
        backgroundColor: 'rgba(232, 184, 77, 0.2)',
        color: '#F0D17A',
      },
      colorError: {
        backgroundColor: 'rgba(207, 102, 121, 0.2)',
        color: '#E89AA0',
      },
      outlined: {
        borderWidth: '1.5px',
      },
    },
  },
  MuiTableContainer: {
    styleOverrides: {
      root: {
        backgroundColor: '#1E1E1E',
        border: '1px solid #333333',
        borderRadius: 10,
        overflow: 'hidden',
      },
    },
  },
  MuiTableHead: {
    styleOverrides: {
      root: {
        backgroundColor: '#2A2A2A',
        '& .MuiTableCell-head': {
          color: '#F5F0E8',
          fontWeight: 600,
          fontSize: '0.75rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          borderBottom: '1px solid #333333',
          padding: '14px 16px',
        },
      },
    },
  },
  MuiTableBody: {
    styleOverrides: {
      root: {
        '& .MuiTableRow-root': {
          '&:hover': {
            backgroundColor: 'rgba(201, 169, 110, 0.06)',
          },
          '&:last-child .MuiTableCell-root': {
            borderBottom: 'none',
          },
        },
      },
    },
  },
  MuiTableCell: {
    styleOverrides: {
      root: {
        borderBottom: '1px solid #333333',
        color: '#F5F0E8',
        padding: '14px 16px',
      },
      body: {
        fontSize: '0.875rem',
      },
    },
  },
  MuiTableRow: {
    styleOverrides: {
      root: {
        transition: 'background-color 150ms ease',
      },
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: {
        backgroundColor: '#1E1E1E',
        border: '1px solid #333333',
        borderRadius: 14,
        boxShadow: shadows[6],
      },
    },
  },
  MuiDialogTitle: {
    styleOverrides: {
      root: {
        padding: '20px 24px 12px',
        fontFamily: "'Bebas Neue', 'Inter', sans-serif",
        fontSize: '1.5rem',
        fontWeight: 400,
        color: '#F5F0E8',
      },
    },
  },
  MuiDialogContent: {
    styleOverrides: {
      root: {
        padding: '0 24px 12px',
      },
    },
  },
  MuiDialogActions: {
    styleOverrides: {
      root: {
        padding: '12px 24px 20px',
        gap: 8,
      },
    },
  },
  MuiAppBar: {
    defaultProps: {
      elevation: 0,
      position: 'sticky' as const,
    },
    styleOverrides: {
      root: {
        backgroundColor: '#1E1E1E',
        borderBottom: '1px solid #333333',
        boxShadow: 'none',
      },
    },
  },
  MuiToolbar: {
    styleOverrides: {
      root: {
        minHeight: 64,
        '@media (min-width: 600px)': {
          minHeight: 64,
        },
      },
    },
  },
  MuiDrawer: {
    styleOverrides: {
      paper: {
        backgroundColor: '#1E1E1E',
        borderRight: '1px solid #333333',
        boxShadow: shadows[3],
      },
    },
  },
  MuiListItemButton: {
    styleOverrides: {
      root: {
        borderRadius: 6,
        margin: '4px 8px',
        padding: '10px 14px',
        '&:hover': {
          backgroundColor: 'rgba(201, 169, 110, 0.12)',
        },
        '&.Mui-selected': {
          backgroundColor: 'rgba(201, 169, 110, 0.16)',
          color: '#C9A96E',
          '&:hover': {
            backgroundColor: 'rgba(201, 169, 110, 0.24)',
          },
          '& .MuiListItemIcon-root': {
            color: '#C9A96E',
          },
        },
      },
    },
  },
  MuiListItemIcon: {
    styleOverrides: {
      root: {
        color: '#A0A0A0',
        minWidth: 40,
      },
    },
  },
  MuiListItemText: {
    styleOverrides: {
      primary: {
        fontWeight: 500,
        fontSize: '0.9375rem',
        color: '#F5F0E8',
      },
    },
  },
  MuiDivider: {
    styleOverrides: {
      root: {
        borderColor: '#333333',
      },
    },
  },
  MuiAlert: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        border: '1px solid',
        "&.MuiAlert-standardSuccess": {
          backgroundColor: 'rgba(111, 207, 151, 0.15)',
          borderColor: 'rgba(111, 207, 151, 0.3)',
          color: '#9AE6B8',
        },
        "&.MuiAlert-standardWarning": {
          backgroundColor: 'rgba(232, 184, 77, 0.15)',
          borderColor: 'rgba(232, 184, 77, 0.3)',
          color: '#F0D17A',
        },
        "&.MuiAlert-standardError": {
          backgroundColor: 'rgba(207, 102, 121, 0.15)',
          borderColor: 'rgba(207, 102, 121, 0.3)',
          color: '#E89AA0',
        },
        "&.MuiAlert-standardInfo": {
          backgroundColor: 'rgba(201, 169, 110, 0.15)',
          borderColor: 'rgba(201, 169, 110, 0.3)',
          color: '#D8C194',
        }
      },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        backgroundColor: '#2A2A2A',
        border: '1px solid #333333',
        borderRadius: 6,
        fontSize: '0.75rem',
        padding: '8px 12px',
        boxShadow: shadows[3],
      },
      arrow: {
        color: '#2A2A2A',
      },
    },
  },
  MuiTabs: {
    styleOverrides: {
      root: {
        minHeight: 48,
      },
      indicator: {
        height: 3,
        borderRadius: '3px 3px 0 0',
        backgroundColor: '#C9A96E',
      },
    },
  },
  MuiTab: {
    styleOverrides: {
      root: {
        fontFamily: "'Inter', sans-serif",
        fontWeight: 500,
        fontSize: '0.875rem',
        textTransform: 'none',
        color: '#A0A0A0',
        minHeight: 48,
        '&.Mui-selected': {
          color: '#C9A96E',
          fontWeight: 600,
        },
      },
    },
  },
  MuiToggleButtonGroup: {
    styleOverrides: {
      root: {
        backgroundColor: '#1E1E1E',
        border: '1px solid #333333',
        borderRadius: 6,
      },
    },
  },
  MuiToggleButton: {
    styleOverrides: {
      root: {
        fontFamily: "'Inter', sans-serif",
        fontWeight: 500,
        fontSize: '0.8125rem',
        textTransform: 'none',
        color: '#A0A0A0',
        borderColor: '#333333',
        '&:hover': {
          backgroundColor: 'rgba(201, 169, 110, 0.12)',
        },
        '&.Mui-selected': {
          backgroundColor: 'rgba(201, 169, 110, 0.2)',
          color: '#C9A96E',
          borderColor: '#C9A96E',
          '&:hover': {
            backgroundColor: 'rgba(201, 169, 110, 0.28)',
          },
        },
      },
    },
  },
  MuiFormControlLabel: {
    styleOverrides: {
      root: {
        '& .MuiTypography-root': {
          color: '#F5F0E8',
        },
      },
    },
  },
  MuiCheckbox: {
    styleOverrides: {
      root: {
        color: '#A0A0A0',
        '&.Mui-checked': {
          color: '#C9A96E',
        },
      },
    },
  },
  MuiRadio: {
    styleOverrides: {
      root: {
        color: '#A0A0A0',
        '&.Mui-checked': {
          color: '#C9A96E',
        },
      },
    },
  },
  MuiSwitch: {
    styleOverrides: {
      root: {
        '& .MuiSwitch-switchBase.Mui-checked': {
          color: '#C9A96E',
          '& + .MuiSwitch-track': {
            backgroundColor: '#C9A96E',
          },
        },
        '& .MuiSwitch-track': {
          backgroundColor: '#333333',
          opacity: 1,
        },
      },
    },
  },
  MuiAvatar: {
    styleOverrides: {
      root: {
        backgroundColor: '#2A2A2A',
        color: '#F5F0E8',
        fontWeight: 600,
      },
    },
  },
  MuiBreadcrumbs: {
    styleOverrides: {
      root: {
        '& .MuiBreadcrumbs-li': {
          color: '#A0A0A0',
        },
        '& .MuiBreadcrumbs-separator': {
          color: '#6E6E6E',
        },
      },
    },
  },
  MuiPaginationItem: {
    styleOverrides: {
      root: {
        color: '#F5F0E8',
        borderColor: '#333333',
        '&:hover': {
          backgroundColor: 'rgba(201, 169, 110, 0.12)',
          borderColor: '#C9A96E',
        },
        '&.Mui-selected': {
          backgroundColor: '#C9A96E',
          color: '#121212',
          borderColor: '#C9A96E',
          '&:hover': {
            backgroundColor: '#D8C194',
          },
        },
      },
    },
  },
  MuiLinearProgress: {
    styleOverrides: {
      root: {
        borderRadius: 4,
        backgroundColor: '#2A2A2A',
        height: 6,
      },
      colorPrimary: {
        backgroundColor: '#C9A96E',
      },
    },
  },
  MuiCircularProgress: {
    styleOverrides: {
      root: {
        color: '#C9A96E',
      },
    },
  },
  MuiBackdrop: {
    styleOverrides: {
      root: {
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
      },
    },
  },
  MuiLink: {
    styleOverrides: {
      root: {
        color: '#C9A96E',
        fontWeight: 500,
        '&:hover': {
          color: '#D8C194',
        },
      },
    },
  },
};



declare module '@mui/material/styles' {
  interface Theme {
    custom: {
      palette: {
        gold: string,
        goldLight: string,
        goldDark: string,
        deepRed: string,
        deepRedLight: string,
        backgroundDefault: string,
        backgroundPaper: string,
        backgroundVariant: string,
        textPrimary: string,
        textSecondary: string,
        divider: string,
      },
      status: {
        completed: string,
        inProgress: string,
        cancelled: string,
        pending: string,
      },
          borderRadius: {
      sm: 3,
      md: 4,
      lg: 6,
      xl: 8,
    },
      transitions: {
        fast: string,
        normal: string,
        slow: string,
      },
    }
  }
  interface ThemeOptions {
    custom?: Theme['custom']
  }
}



// ============================================
// CREAR TEMA FINAL
// ============================================
export const theme = createTheme({
  palette,
  typography,
  shape,
  shadows,
  components,
  // Custom properties for easy access
  custom: {
    palette: {
      gold: '#C9A96E',
      goldLight: '#D8C194',
      goldDark: '#A68B5A',
      deepRed: '#C1292E',
      deepRedLight: '#D45458',
      backgroundDefault: '#121212',
      backgroundPaper: '#1E1E1E',
      backgroundVariant: '#2A2A2A',
      textPrimary: '#F5F0E8',
      textSecondary: '#A0A0A0',
      divider: '#333333',
    },
    status: {
      completed: '#6FCF97',
      inProgress: '#E8B84D',
      cancelled: '#CF6679',
      pending: '#A0A0A0',
    },
    borderRadius: {
      sm: 3,
      md: 4,
      lg: 6,
      xl: 8,
    },
    transitions: {
      fast: '150ms ease',
      normal: '200ms ease',
      slow: '300ms ease',
    },
  },
});

export type AppTheme = typeof theme;

// ============================================
// PROVIDER WRAPPER CON CSS VARS
// ============================================
interface ThemeProviderWrapperProps {
  children: ReactNode;
}

export function ThemeProviderWrapper({ children }: ThemeProviderWrapperProps) {
  return (
      <MuiThemeProvider theme={theme}>
        {children}
      </MuiThemeProvider>
  );
}

// Export theme as default for backward compatibility
export default theme;