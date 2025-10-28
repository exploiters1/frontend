// src/pages/PatientLogin.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../api";
import { Form, Button, Container, Card, Alert } from "react-bootstrap";

export default function PatientLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);
      const res = await loginUser({ email, password, role: "patient" });
      if (res.error) {
        setError(res.error);
        return;
      }

      // ✅ FIXED: Save user info to localStorage with consistent keys
      const userData = {
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        role: "patient"
      };

      // Store in both 'user' and 'auth' for compatibility
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("auth", JSON.stringify({
        loggedIn: true,
        ...userData
      }));

      // ✅ Also store patientId separately for legacy support
      localStorage.setItem("patientId", res.user.id.toString());

      console.log("✅ Login successful - User data stored:", userData);

      // Navigate to patient home
      navigate("/patient/home");
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Test function to check localStorage (for debugging)
  const debugLocalStorage = () => {
    console.log("🔍 LocalStorage contents:");
    console.log("user:", localStorage.getItem("user"));
    console.log("auth:", localStorage.getItem("auth"));
    console.log("patientId:", localStorage.getItem("patientId"));
  };

  return (
    <Container
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh", backgroundColor: "#f8f9fa" }}
    >
      <Card style={{ width: "400px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", borderRadius: "10px" }}>
        <Card.Body>
          <h3 className="mb-4 text-center fw-bold text-primary">Patient Login</h3>

          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleLogin}>
            <Form.Group className="mb-3" controlId="formEmail">
              <Form.Label>Email Address</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </Form.Group>

            <Button
              variant="primary"
              type="submit"
              className="w-100 fw-semibold"
              disabled={loading}
              style={{ height: "45px" }}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </Button>
          </Form>

          {/* Registration Link */}
          <div className="text-center mt-3">
            <span className="text-muted">Don't have an account? </span>
            <Link
              to="/patient/register"
              className="fw-semibold text-decoration-none text-primary"
            >
              Register here
            </Link>
          </div>

          {/* Debug button - remove in production */}
          {process.env.NODE_ENV === 'development' && (
            <div className="text-center mt-2">
              <Button 
                variant="outline-secondary" 
                size="sm" 
                onClick={debugLocalStorage}
              >
                Debug LocalStorage
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}