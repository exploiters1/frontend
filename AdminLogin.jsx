import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:5000/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Login failed");

      // Save admin info to localStorage
      localStorage.setItem("admin", JSON.stringify(data.admin));

      navigate("/admin/home");
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!form.email) {
      setMsg("Please enter your email first");
      return;
    }
    try {
      const res = await fetch(
        `http://127.0.0.1:5000/admin/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMsg("Password reset link sent to your email ✅");
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div
      style={{
        maxWidth: 400,
        margin: "50px auto",
        padding: 30,
        border: "1px solid #ccc",
        borderRadius: 10,
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        backgroundColor: "#fff",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: 20 }}>Admin Login</h2>
      {msg && (
        <p
          style={{
            color: msg.includes("success") ? "green" : "red",
            textAlign: "center",
          }}
        >
          {msg}
        </p>
      )}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
        <label htmlFor="email" style={{ marginBottom: 5 }}>Email</label>
        <input
          name="email"
          id="email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
          style={{
            padding: 10,
            marginBottom: 15,
            borderRadius: 5,
            border: "1px solid #ccc",
          }}
        />

        <label htmlFor="password" style={{ marginBottom: 5 }}>Password</label>
        <input
          name="password"
          id="password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
          style={{
            padding: 10,
            marginBottom: 10,
            borderRadius: 5,
            border: "1px solid #ccc",
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: 12,
            marginTop: 10,
            borderRadius: 5,
            border: "none",
            backgroundColor: "#007bff",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <div style={{ marginTop: 15, textAlign: "center" }}>
        <button
          onClick={handleForgotPassword}
          style={{
            background: "none",
            border: "none",
            color: "#007bff",
            cursor: "pointer",
            textDecoration: "underline",
            marginBottom: 10,
          }}
        >
          Forgot Password?
        </button>
        <p>
          Don't have an account?{" "}
          <Link
            to="/admin/register"
            style={{ color: "#007bff", textDecoration: "underline" }}
          >
            Register Here
          </Link>
        </p>
      </div>
    </div>
  );
}
