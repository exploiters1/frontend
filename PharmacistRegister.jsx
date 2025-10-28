// src/pages/PharmacistRegister.jsx
import React, { useState } from "react";
import { TextField, Button, Card, CardContent, Typography, Snackbar, Alert, Box } from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://127.0.0.1:5000";

export default function PharmacistRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", pharmacy_name: "" });
  const [msg, setMsg] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password || !form.phone || !form.pharmacy_name) {
      return setMsg("All fields are required.");
    }
    try {
      const res = await axios.post(`${BASE_URL}/register_pharmacist`, form);
      setMsg(res.data.message);
      setTimeout(() => navigate("/pharmacist-login"), 1500);
    } catch (err) {
      setMsg(err.response?.data?.error || "Registration failed.");
    }
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", bgcolor: "#f4f6f8" }}>
      <Card sx={{ width: 400, p: 3, borderRadius: 3, boxShadow: 5 }}>
        <CardContent>
          <Typography variant="h5" align="center" fontWeight="bold" gutterBottom>
            Pharmacist Registration
          </Typography>

          {["name", "email", "phone", "pharmacy_name", "password"].map((f) => (
            <TextField
              key={f}
              name={f}
              label={f.replace("_", " ").toUpperCase()}
              type={f === "password" ? "password" : "text"}
              fullWidth
              sx={{ mb: 2 }}
              value={form[f]}
              onChange={handleChange}
            />
          ))}

          <Button fullWidth variant="contained" onClick={handleSubmit}>Register</Button>
          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            Already registered?{" "}
            <span onClick={() => navigate("/pharmacist-login")} style={{ color: "#1976d2", cursor: "pointer" }}>
              Login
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
