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
  const [patientId, setPatientId] = useState(null);

  useEffect(() => {
    // Get the logged-in patient from localStorage
    const getUserInfo = () => {
      try {
        const userData = localStorage.getItem("user");
        if (userData) {
          const user = JSON.parse(userData);
          if (user.role === "patient" && user.id) {
            setPatientId(user.id);
            return user.id;
          }
        }
        
        // Fallback: check for patientId in localStorage (legacy support)
        const storedPatientId = localStorage.getItem("patientId");
        if (storedPatientId) {
          setPatientId(storedPatientId);
          return storedPatientId;
        }
        
        return null;
      } catch (error) {
        console.error("Error getting user info:", error);
        return null;
      }
    };

    const patientId = getUserInfo();
    if (!patientId) {
      setError("Patient not logged in. Please login again.");
      setLoading(false);
      return;
    }

    fetchPrescriptions(patientId);
  }, []);

  const fetchPrescriptions = async (patientId) => {
    setLoading(true);
    setError(null);

    try {
      console.log("Fetching prescriptions for patient ID:", patientId);
      
      const res = await fetch(`${BASE_URL}/prescriptions/patient/${patientId}`);
      
      if (!res.ok) {
        if (res.status === 404) {
          setPrescriptions([]); // No prescriptions found is not an error
          return;
        }
        throw new Error(`Failed to fetch prescriptions: ${res.status}`);
      }
      
      const data = await res.json();
      console.log("Fetched prescriptions:", data);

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

  // Filter prescriptions based on search input
  const filteredPrescriptions = useMemo(() => {
    if (!search) return prescriptions;
    const searchLower = search.toLowerCase();
    return prescriptions.filter(
      (p) =>
        p.doctor_name?.toLowerCase().includes(searchLower) ||
        p.prescription?.toLowerCase().includes(searchLower) ||
        p.medicines?.some(med => 
          med.name?.toLowerCase().includes(searchLower) ||
          med.dosage?.toLowerCase().includes(searchLower)
        ) ||
        p.notes?.toLowerCase().includes(searchLower) ||
        p.created_at?.toLowerCase().includes(searchLower) ||
        p.issue_date?.toLowerCase().includes(searchLower)
    );
  }, [prescriptions, search]);

  // Navigate to prescription details
  const handleRowClick = (prescription) => {
    navigate(`/patient/prescriptions/${prescription.id}`, {
      state: { prescription },
    });
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "Unknown date";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  // Get prescription status based on validity
  const getPrescriptionStatus = (prescription) => {
    if (!prescription.issue_date || !prescription.validity_days) return "Active";
    
    try {
      const issueDate = new Date(prescription.issue_date);
      const expiryDate = new Date(issueDate);
      expiryDate.setDate(expiryDate.getDate() + prescription.validity_days);
      const today = new Date();
      
      if (today > expiryDate) {
        return "Expired";
      } else if (today > issueDate) {
        return "Active";
      } else {
        return "Pending";
      }
    } catch (error) {
      return "Active";
    }
  };

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Active": return "bg-success";
      case "Expired": return "bg-secondary";
      case "Pending": return "bg-warning text-dark";
      default: return "bg-info";
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="text-muted mt-2">Loading your prescriptions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-4" style={{ maxWidth: "950px" }}>
        <Alert variant="danger" className="text-center">
          {error}
          <div className="mt-2">
            <Button variant="outline-danger" onClick={() => navigate("/patient/login")}>
              Go to Login
            </Button>
          </div>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ maxWidth: "950px" }}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <Button
          variant="outline-secondary"
          onClick={() => navigate("/patient/home")}
          className="d-flex align-items-center gap-2"
        >
          <BsArrowLeft /> Back to Dashboard
        </Button>
        <h3 className="fw-bold text-primary d-flex align-items-center gap-2 mb-0">
          <BsFileEarmarkMedical /> My Prescriptions
        </h3>
        <div className="text-muted small">
          Patient ID: {patientId}
        </div>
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
              placeholder="Search by doctor name, medicine, notes, or date..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>

          {/* Prescriptions Count */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted">
              Showing {filteredPrescriptions.length} of {prescriptions.length} prescriptions
            </span>
            {search && (
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={() => setSearch("")}
              >
                Clear Search
              </Button>
            )}
          </div>

          {/* No Data */}
          {filteredPrescriptions.length === 0 ? (
            <Alert variant="info" className="text-center">
              {prescriptions.length === 0
                ? "You don't have any prescriptions yet. Prescriptions will appear here after your doctor creates them."
                : "No prescriptions match your search criteria."}
            </Alert>
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "20%" }}>Doctor</th>
                    <th style={{ width: "35%" }}>Prescription Details</th>
                    <th style={{ width: "15%" }}>Medicines</th>
                    <th style={{ width: "15%" }}>Status</th>
                    <th style={{ width: "15%" }}>Date Issued</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrescriptions.map((prescription) => {
                    const status = getPrescriptionStatus(prescription);
                    return (
                      <tr
                        key={prescription.id}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleRowClick(prescription)}
                        className="table-row-hover"
                      >
                        <td className="fw-semibold">
                          {prescription.doctor_name || "Unknown Doctor"}
                        </td>
                        <td style={{ fontStyle: "italic" }}>
                          {prescription.prescription 
                            ? (prescription.prescription.length > 50 
                                ? prescription.prescription.substring(0, 50) + "..." 
                                : prescription.prescription)
                            : "[No prescription details]"
                          }
                        </td>
                        <td>
                          <small className="text-muted">
                            {prescription.medicines && prescription.medicines.length > 0
                              ? `${prescription.medicines.length} medicine(s)`
                              : "No medicines"
                            }
                          </small>
                        </td>
                        <td>
                          <span
                            className={`badge rounded-pill ${getStatusBadgeClass(status)}`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="text-muted">
                          {formatDate(prescription.issue_date || prescription.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Debug Info (remove in production) */}
      {process.env.NODE_ENV === 'development' && (
        <Card className="mt-3 border-warning">
          <Card.Body className="py-2">
            <small className="text-muted">
              <strong>Debug Info:</strong> Patient ID: {patientId} | 
              Total Prescriptions: {prescriptions.length} | 
              User Data: {localStorage.getItem("user") ? "Exists" : "Missing"}
            </small>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}