import React, { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { usersService, UserRole, UserRow } from "../../services/api/users";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const roleOptions: Array<{ label: string; value: UserRole }> = [
  { label: "Administrador", value: "admin" },
  { label: "RH", value: "hr" },
  { label: "Supervisor", value: "supervisor" },
  { label: "Coordenador", value: "coordinator" },
  { label: "Gerente", value: "manager" },
  { label: "Colaborador", value: "employee" },
];

const UsersPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const heroSx = {
    p: 3,
    borderRadius: 4,
    boxShadow: "0 18px 35px rgba(15, 23, 42, 0.08)",
  };
  const panelSx = {
    p: 3,
    borderRadius: 4,
    boxShadow: "0 16px 32px rgba(15, 23, 42, 0.06)",
  };
  const cardSx = {
    p: 2,
    borderRadius: 3,
    border: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    boxShadow: "0 12px 24px rgba(15, 23, 42, 0.06)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
    "&:hover": { transform: "translateY(-2px)", boxShadow: 4 },
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const resp = await usersService.list();
      setUsers(resp.users);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar usuarios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((item) => {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.employee?.employee_code || "").toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || item.role === roleFilter;
      return matchesQuery && matchesRole;
    });
  }, [users, query, roleFilter]);

  const handleRoleChange = async (target: UserRow, role: UserRole) => {
    setError("");
    setSavingId(target.id);
    try {
      await usersService.updateRole(target.id, role);
      await loadUsers();
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar perfil");
    } finally {
      setSavingId(null);
    }
  };

  const handleStatusChange = async (target: UserRow, isActive: boolean) => {
    setError("");
    setSavingId(target.id);
    try {
      await usersService.updateStatus(target.id, isActive);
      await loadUsers();
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar status");
    } finally {
      setSavingId(null);
    }
  };

  const renderRoleChip = (role: UserRole) => {
    const label =
      roleOptions.find((item) => item.value === role)?.label || role.toUpperCase();
    return <Chip label={label} size="small" variant="outlined" />;
  };

  const totalActive = useMemo(() => users.filter((u) => u.is_active).length, [users]);
  const totalInactive = useMemo(() => users.filter((u) => !u.is_active).length, [users]);

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      <Stack spacing={3}>
        <Paper sx={heroSx}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Gestao de usuarios
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Defina perfis e status de acesso para colaboradores.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip label={`Ativos: ${totalActive}`} />
              <Chip label={`Inativos: ${totalInactive}`} variant="outlined" />
              <Button variant="text" onClick={() => navigate("/")}>
                Voltar
              </Button>
            </Stack>
          </Stack>
        </Paper>

        <Paper sx={panelSx}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              label="Buscar por nome, email ou codigo"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              fullWidth
            />
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Perfil</InputLabel>
              <Select
                label="Perfil"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as UserRole | "all")}
              >
                <MenuItem value="all">Todos</MenuItem>
                {roleOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Paper>

        <Paper sx={panelSx}>
          {error && (
            <Typography variant="body2" color="error" mb={2}>
              {error}
            </Typography>
          )}
          {loading ? (
            <Typography variant="body2" color="text.secondary">
              Carregando usuarios...
            </Typography>
          ) : filteredUsers.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Nenhum usuario encontrado.
            </Typography>
          ) : (
            <Stack spacing={2}>
              {filteredUsers.map((item) => {
                const isSelf = item.id === user?.id;
                const initials = item.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <Paper key={item.id} sx={cardSx}>
                    <Stack spacing={2}>
                      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                        <Stack direction="row" spacing={2} sx={{ flex: 1 }}>
                          <Avatar
                            sx={{
                              bgcolor: "primary.main",
                              width: 48,
                              height: 48,
                              fontWeight: 700,
                            }}
                          >
                            {initials}
                          </Avatar>
                          <Box>
                            <Typography fontWeight={600}>{item.name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {item.email}
                            </Typography>
                            <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
                              {renderRoleChip(item.role)}
                              {!item.is_active && (
                                <Chip label="Inativo" size="small" color="warning" />
                              )}
                              {item.employee?.employee_code && (
                                <Chip
                                  label={`Codigo: ${item.employee.employee_code}`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Stack>
                          </Box>
                        </Stack>

                        <Box sx={{ minWidth: 220 }}>
                          <FormControl fullWidth>
                            <InputLabel>Perfil</InputLabel>
                            <Select
                              label="Perfil"
                              value={item.role}
                              onChange={(e) =>
                                handleRoleChange(item, e.target.value as UserRole)
                              }
                              disabled={isSelf || savingId === item.id}
                            >
                              {roleOptions.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                  {option.label}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Box>

                        <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 160 }}>
                          <Typography variant="body2" color="text.secondary">
                            Ativo
                          </Typography>
                          <Switch
                            checked={item.is_active}
                            onChange={(e) => handleStatusChange(item, e.target.checked)}
                            disabled={isSelf || savingId === item.id}
                          />
                        </Stack>
                      </Stack>

                      {item.employee && (
                        <>
                          <Divider />
                          <Stack direction="row" spacing={2} flexWrap="wrap">
                            {item.employee.department && (
                              <Typography variant="caption" color="text.secondary">
                                Dept: {item.employee.department}
                              </Typography>
                            )}
                            {item.employee.position && (
                              <Typography variant="caption" color="text.secondary">
                                Cargo: {item.employee.position}
                              </Typography>
                            )}
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </Paper>
                );
              })}
            </Stack>
          )}
        </Paper>
      </Stack>
    </Box>
  );
};

export default UsersPage;
