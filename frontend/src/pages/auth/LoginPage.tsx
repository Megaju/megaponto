import React from "react";
import { Box, Container, Paper, Stack, Typography } from "@mui/material";
import LoginForm from "../../components/auth/LoginForm";

const LoginPage: React.FC = () => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        backgroundColor: "#e9eeea",
        px: 1.5,
      }}
    >
      <Container maxWidth="lg">
        <Paper
          sx={{
            overflow: "hidden",
            borderRadius: 5,
            border: "1px solid rgba(15,31,23,0.10)",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.05fr 0.95fr" },
              minHeight: { xs: "auto", md: 560 },
            }}
          >
            <Box
              sx={{
                p: { xs: 3, md: 5 },
                bgcolor: "#f7faf7",
                borderRight: { xs: "none", md: "1px solid rgba(15,31,23,0.08)" },
                display: "flex",
                alignItems: "center",
              }}
            >
              <Stack spacing={2.2} sx={{ maxWidth: 520 }}>
                <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
                  Sistema de ponto
                </Typography>
                <Typography variant="h3" sx={{ fontSize: { xs: 28, md: 38 }, lineHeight: 1.12 }}>
                  Gestao de jornada com visual premium e fluxo rapido
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Interface pensada para operacao diaria: registro rapido, leitura clara e administracao com foco em produtividade.
                </Typography>
                <Stack spacing={1}>
                  <Typography variant="body2">- Registro de ponto com geolocalizacao</Typography>
                  <Typography variant="body2">- Controle de atrasos, faltas e banco de horas</Typography>
                  <Typography variant="body2">- Painel administrativo com filtros e exportacoes</Typography>
                </Stack>
              </Stack>
            </Box>

            <Box
              sx={{
                p: { xs: 2.5, md: 4 },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "#fcfefc",
              }}
            >
              <LoginForm />
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;
