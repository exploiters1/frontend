import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Spinner, Alert, Form, Button } from "react-bootstrap";

const BASE_URL = "http://127.0.0.1:5000";

export default function PrescriptionList() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const patientId = localStorage.getItem("patientId") || 10; // fallback

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const res = await fetch(`${BASE_URL}/prescriptions/patient/${patientId}`);
        const data = await res.json();
        setPrescriptions(data);
        setFiltered(data);
      } catch (err) {
        console.error("Error fetching prescriptions:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, [patientId]);

  // 🔍 Filter when typing
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      prescriptions.filter((p) => {
        const doctor = p.doctor_name?.toLowerCase() || "";
        const date = new Date(p.created_at).toLocaleDateString().toLowerCase();
        return doctor.includes(q) || date.includes(q);
      })
    );
  }, [search, prescriptions]);

  if (loading) return <Spinner animation="border" className="mt-5" />;
  if (!prescriptions.length)
    return <Alert variant="info">No prescriptions available.</Alert>;

  return (
    <div className="container py-4">
      <h2 className="mb-4 text-center">Your Prescriptions</h2>

      <Form.Control
        type="text"
        placeholder="Search by doctor name or date..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4"
      />

      <div className="list-group">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="list-group-item mb-3 rounded shadow-sm"
          >
            <div className="d-flex justify-content-between align-items-center">
              <strong>{p.doctor_name}</strong>
              <small>{new Date(p.created_at).toLocaleDateString()}</small>
            </div>

            <div className="mt-2 text-end">
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  navigate(`/patient-prescriptions/${p.id}`, {
                    state: { prescription: p },
                  })
                }
              >
                View
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
