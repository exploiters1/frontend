// src/pages/PharmacistLogin.jsx
import React, { useState } from "react";
import { TextField, Button, Card, CardContent, Typography, Snackbar, Alert, Box } from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://127.0.0.1:5000";

export default function PharmacistLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.email || !form.password) return setMsg("All fields required.");
    try {
      const res = await axios.post(`${BASE_URL}/login_pharmacist`, form);
      if (res.data.pharmacist) {
        localStorage.setItem("user", JSON.stringify(res.data.pharmacist));
        setMsg("Login successful!");
        setTimeout(() => navigate("/pharmacist-dashboard"), 1000);
      }
    } catch (err) {
      setMsg(err.response?.data?.error || "Login failed.");
    }
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", bgcolor: "#f4f6f8" }}>
      <Card sx={{ width: 380, p: 3, borderRadius: 3, boxShadow: 5 }}>
        <CardContent>
          <Typography variant="h5" align="center" fontWeight="bold" gutterBottom>
            Pharmacist Login
          </Typography>

          <TextField
            name="email"
            label="Email"
            fullWidth
            sx={{ mb: 2 }}
            value={form.email}
            onChange={handleChange}
          />
          <TextField
            name="password"
            label="Password"
            type="password"
            fullWidth
            sx={{ mb: 2 }}
            value={form.password}
            onChange={handleChange}
          />

          <Button fullWidth variant="contained" onClick={handleSubmit}>Login</Button>

          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            New pharmacist?{" "}
            <span onClick={() => navigate("/pharmacist-register")} style={{ color: "#1976d2", cursor: "pointer" }}>
              Register here
            </span>
          </Typography>
        </CardContent>
      </Card>

      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg("")}>
        <Alert severity="info" onClose={() => setMsg("")}>{msg}</Alert>
      </Snackbar>
    </Box>
  );
}
