import React, { useEffect, useState, useRef } from "react";
import { Spinner, Alert, Card, Button, Form, Table, Row, Col } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";

const BASE_URL = "http://127.0.0.1:5000";

export default function Prescriptions() {
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [doctor, setDoctor] = useState({
    id: null,
    name: "",
    signatureUrl: "",
    hospitalName: "",
    hospitalAddress: "",
  });

  const [patient, setPatient] = useState({ id: null, name: "", age: "", weight: "" });
  const [medicines, setMedicines] = useState([{ name: "", dosage: "", time: "", validity: "" }]);
  const [newPrescription, setNewPrescription] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleString());

  // -------------------- AUTO-FETCH DATA --------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user) {
          navigate("/doctor/login");
          return;
        }

        // Fetch doctor info
        const doctorRes = await fetch(`${BASE_URL}/profile/doctor/${user.id}`);
        const doctorData = await doctorRes.json();
        setDoctor({
          id: doctorData.id,
          name: doctorData.name,
          signatureUrl: doctorData.signature_url || "",
          hospitalName: doctorData.hospital_name || "",
          hospitalAddress: doctorData.hospital_address || "",
        });

        // Determine patient ID from query params or last patient
        const queryParams = new URLSearchParams(location.search);
        const patientId = queryParams.get("patientId") || user.last_patient_id || null;
        if (!patientId) throw new Error("No patient selected");

        // Fetch patient details automatically
        const patientRes = await fetch(`${BASE_URL}/profile/patient/${patientId}`);
        const patientData = await patientRes.json();
        if (!patientData.error) {
          setPatient({
            id: patientData.id,
            name: patientData.name,
            age: patientData.age,
            weight: patientData.weight,
          });
        } else {
          setPatient({ id: null, name: "", age: "", weight: "" });
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [location, navigate]);

  // -------------------- CLOCK --------------------
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleString()), 1000);
    return () => clearInterval(timer);
  }, []);

  // -------------------- MEDICINES --------------------
  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };
  const addMedicine = () =>
    setMedicines([...medicines, { name: "", dosage: "", time: "", validity: "" }]);
  const removeMedicine = (index) => setMedicines(medicines.filter((_, idx) => idx !== index));
  const calculateValidityDate = (days) => {
    if (!days || isNaN(days)) return "";
    const date = new Date();
    date.setDate(date.getDate() + parseInt(days));
    return date.toLocaleDateString();
  };

  // -------------------- SAVE PRESCRIPTION --------------------
  const handleSave = async () => {
    if (!patient.id) return alert("No patient selected");
    if (!newPrescription.trim()) return alert("Prescription notes cannot be empty");
    if (medicines.length === 0 || medicines.every((m) => !m.name))
      return alert("Add at least one medicine");

    setSaving(true);
    try {
      await fetch(`${BASE_URL}/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_id: doctor.id,
          doctor_name: doctor.name,
          patient_id: patient.id,
          patient_name: patient.name,
          patient_age: patient.age,
          patient_weight: patient.weight,
          prescription: newPrescription,
          issue_date: new Date().toISOString(),
          medicines: medicines.filter((m) => m.name),
        }),
      });
      alert("Prescription saved successfully!");
      setNewPrescription("");
      setMedicines([{ name: "", dosage: "", time: "", validity: "" }]);
    } catch (err) {
      console.error(err);
      alert("Failed to save prescription");
    } finally {
      setSaving(false);
    }
  };

  // -------------------- PRINT --------------------
  const handlePrint = () => {
    if (!formRef.current) return;
    const win = window.open("", "_blank");
    win.document.write(
      `<html><head><title>Prescription</title><style>
      body { font-family: Arial, sans-serif; padding: 20px; }
      table { width: 100%; border-collapse: collapse; margin-top: 20px; }
      th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
      th { background-color: #f5f5f5; }
      </style></head><body>${formRef.current.innerHTML}</body></html>`
    );
    win.document.close();
    win.print();
  };

  // -------------------- RENDER --------------------
  if (loading)
    return (
      <div className="text-center my-5">
        <Spinner animation="border" />
      </div>
    );
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <div className="container my-4" style={{ maxWidth: "900px" }}>
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        ← Back
      </Button>

      <Card className="shadow-lg border-0" ref={formRef}>
        <Card.Header className="bg-primary text-white text-center">
          <h4 className="mb-0">Prescription Form</h4>
          <div className="mt-2"><strong>Doctor:</strong> {doctor.name}</div>
          {doctor.hospitalName && <div><strong>Hospital:</strong> {doctor.hospitalName}</div>}
          {doctor.hospitalAddress && <div><strong>Address:</strong> {doctor.hospitalAddress}</div>}
        </Card.Header>

        <Card.Body>
          <h5 className="text-primary mb-3">Patient Information</h5>
          <Row className="mb-3">
            <Col md={6}><Form.Group><Form.Label>Name</Form.Label><Form.Control value={patient.name} readOnly /></Form.Group></Col>
            <Col md={3}><Form.Group><Form.Label>Age</Form.Label><Form.Control value={patient.age} readOnly /></Form.Group></Col>
            <Col md={3}><Form.Group><Form.Label>Weight (kg)</Form.Label><Form.Control value={patient.weight} readOnly /></Form.Group></Col>
          </Row>

          <hr />
          <h5 className="text-primary mb-3">Medicines</h5>
          <Table bordered hover responsive className="align-middle">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Dosage</th>
                <th>Timing</th>
                <th>Validity (days)</th>
                <th>Valid Until</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((med, idx) => (
                <tr key={idx}>
                  <td><Form.Control placeholder="Medicine Name" value={med.name} onChange={(e) => handleMedicineChange(idx, "name", e.target.value)} /></td>
                  <td><Form.Control placeholder="Dosage" value={med.dosage} onChange={(e) => handleMedicineChange(idx, "dosage", e.target.value)} /></td>
                  <td><Form.Control placeholder="Timing" value={med.time} onChange={(e) => handleMedicineChange(idx, "time", e.target.value)} /></td>
                  <td><Form.Control placeholder="Validity" value={med.validity} onChange={(e) => handleMedicineChange(idx, "validity", e.target.value)} /></td>
                  <td>{calculateValidityDate(med.validity)}</td>
                  <td className="text-center"><Button variant="outline-danger" size="sm" onClick={() => removeMedicine(idx)}>✕</Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
          <div className="text-end mb-4"><Button variant="outline-secondary" onClick={addMedicine}>+ Add Medicine</Button></div>

          <h5 className="text-primary mb-3">Prescription Notes</h5>
          <Form.Group className="mb-4">
            <Form.Control as="textarea" rows={4} placeholder="Enter diagnosis or observations..." value={newPrescription} onChange={(e) => setNewPrescription(e.target.value)} />
          </Form.Group>

          <hr />
          <Row className="mb-2"><Col md={6}><strong>Date & Time:</strong> {currentTime}</Col></Row>

          {doctor.signatureUrl && (
            <Row className="mb-3">
              <Col className="text-end">
                <div><strong>Doctor Signature:</strong></div>
                <img src={doctor.signatureUrl} alt="Signature" width={150} />
              </Col>
            </Row>
          )}

          <div className="text-center mb-4">
            <Button variant="success" size="lg" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Prescription"}</Button>{" "}
            <Button variant="primary" size="lg" onClick={handlePrint}>🖨️ Print Prescription</Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
