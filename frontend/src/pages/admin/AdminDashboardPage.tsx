import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";
import UploadIcon from "@mui/icons-material/Upload";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as ChartTooltip, Legend } from "recharts";
import { jsPDF } from "jspdf";
import { adminDashboardService, AdminDashboardResponse, ReprocessLogItem } from "../../services/api/adminDashboard";
import { settingsService } from "../../services/api/settings";
import { useNavigate } from "react-router-dom";

type PeriodKey = "day" | "week" | "month";

const formatDate = (value?: string | Date | null) => {
  if (!value) return "--";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return date.toLocaleDateString("pt-BR");
};

const formatTime = (value?: string | Date | null) => {
  if (!value) return "--";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
};

const toISODate = (date: Date) => date.toISOString().slice(0, 10);

const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<AdminDashboardResponse | null>(null);
  const [period, setPeriod] = useState<PeriodKey>("day");
  const [date, setDate] = useState(() => toISODate(new Date()));
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [department, setDepartment] = useState("all");
  const [scheduleId, setScheduleId] = useState("all");
  const [reprocessLogs, setReprocessLogs] = useState<ReprocessLogItem[]>([]);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsSearch, setLogsSearch] = useState("");
  const [logsLoading, setLogsLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [reprocessLoading, setReprocessLoading] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "default",
  );
  const lastNotificationRef = useRef<string>("");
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
  };

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params: Record<string, string> = { date };
      if (start && end) {
        params.start = start;
        params.end = end;
      }
      if (department) params.department = department;
      if (scheduleId) params.schedule_id = scheduleId;
      const response = await adminDashboardService.get(params);
      setData(response);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar dashboard administrativo.");
    } finally {
      setLoading(false);
    }
  }, [date, start, end, department, scheduleId]);

  const loadSettings = useCallback(async () => {
    try {
      const resp = await settingsService.get();
      setLogoPreview(resp.settings.admin_logo_data || null);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar configuracoes.");
    }
  }, []);

  const loadLogs = useCallback(async () => {
    try {
      setLogsLoading(true);
      const resp = await adminDashboardService.getReprocessLogs({
        page: logsPage,
        per_page: 10,
        q: logsSearch || undefined,
        start: start || undefined,
        end: end || undefined,
      });
      setReprocessLogs(resp.logs);
      setLogsTotal(resp.meta?.total || 0);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar logs de reprocessamento.");
    } finally {
      setLogsLoading(false);
    }
  }, [logsPage, logsSearch, start, end]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    if (!data || typeof Notification === "undefined") return;
    if (notificationPermission !== "granted") return;
    const late = data.totals?.late || 0;
    const absent = data.totals?.absent || 0;
    if (late + absent === 0) return;
    const signature = `${date}-${late}-${absent}`;
    if (lastNotificationRef.current === signature) return;
    lastNotificationRef.current = signature;
    new Notification("Alertas de atraso e ausencia", {
      body: `Atrasos: ${late} - Ausencias: ${absent}`,
    });
  }, [data, date, notificationPermission]);

  const handleRequestPermission = async () => {
    if (typeof Notification === "undefined") return;
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
  };

  const handleLogoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result ? String(reader.result) : "";
      if (!result) return;
      setLogoPreview(result);
      await settingsService.update({ admin_logo_data: result });
    };
    reader.readAsDataURL(file);
  };

  const handleReprocess = async () => {
    try {
      setReprocessLoading(true);
      const payload = start && end ? { start, end } : {};
      await adminDashboardService.reprocessHours(payload);
      await loadLogs();
    } catch (err: any) {
      setError(err.message || "Erro ao reprocessar banco de horas.");
    } finally {
      setReprocessLoading(false);
    }
  };

  const exportCSV = () => {
    if (!data) return;
    const rows = [
      ["Tipo", "Nome", "Email", "Perfil", "Horario"],
      ...data.lists.punched.map((item) => [
        "Ponto",
        item.name,
        item.email,
        item.role,
        item.entry_time ? formatTime(item.entry_time) : "--",
      ]),
      ...data.lists.late.map((item) => [
        "Atraso",
        item.name,
        item.email,
        item.role,
        item.entry_time ? formatTime(item.entry_time) : "--",
      ]),
      ...data.lists.absent.map((item) => ["Ausencia", item.name, item.email, item.role, "--"]),
    ];

    const csv = rows.map((row) => row.map((col) => `"${String(col).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dashboard-admin-${date}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    if (!data) return;
    const doc = new jsPDF();
    const marginLeft = 14;
    let y = 16;

    doc.setFontSize(16);
    doc.text("Dashboard Administrativo", marginLeft, y);
    y += 8;
    doc.setFontSize(11);
    doc.text(`Data de referencia: ${formatDate(date)}`, marginLeft, y);
    y += 8;

    const totals = data.periods?.[period] || data.totals;
    doc.text(
      `Colaboradores: ${totals?.employees ?? 0} | Ponto: ${totals?.punched ?? 0} | Atrasos: ${totals?.late ?? 0} | Ausencias: ${totals?.absent ?? 0}`,
      marginLeft,
      y,
    );
    y += 10;

    doc.setFontSize(12);
    doc.text("Atrasos (Top 10)", marginLeft, y);
    y += 6;
    doc.setFontSize(10);
    data.lists.late.slice(0, 10).forEach((item) => {
      doc.text(`- ${item.name} - ${item.email} (${formatTime(item.entry_time)})`, marginLeft, y);
      y += 5;
    });
    if (data.lists.late.length === 0) {
      doc.text("Nenhum atraso no periodo.", marginLeft, y);
      y += 5;
    }

    y += 4;
    doc.setFontSize(12);
    doc.text("Ausencias (Top 10)", marginLeft, y);
    y += 6;
    doc.setFontSize(10);
    data.lists.absent.slice(0, 10).forEach((item) => {
      doc.text(`- ${item.name} - ${item.email}`, marginLeft, y);
      y += 5;
    });
    if (data.lists.absent.length === 0) {
      doc.text("Nenhuma ausencia no periodo.", marginLeft, y);
      y += 5;
    }

    doc.save(`dashboard-admin-${date}.pdf`);
  };

  const summaryCards = useMemo(() => {
    if (!data) return [];
    const target = data.periods?.[period] || data.totals;
    return [
      { label: "Colaboradores", value: target?.employees ?? 0 },
      { label: "Bateram ponto", value: target?.punched ?? 0 },
      { label: "Atrasos", value: target?.late ?? 0 },
      { label: "Ausencias", value: target?.absent ?? 0 },
    ];
  }, [data, period]);

  const chartData = useMemo(() => {
    if (!data?.series) return [];
    return data.series.map((item) => ({
      date: formatDate(item.date),
      Ponto: item.punched,
      Atraso: item.late,
      Ausencia: item.absent,
    }));
  }, [data]);

  const logsPages = Math.max(Math.ceil(logsTotal / 10), 1);

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, mx: "auto" }}>
      <Stack spacing={3}>
        <Paper sx={heroSx}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar sx={{ bgcolor: "primary.main", width: 52, height: 52, fontWeight: 700 }}>
                AD
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Dashboard administrativo
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Visao geral de atrasos, ausencias e registros.
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <Button variant="text" onClick={() => navigate("/")}>
                Voltar
              </Button>
              <Tooltip title="Atualizar dados">
                <Button variant="outlined" onClick={loadDashboard} startIcon={<RefreshIcon />}>
                  Atualizar
                </Button>
              </Tooltip>
            </Stack>
          </Stack>
        </Paper>

        {error && <Alert severity="error">{error}</Alert>}
        {loading && <LinearProgress />}

        <Paper sx={panelSx}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 2 }}>
              <TextField
                label="Data"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <TextField
                label="Inicio"
                type="date"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <TextField
                label="Fim"
                type="date"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Departamento</InputLabel>
                <Select
                  label="Departamento"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                >
                  <MenuItem value="all">Todos</MenuItem>
                  {data?.filters?.departments?.map((dep) => (
                    <MenuItem key={dep} value={dep}>
                      {dep}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Escala</InputLabel>
                <Select
                  label="Escala"
                  value={scheduleId}
                  onChange={(event) => setScheduleId(event.target.value)}
                >
                  <MenuItem value="all">Todas</MenuItem>
                  {data?.filters?.schedules?.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 1 }}>
              <FormControl fullWidth>
                <InputLabel>Periodo</InputLabel>
                <Select
                  label="Periodo"
                  value={period}
                  onChange={(event) => setPeriod(event.target.value as PeriodKey)}
                >
                  <MenuItem value="day">Dia</MenuItem>
                  <MenuItem value="week">Semana</MenuItem>
                  <MenuItem value="month">Mes</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2} mt={2}>
            <Button variant="contained" onClick={exportCSV} startIcon={<DownloadIcon />}>
              Exportar CSV
            </Button>
            <Button variant="outlined" onClick={exportPDF} startIcon={<DownloadIcon />}>
              Exportar PDF
            </Button>
            <Button
              variant="outlined"
              onClick={handleReprocess}
              disabled={reprocessLoading}
              startIcon={<RefreshIcon />}
            >
              {reprocessLoading ? "Reprocessando..." : "Reprocessar banco de horas"}
            </Button>
            <Button variant="outlined" onClick={handleRequestPermission} startIcon={<NotificationsActiveIcon />}>
              {notificationPermission === "granted" ? "Notificacoes ativas" : "Ativar notificacoes"}
            </Button>
            <Button variant="outlined" component="label" startIcon={<UploadIcon />}>
              Enviar logo
              <input
                hidden
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) handleLogoUpload(file);
                }}
              />
            </Button>
            {logoPreview && <Chip label="Logo carregada" color="success" variant="outlined" />}
          </Stack>
        </Paper>

        <Grid container spacing={2}>
          {summaryCards.map((card) => (
            <Grid size={{ xs: 12, md: 3 }} key={card.label}>
              <Paper sx={cardSx}>
                <Typography variant="caption" color="text.secondary">
                  {card.label}
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {card.value}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper sx={panelSx}>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Panorama do periodo
              </Typography>
              {chartData.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Sem dados para o periodo selecionado.
                </Typography>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="date" />
                    <YAxis allowDecimals={false} />
                    <ChartTooltip />
                    <Legend />
                    <Bar dataKey="Ponto" fill="#1b8f3a" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Atraso" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Ausencia" fill="#ef4444" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ ...panelSx, height: "100%" }}>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Alertas do dia
              </Typography>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="body2" color="text.secondary" mb={1}>
                    Atrasos
                  </Typography>
                  <Stack spacing={1}>
                    {data?.lists?.late?.slice(0, 6).map((item) => (
                      <Chip
                        key={item.id}
                        label={`${item.name} - ${formatTime(item.entry_time)}`}
                        color="warning"
                        variant="outlined"
                      />
                    ))}
                    {data && data.lists.late.length === 0 && (
                      <Typography variant="caption" color="text.secondary">
                        Nenhum atraso no periodo.
                      </Typography>
                    )}
                  </Stack>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="body2" color="text.secondary" mb={1}>
                    Ausencias
                  </Typography>
                  <Stack spacing={1}>
                    {data?.lists?.absent?.slice(0, 6).map((item) => (
                      <Chip key={item.id} label={item.name} color="error" variant="outlined" />
                    ))}
                    {data && data.lists.absent.length === 0 && (
                      <Typography variant="caption" color="text.secondary">
                        Nenhuma ausencia no periodo.
                      </Typography>
                    )}
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={panelSx}>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Colaboradores que bateram ponto
              </Typography>
              <Stack spacing={1}>
                {data?.lists?.punched?.map((item) => (
                  <Stack key={item.id} direction="row" justifyContent="space-between">
                    <Typography variant="body2">{item.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatTime(item.entry_time)}
                    </Typography>
                  </Stack>
                ))}
                {data && data.lists.punched.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Nenhum registro encontrado.
                  </Typography>
                )}
              </Stack>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={panelSx}>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Rankings do periodo
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Top atrasos
              </Typography>
              <Stack spacing={1} mb={2}>
                {data?.rankings?.late?.map((item) => (
                  <Stack key={item.id} direction="row" justifyContent="space-between">
                    <Typography variant="body2">{item.name}</Typography>
                    <Chip label={`${item.count}x`} size="small" color="warning" />
                  </Stack>
                ))}
                {data && data.rankings?.late?.length === 0 && (
                  <Typography variant="caption" color="text.secondary">
                    Nenhum atraso registrado.
                  </Typography>
                )}
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Top ausencias
              </Typography>
              <Stack spacing={1}>
                {data?.rankings?.absent?.map((item) => (
                  <Stack key={item.id} direction="row" justifyContent="space-between">
                    <Typography variant="body2">{item.name}</Typography>
                    <Chip label={`${item.count}x`} size="small" color="error" />
                  </Stack>
                ))}
                {data && data.rankings?.absent?.length === 0 && (
                  <Typography variant="caption" color="text.secondary">
                    Nenhuma ausencia registrada.
                  </Typography>
                )}
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <Paper sx={panelSx}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="subtitle1" fontWeight={600}>
              Log de reprocessamentos
            </Typography>
            <TextField
              label="Buscar"
              value={logsSearch}
              onChange={(event) => {
                setLogsPage(1);
                setLogsSearch(event.target.value);
              }}
              size="small"
            />
          </Stack>
          {logsLoading ? (
            <LinearProgress />
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Responsavel</TableCell>
                  <TableCell>Periodo</TableCell>
                  <TableCell align="right">Atualizacoes</TableCell>
                  <TableCell>Executado em</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reprocessLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.user?.name || "Sistema"}</TableCell>
                    <TableCell>
                      {formatDate(log.start_at)} - {formatDate(log.end_at)}
                    </TableCell>
                    <TableCell align="right">{log.updated_count}</TableCell>
                    <TableCell>{formatDate(log.created_at)}</TableCell>
                  </TableRow>
                ))}
                {reprocessLogs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Typography variant="body2" color="text.secondary">
                        Nenhum log disponivel.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mt={2}>
            <Typography variant="caption" color="text.secondary">
              Pagina {logsPage} de {logsPages}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                disabled={logsPage <= 1}
                onClick={() => setLogsPage((prev) => Math.max(prev - 1, 1))}
              >
                Anterior
              </Button>
              <Button
                variant="outlined"
                size="small"
                disabled={logsPage >= logsPages}
                onClick={() => setLogsPage((prev) => Math.min(prev + 1, logsPages))}
              >
                Proxima
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
};

export default AdminDashboardPage;
