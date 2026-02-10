import React from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

type NavItem = {
  label: string;
  path: string;
  icon: React.ElementType;
};

const mainNav: NavItem[] = [
  { label: "Dashboard", path: "/", icon: DashboardRoundedIcon },
  { label: "Historico", path: "/historico", icon: HistoryRoundedIcon },
  { label: "Relatorios", path: "/relatorios", icon: BarChartRoundedIcon },
];

const adminNav: NavItem[] = [
  { label: "Dashboard Admin", path: "/admin/dashboard", icon: DashboardRoundedIcon },
  { label: "Locais Permitidos", path: "/admin/work-locations", icon: LocationOnRoundedIcon },
  { label: "Escalas", path: "/admin/work-schedules", icon: CalendarMonthRoundedIcon },
  { label: "Usuarios", path: "/admin/users", icon: PeopleRoundedIcon },
  { label: "Configuracoes", path: "/admin/settings", icon: TuneRoundedIcon },
];

const privilegedRoles = ["admin", "hr", "supervisor", "coordinator"];

const normalizeRole = (value?: string) => {
  if (!value) return "Colaborador";
  const map: Record<string, string> = {
    admin: "Administrador",
    hr: "RH",
    supervisor: "Supervisor",
    coordinator: "Coordenador",
    manager: "Gerente",
    employee: "Colaborador",
  };
  return map[value] || value;
};

export default function AppSidebar({
  drawerWidth,
  collapsedWidth,
  collapsed,
  mobileOpen,
  onClose,
  variantMobile,
}: {
  drawerWidth: number;
  collapsedWidth: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onClose: () => void;
  variantMobile: boolean;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [adminOpen, setAdminOpen] = React.useState(true);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "US";

  const handleNavigate = (path: string) => {
    navigate(path);
    if (variantMobile) onClose();
  };

  const renderNavItem = (item: NavItem) => {
    const selected =
      location.pathname === item.path ||
      (item.path !== "/" && location.pathname.startsWith(item.path));
    const Icon = item.icon;
    const button = (
      <ListItemButton
        key={item.path}
        selected={selected}
        onClick={() => handleNavigate(item.path)}
        sx={{
          py: 1.1,
          px: collapsed ? 1 : 1.4,
          mb: 0.6,
        }}
      >
        <ListItemIcon sx={{ minWidth: collapsed ? 0 : 38, mr: collapsed ? 0 : 0.5 }}>
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: 1.8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: selected ? "rgba(0,149,48,0.16)" : "rgba(15,31,23,0.06)",
              color: selected ? "primary.main" : "text.secondary",
            }}
          >
            <Icon sx={{ fontSize: 18 }} />
          </Box>
        </ListItemIcon>
        {!collapsed && <ListItemText primary={item.label} />}
      </ListItemButton>
    );

    if (collapsed) {
      return (
        <Tooltip key={item.path} title={item.label} placement="right">
          {button}
        </Tooltip>
      );
    }
    return button;
  };

  const sidebarContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", px: 1.2, py: 1.2 }}>
      <Box
        sx={{
          borderRadius: 3,
          border: "1px solid rgba(15,31,23,0.08)",
          bgcolor: "rgba(255,255,255,0.72)",
          p: collapsed ? 1 : 1.5,
          mb: 1.2,
        }}
      >
        <Stack direction={collapsed ? "column" : "row"} spacing={1.2} alignItems="center">
          <Avatar
            sx={{
              width: collapsed ? 38 : 46,
              height: collapsed ? 38 : 46,
              bgcolor: "primary.main",
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
          {!collapsed && (
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="body2" fontWeight={700} noWrap>
                {user?.name || "Usuario"}
              </Typography>
              <Chip
                size="small"
                label={normalizeRole(user?.role)}
                sx={{ mt: 0.8, height: 22, fontSize: 11 }}
              />
            </Box>
          )}
        </Stack>
      </Box>

      <List disablePadding>
        {!collapsed && (
          <Typography variant="caption" color="text.secondary" sx={{ px: 1.5, pb: 0.7 }}>
            Navegacao
          </Typography>
        )}
        {mainNav.map(renderNavItem)}
      </List>

      {user && privilegedRoles.includes(user.role) && (
        <>
          <Divider sx={{ my: 1.2 }} />
          <List disablePadding>
            <ListItemButton
              onClick={() => setAdminOpen((prev) => !prev)}
              sx={{ py: 1.1, px: collapsed ? 1 : 1.4, mb: 0.6 }}
            >
              <ListItemIcon sx={{ minWidth: collapsed ? 0 : 38, mr: collapsed ? 0 : 0.5 }}>
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: 1.8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "rgba(15,31,23,0.06)",
                    color: "text.secondary",
                  }}
                >
                  <ShieldRoundedIcon sx={{ fontSize: 18 }} />
                </Box>
              </ListItemIcon>
              {!collapsed && (
                <>
                  <ListItemText primary="Administracao" />
                  {adminOpen ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
                </>
              )}
            </ListItemButton>

            <Collapse in={adminOpen || collapsed} timeout="auto" unmountOnExit>
              {adminNav.map(renderNavItem)}
            </Collapse>
          </List>
        </>
      )}

      <Box sx={{ mt: "auto", pt: 1 }}>
        <Button
          variant="text"
          color="inherit"
          startIcon={<LogoutRoundedIcon />}
          onClick={logout}
          sx={{
            width: "100%",
            justifyContent: collapsed ? "center" : "flex-start",
            px: collapsed ? 1 : 1.5,
            color: "text.secondary",
          }}
        >
          {!collapsed && "Sair"}
        </Button>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={variantMobile ? "temporary" : "permanent"}
      open={variantMobile ? mobileOpen : true}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        width: collapsed ? collapsedWidth : drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: collapsed ? collapsedWidth : drawerWidth,
          boxSizing: "border-box",
          overflowX: "hidden",
        },
      }}
    >
      {sidebarContent}
    </Drawer>
  );
}
