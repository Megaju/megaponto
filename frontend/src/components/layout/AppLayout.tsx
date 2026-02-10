import React, { ReactNode, useEffect, useMemo, useState } from "react";
import { AppBar, Box, Chip, IconButton, Stack, Toolbar, Typography, useMediaQuery } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ViewSidebarIcon from "@mui/icons-material/ViewSidebar";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useTheme } from "@mui/material/styles";
import { useLocation } from "react-router-dom";
import AppSidebar from "./AppSidebar";

const drawerWidth = 290;
const collapsedWidth = 92;

const PAGE_LABELS: Record<string, string> = {
  "/": "Painel do colaborador",
  "/historico": "Historico de registros",
  "/relatorios": "Relatorios",
  "/admin/dashboard": "Dashboard administrativo",
  "/admin/work-locations": "Locais permitidos",
  "/admin/work-schedules": "Escalas e jornadas",
  "/admin/users": "Usuarios e perfis",
  "/admin/settings": "Configuracoes",
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [now, setNow] = useState(new Date());

  const pageTitle = useMemo(() => {
    if (PAGE_LABELS[location.pathname]) return PAGE_LABELS[location.pathname];
    const dynamicAdmin = Object.keys(PAGE_LABELS).find(
      (key) => key !== "/" && location.pathname.startsWith(key),
    );
    if (dynamicAdmin) return PAGE_LABELS[dynamicAdmin];
    return "Sistema de ponto";
  }, [location.pathname]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", backgroundColor: "background.default" }}>
      <AppBar
        position="fixed"
        color="transparent"
        elevation={0}
        sx={{
          zIndex: (t) => t.zIndex.drawer + 1,
          ml: { xs: 0, md: collapsed ? `${collapsedWidth}px` : `${drawerWidth}px` },
          width: {
            xs: "100%",
            md: `calc(100% - ${collapsed ? collapsedWidth : drawerWidth}px)`,
          },
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 68, md: 74 }, px: { xs: 1, md: 2 } }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
            {isMobile ? (
              <IconButton onClick={() => setMobileOpen((prev) => !prev)} edge="start" aria-label="abrir menu">
                <MenuIcon />
              </IconButton>
            ) : (
              <IconButton onClick={() => setCollapsed((prev) => !prev)} edge="start" aria-label="alternar menu">
                <ViewSidebarIcon />
              </IconButton>
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.2 }}>
                Plataforma
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  lineHeight: 1.2,
                }}
              >
                {pageTitle}
              </Typography>
            </Box>
          </Stack>

          <Chip
            icon={<CalendarMonthIcon sx={{ color: "inherit !important" }} />}
            label={format(now, "dd/MM/yyyy HH:mm", { locale: ptBR })}
            sx={{
              bgcolor: "rgba(0,149,48,0.10)",
              color: "primary.dark",
              border: "1px solid rgba(0,149,48,0.20)",
              fontWeight: 700,
            }}
          />
        </Toolbar>
      </AppBar>

      <AppSidebar
        drawerWidth={drawerWidth}
        collapsedWidth={collapsedWidth}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        variantMobile={isMobile}
      />

      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Toolbar sx={{ minHeight: { xs: 68, md: 74 } }} />
        <Box
          sx={{
            px: { xs: 1.5, sm: 2.5, md: 3.5 },
            py: { xs: 2, md: 3 },
            width: "100%",
            flex: 1,
          }}
        >
          <Box sx={{ width: "100%", maxWidth: 1520, mx: "auto" }}>{children}</Box>
        </Box>
      </Box>
    </Box>
  );
}
