import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!formData.email || !formData.password) {
      setError("Preencha todos os campos.");
      setLoading(false);
      return;
    }
    if (!formData.email.includes("@")) {
      setError("Informe um e-mail valido.");
      setLoading(false);
      return;
    }

    try {
      await login(formData);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro ao fazer login. Verifique suas credenciais.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper
      sx={{
        width: "100%",
        maxWidth: 420,
        p: { xs: 2.5, md: 3 },
        borderRadius: 4,
        border: "1px solid rgba(15,31,23,0.10)",
        boxShadow: "0 20px 44px rgba(10,22,17,0.08)",
      }}
    >
      <Stack spacing={2.5}>
        <Stack direction="row" spacing={1.4} alignItems="center">
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.4,
              bgcolor: "primary.main",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AccessTimeIcon />
          </Box>
          <Box>
            <Typography variant="h6">Acessar plataforma</Typography>
            <Typography variant="body2" color="text.secondary">
              Use seu email corporativo e senha
            </Typography>
          </Box>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="E-mail"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              autoComplete="email"
              fullWidth
            />
            <TextField
              label="Senha"
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              autoComplete="current-password"
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      size="small"
                      aria-label="mostrar senha"
                    >
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button type="submit" variant="contained" size="large" disabled={loading} sx={{ mt: 0.5 }}>
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
};

export default LoginForm;
