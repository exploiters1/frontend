// src/pages/DoctorRegister.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api";
import {
  Box, TextField, Button, Card, CardContent, Typography,
  Snackbar, Alert, Grid, Avatar, Link, LinearProgress, Autocomplete
} from "@mui/material";
import { PersonAdd as PersonAddIcon } from "@mui/icons-material";

const specializationOptions = [
  "Cardiologist",
  "Dermatologist",
  "Neurologist",
  "Orthopedic Surgeon",
  "Pediatrician",
  "Psychiatrist",
  "Oncologist",
  "Dentist",
  "Gynecologist",
  "General Practitioner",
  "Endocrinologist",
  "Ophthalmologist"
];

export default function DoctorRegister() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    specialization: ""
  });
  const [passwordStrength, setPasswordStrength] = useState({ label: "", value: 0, color: "error" });
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const evaluatePassword = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

    if (score <= 2) return { label: "Weak", value: 33, color: "error" };
    if (score === 3 || score === 4) return { label: "Medium", value: 66, color: "warning" };
    return { label: "Strong", value: 100, color: "success" };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === "password") {
      setPasswordStrength(evaluatePassword(value));
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (passwordStrength.value < 66) {
      setSnackbar({
        open: true,
        message: "Password is too weak. Please use a stronger password.",
        severity: "error"
      });
      return;
    }

    setLoading(true);
    try {
      const result = await registerUser({ ...form, role: "doctor" });
      if (result.error) {
        setSnackbar({ open: true, message: result.error, severity: "error" });
      } else {
        setSnackbar({
          open: true,
          message: "Doctor registered successfully! Redirecting...",
          severity: "success"
        });
        setTimeout(() => navigate("/doctor/login"), 1500);
      }
    } catch {
      setSnackbar({
        open: true,
        message: "Registration failed. Please try again.",
        severity: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f7f8fa 0%, #e6ecf0 100%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 440,
          borderRadius: 4,
          boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
          bgcolor: "white"
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Avatar sx={{ mx: "auto", bgcolor: "primary.main", width: 60, height: 60, mb: 1 }}>
              <PersonAddIcon fontSize="large" />
            </Avatar>
            <Typography variant="h5" fontWeight="bold" color="primary.main">
              Doctor Registration
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create your professional doctor account
            </Typography>
          </Box>

          <form onSubmit={handleRegister}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Full Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  fullWidth
                  required
                  variant="outlined"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Email Address"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  fullWidth
                  required
                  variant="outlined"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Password"
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  fullWidth
                  required
                  variant="outlined"
                  InputLabelProps={{ shrink: true }}
                  helperText={
                    passwordStrength.label
                      ? `Strength: ${passwordStrength.label}`
                      : "Min 8 chars with uppercase, lowercase, number & symbol"
                  }
                />
                {form.password && (
                  <LinearProgress
                    variant="determinate"
                    value={passwordStrength.value}
                    color={passwordStrength.color}
                    sx={{
                      height: 6,
                      borderRadius: 5,
                      mt: 1,
                      mb: 1,
                      backgroundColor: "#f0f0f0"
                    }}
                  />
                )}
              </Grid>

              {/* Recommended Specialization */}
              <Grid item xs={12}>
                <Autocomplete
                  options={specializationOptions}
                  value={form.specialization}
                  onChange={(e, newValue) => setForm({ ...form, specialization: newValue || "" })}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Specialization"
                      variant="outlined"
                      required
                      InputLabelProps={{ shrink: true }}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  sx={{
                    py: 1.4,
                    fontWeight: "bold",
                    borderRadius: 2,
                    boxShadow: "0 3px 10px rgba(25,118,210,0.3)"
                  }}
                  disabled={loading}
                >
                  {loading ? "Registering..." : "Register"}
                </Button>
              </Grid>

              <Grid item xs={12} sx={{ textAlign: "center", mt: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Already have an account?{" "}
                  <Link
                    component="button"
                    variant="body2"
                    onClick={() => navigate("/doctor/login")}
                    sx={{ fontWeight: "bold" }}
                  >
                    Login
                  </Link>
                </Typography>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
