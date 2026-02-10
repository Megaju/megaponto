import React, { useEffect, useState } from "react";
import { Box, Button, Chip, Paper, Stack, Switch, Typography } from "@mui/material";
import { settingsService, TimePolicySettings } from "../../services/api/settings";
import { useNavigate } from "react-router-dom";

type BooleanSettingKey = keyof Omit<TimePolicySettings, "admin_logo_data">;

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<TimePolicySettings>({
    allow_admin_out_of_schedule: true,
    allow_hr_out_of_schedule: true,
    allow_supervisor_out_of_schedule: true,
    allow_coordinator_out_of_schedule: true,
    allow_manager_out_of_schedule: false,
  });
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

  const load = async () => {
    try {
      setLoading(true);
      const resp = await settingsService.get();
      setForm({
        allow_admin_out_of_schedule: resp.settings.allow_admin_out_of_schedule,
        allow_hr_out_of_schedule: resp.settings.allow_hr_out_of_schedule,
        allow_supervisor_out_of_schedule: resp.settings.allow_supervisor_out_of_schedule,
        allow_coordinator_out_of_schedule: resp.settings.allow_coordinator_out_of_schedule,
        allow_manager_out_of_schedule: resp.settings.allow_manager_out_of_schedule,
        admin_logo_data: resp.settings.admin_logo_data || null,
      });
    } catch (err: any) {
      setError(err.message || "Erro ao carregar configuracoes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggle = (key: BooleanSettingKey) => {
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      await settingsService.update(form);
    } catch (err: any) {
      setError(err.message || "Erro ao salvar configuracoes");
    } finally {
      setSaving(false);
    }
  };

  const rows: Array<{ key: BooleanSettingKey; label: string; desc: string }> = [
    {
      key: "allow_admin_out_of_schedule",
      label: "Administrador",
      desc: "Pode bater ponto em qualquer horario.",
    },
    {
      key: "allow_hr_out_of_schedule",
      label: "RH",
      desc: "Pode bater ponto em qualquer horario.",
    },
    {
      key: "allow_supervisor_out_of_schedule",
      label: "Supervisor",
      desc: "Pode bater ponto em qualquer horario.",
    },
    {
      key: "allow_coordinator_out_of_schedule",
      label: "Coordenador",
      desc: "Pode bater ponto em qualquer horario.",
    },
    {
      key: "allow_manager_out_of_schedule",
      label: "Gerente",
      desc: "Pode bater ponto em qualquer horario.",
    },
  ];

  return (
    <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto" }}>
      <Stack spacing={3}>
        <Paper sx={heroSx}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Configuracoes de ponto
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Defina quais perfis podem registrar ponto fora da janela.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip label="Politica ativa" />
              <Button variant="text" onClick={() => navigate("/")}>
                Voltar
              </Button>
            </Stack>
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
              Carregando...
            </Typography>
          ) : (
            <Stack spacing={2}>
              {rows.map((row) => (
                <Paper
                  key={row.key}
                  sx={{
                    ...cardSx,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Box>
                    <Typography fontWeight={600}>{row.label}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {row.desc}
                    </Typography>
                  </Box>
                  <Switch checked={Boolean(form[row.key])} onChange={() => handleToggle(row.key)} />
                </Paper>
              ))}
            </Stack>
          )}
        </Paper>

        <Box>
          <Button variant="contained" onClick={handleSave} disabled={saving || loading}>
            {saving ? "Salvando..." : "Salvar configuracoes"}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

export default SettingsPage;
