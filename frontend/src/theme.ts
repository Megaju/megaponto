import { alpha, createTheme } from "@mui/material/styles";

const primary = "#009530";
const ink = "#0f1f17";
const slate = "#4d5e56";
const bg = "#eef2ef";
const surface = "#f9fcf9";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: primary,
      dark: "#007527",
      light: "#2db062",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#1c3a2d",
      dark: "#13271e",
      light: "#385647",
    },
    background: {
      default: bg,
      paper: surface,
    },
    text: {
      primary: ink,
      secondary: slate,
    },
    divider: "rgba(15,31,23,0.10)",
    success: { main: "#0d8a38" },
    warning: { main: "#c47f00" },
    error: { main: "#d43f3f" },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: '"Poppins", "Segoe UI", sans-serif',
    h1: { fontWeight: 700, letterSpacing: -0.6 },
    h2: { fontWeight: 700, letterSpacing: -0.5 },
    h3: { fontWeight: 700, letterSpacing: -0.3 },
    h4: { fontWeight: 700, letterSpacing: -0.2 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    body1: { letterSpacing: 0.1 },
    body2: { letterSpacing: 0.1 },
    button: {
      textTransform: "none",
      fontWeight: 600,
      letterSpacing: 0.15,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: bg,
          color: ink,
          fontFeatureSettings: '"ss01" on, "cv01" on',
        },
        "#root": {
          minHeight: "100vh",
          backgroundColor: bg,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: alpha("#f4f7f4", 0.94),
          borderBottom: "1px solid rgba(15,31,23,0.08)",
          backdropFilter: "blur(14px)",
          boxShadow: "none",
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: "#f6faf6",
          borderRight: "1px solid rgba(15,31,23,0.08)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: surface,
          border: "1px solid rgba(15,31,23,0.06)",
          borderRadius: 20,
          boxShadow: "0 16px 40px rgba(10, 22, 17, 0.06), 0 2px 10px rgba(10, 22, 17, 0.05)",
          transition: "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          paddingLeft: 18,
          paddingRight: 18,
          minHeight: 42,
        },
        contained: {
          boxShadow: "0 10px 26px rgba(0, 149, 48, 0.22)",
          "&:hover": {
            boxShadow: "0 14px 34px rgba(0, 149, 48, 0.30)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 600,
          backgroundColor: alpha(primary, 0.10),
          color: "#0c6b2a",
          border: "1px solid rgba(0,149,48,0.14)",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: "#ffffff",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(15,31,23,0.18)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(15,31,23,0.28)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: primary,
            borderWidth: 2,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: alpha(primary, 0.08),
          color: ink,
          fontWeight: 700,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          "&.Mui-selected": {
            backgroundColor: alpha(primary, 0.14),
            color: primary,
          },
          "&.Mui-selected:hover": {
            backgroundColor: alpha(primary, 0.18),
          },
        },
      },
    },
  },
});

export default theme;
