// src/pages/AdminRegister.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
} from "@mui/material";

export default function AdminRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    hospital_name: "",
    hospital_address: "",
  });
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

  const validatePassword = (password) => {
    const conditions = [
      /.{8,}/, // at least 8 chars
      /[A-Z]/, // uppercase
      /[a-z]/, // lowercase
      /\d/, // number
      /[@$!%*?&]/, // special char
    ];
    return conditions.every((regex) => regex.test(password));
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });

    // Validate all fields
    if (!form.name || !form.email || !form.password || !form.hospital_name || !form.hospital_address) {
      setMessage({ text: "All fields are required.", type: "error" });
      return;
    }

    if (!validateEmail(form.email)) {
      setMessage({ text: "Invalid email format.", type: "error" });
      return;
    }

    if (!validatePassword(form.password)) {
      setMessage({
        text: "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.",
        type: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed.");

      setMessage({ text: "Registration successful! Redirecting to login...", type: "success" });
      setTimeout(() => navigate("/admin/login"), 1500);
    } catch (err) {
      setMessage({ text: err.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const passwordHelper = () => {
    const pwd = form.password;
    return (
      <>
        <Typography variant="body2" color={pwd.length >= 8 ? "success.main" : "error.main"}>
          • At least 8 characters
        </Typography>
        <Typography variant="body2" color={/[A-Z]/.test(pwd) ? "success.main" : "error.main"}>
          • One uppercase letter
        </Typography>
        <Typography variant="body2" color={/[a-z]/.test(pwd) ? "success.main" : "error.main"}>
          • One lowercase letter
        </Typography>
        <Typography variant="body2" color={/\d/.test(pwd) ? "success.main" : "error.main"}>
          • One number
        </Typography>
        <Typography variant="body2" color={/[@$!%*?&]/.test(pwd) ? "success.main" : "error.main"}>
          • One special character (@, $, !, %, *, ?, &)
        </Typography>
      </>
    );
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "background.default",
        p: 2,
      }}
    >
      <Card sx={{ width: 440, boxShadow: 6, borderRadius: 3 }}>
        <CardContent>
          <Stack spacing={3}>
            <Typography variant="h5" fontWeight="bold" align="center">
              Admin Registration
            </Typography>

            {message.text && (
              <Alert severity={message.type === "error" ? "error" : "success"}>
                {message.text}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Full Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  fullWidth
                />
                <TextField
                  label="Email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  fullWidth
                />
                <TextField
                  label="Password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  fullWidth
                  helperText="Password must include uppercase, lowercase, number, and special character."
                />

                {form.password && (
                  <Box sx={{ pl: 1, mt: -1 }}>{passwordHelper()}</Box>
                )}

                <TextField
                  label="Hospital Name"
                  name="hospital_name"
                  value={form.hospital_name}
                  onChange={handleChange}
                  required
                  fullWidth
                />
                <TextField
                  label="Hospital Address"
                  name="hospital_address"
                  value={form.hospital_address}
                  onChange={handleChange}
                  required
                  fullWidth
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  sx={{ py: 1.5, fontWeight: "bold" }}
                  disabled={loading}
                >
                  {loading ? "Registering..." : "Register"}
                </Button>
              </Stack>
            </form>

            <Typography variant="body2" align="center" color="text.secondary">
              Already have an account?{" "}
              <Link to="/admin/login" style={{ color: "#1976d2", textDecoration: "none" }}>
                Login
              </Link>
            </Typography>

            <Typography variant="body2" align="center" color="text.secondary">
              Forgot password?{" "}
              <Link to="/admin/forgot" style={{ color: "#1976d2", textDecoration: "none" }}>
                Reset here
              </Link>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
