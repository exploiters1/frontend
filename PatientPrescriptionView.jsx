// src/pages/PatientPrescriptions.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Spinner,
  Alert,
  Form,
  Table,
  Card,
  Button,
  InputGroup,
} from "react-bootstrap";
import { BsArrowLeft, BsSearch, BsFileEarmarkMedical } from "react-icons/bs";

const BASE_URL = "http://127.0.0.1:5000";

export default function PatientPrescriptions() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      setLoading(true);
      setError(null);

      // Get the logged-in patient ID dynamically
      const patientId = localStorage.getItem("patientId");
      if (!patientId) {
        setError("Patient not logged in.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${BASE_URL}/prescriptions/patient/${patientId}`);
        if (!res.ok) throw new Error("Failed to fetch prescriptions");
        const data = await res.json();

        // Sort newest first by created_at
        const sorted = data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setPrescriptions(sorted);
      } catch (err) {
        console.error("Prescription Fetch Error:", err);
        setError("Unable to load prescriptions. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, []);

  // Filter prescriptions based on search input
  const filteredPrescriptions = useMemo(() => {
    if (!search) return prescriptions;
    return prescriptions.filter(
      (p) =>
        p.doctor_name?.toLowerCase().includes(search.toLowerCase()) ||
        p.prescription?.toLowerCase().includes(search.toLowerCase()) ||
        p.created_at?.toLowerCase().includes(search.toLowerCase())
    );
  }, [prescriptions, search]);

  // Navigate to prescription details
  const handleRowClick = (prescription) => {
    navigate(`/patient/prescriptions/${prescription.id}`, {
      state: { prescription },
    });
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
        <p className="text-muted mt-2">Loading prescriptions...</p>
      </div>
    );

  if (error)
    return (
      <Alert variant="danger" className="mt-4 text-center">
        {error}
      </Alert>
    );

  return (
    <div className="container py-4" style={{ maxWidth: "950px" }}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <Button
          variant="outline-secondary"
          onClick={() => navigate(-1)}
          className="d-flex align-items-center gap-2"
        >
          <BsArrowLeft /> Back
        </Button>
        <h3 className="fw-bold text-primary d-flex align-items-center gap-2 mb-0">
          <BsFileEarmarkMedical /> My Prescriptions
        </h3>
      </div>

      <Card className="shadow-sm border-0">
        <Card.Body>
          {/* Search Bar */}
          <InputGroup className="mb-3">
            <InputGroup.Text>
              <BsSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search by doctor, date, or medicine name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>

          {/* No Data */}
          {filteredPrescriptions.length === 0 ? (
            <Alert variant="info" className="text-center">
              {prescriptions.length === 0
                ? "No prescriptions found."
                : "No results match your search."}
            </Alert>
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "25%" }}>Doctor</th>
                    <th style={{ width: "40%" }}>Prescription Details</th>
                    <th style={{ width: "15%" }}>Status</th>
                    <th style={{ width: "20%" }}>Date Issued</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrescriptions.map((p) => (
                    <tr
                      key={p.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => handleRowClick(p)}
                      className="table-row-hover"
                    >
                      <td className="fw-semibold">
                        {p.doctor_name || "Unknown Doctor"}
                      </td>
                      <td style={{ fontStyle: "italic" }}>
                        {p.prescription || "[Encrypted or Empty]"}
                      </td>
                      <td>
                        <span
                          className={`badge rounded-pill ${
                            p.status === "Completed"
                              ? "bg-success"
                              : p.status === "Pending"
                              ? "bg-warning text-dark"
                              : "bg-secondary"
                          }`}
                        >
                          {p.status || "Unknown"}
                        </span>
                      </td>
                      <td className="text-muted">{p.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
