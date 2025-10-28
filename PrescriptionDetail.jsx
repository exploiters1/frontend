// src/pages/PrescriptionDetail.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner, Alert, Table, Card, Row, Col, Form, Button, Badge } from "react-bootstrap";

const BASE_URL = "http://127.0.0.1:5000";

export default function PrescriptionDetail() {
  const navigate = useNavigate();
  const { id } = useParams(); // prescription ID from URL
  const [prescription, setPrescription] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleString());
  const formRef = useRef();

  useEffect(() => {
    const fetchPrescriptionData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch prescription details
        const prescriptionRes = await fetch(`${BASE_URL}/prescriptions/${id}`);
        const prescriptionData = await prescriptionRes.json();
        
        if (prescriptionData.error) {
          console.error("Prescription fetch error:", prescriptionData.error);
          return;
        }
        
        setPrescription(prescriptionData);
        console.log("Prescription data:", prescriptionData);

        // 2. Fetch doctor profile if doctor_id exists
        if (prescriptionData.doctor_id) {
          try {
            const doctorRes = await fetch(`${BASE_URL}/profile/doctor/${prescriptionData.doctor_id}`);
            const doctorData = await doctorRes.json();
            
            if (!doctorData.error) {
              setDoctor(doctorData);
              console.log("Doctor data:", doctorData);
              
              // Extract hospital info from doctor data
              if (doctorData.hospital_name) {
                setHospital({
                  name: doctorData.hospital_name,
                  address: doctorData.hospital_address || "Address not specified"
                });
              }
            }
          } catch (doctorError) {
            console.error("Doctor fetch error:", doctorError);
          }
        }

        // 3. Try to fetch hospital info separately if not found in doctor data
        if (!hospital) {
          try {
            const hospitalRes = await fetch(`${BASE_URL}/hospital`);
            const hospitalData = await hospitalRes.json();
            
            if (!hospitalData.error && hospitalData.hospital_name) {
              setHospital({
                name: hospitalData.hospital_name,
                address: hospitalData.hospital_address || "Address not specified"
              });
            }
          } catch (hospitalError) {
            console.error("Hospital fetch error:", hospitalError);
          }
        }

      } catch (err) {
        console.error("Overall fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptionData();
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleString()), 1000);
    return () => clearInterval(timer);
  }, []);

  const calculateValidityDate = (days) => {
    if (!days || isNaN(days)) return "N/A";
    const date = new Date(prescription?.issue_date || new Date());
    date.setDate(date.getDate() + parseInt(days));
    return date.toLocaleDateString();
  };

  const getPrescriptionStatus = () => {
    if (!prescription?.issue_date || !prescription?.validity_days) return "Active";
    
    try {
      const issueDate = new Date(prescription.issue_date);
      const expiryDate = new Date(issueDate);
      expiryDate.setDate(expiryDate.getDate() + prescription.validity_days);
      const today = new Date();
      
      if (today > expiryDate) return "Expired";
      if (today > issueDate) return "Active";
      return "Pending";
    } catch (error) {
      return "Active";
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case "Active": return "success";
      case "Expired": return "secondary";
      case "Pending": return "warning";
      default: return "info";
    }
  };

  const handlePrint = () => {
    if (!formRef.current) return;
    
    const printContent = formRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Prescription - ${prescription?.patient_name || 'Patient'}</title>
          <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
          <style>
            body { font-family: Arial, sans-serif; }
            .prescription-header { background: #198754; color: white; padding: 20px; }
            .hospital-info { background: #f8f9fa; padding: 15px; border-radius: 5px; }
            .signature-section { margin-top: 50px; border-top: 2px solid #333; padding-top: 20px; }
            @media print {
              .no-print { display: none !important; }
              body { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            ${printContent}
          </div>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="text-muted mt-2">Loading prescription details...</p>
      </div>
    );
  }

  if (!prescription) {
    return (
      <Alert variant="danger" className="text-center">
        Prescription not found or you don't have permission to view it.
      </Alert>
    );
  }

  const status = getPrescriptionStatus();

  return (
    <div className="container my-4" style={{ maxWidth: "900px" }}>
      <div className="d-flex justify-content-between mb-3 no-print">
        <Button variant="outline-secondary" onClick={() => navigate(-1)}>← Back</Button>
        <Button variant="primary" onClick={handlePrint}>🖨️ Print Prescription</Button>
      </div>

      <Card className="shadow-lg border-0" ref={formRef}>
        {/* Header with Hospital and Doctor Info */}
        <Card.Header className="prescription-header text-center">
          <div className="mb-3">
            <h3 className="mb-2">{hospital?.name || "Medical Center"}</h3>
            <p className="mb-1">{hospital?.address || "Healthcare Facility"}</p>
            <Badge bg="light" text="dark" className="mt-2">
              Official Prescription
            </Badge>
          </div>
          <div className="mt-3">
            <h5 className="mb-1">
              <strong>Doctor:</strong> {prescription.doctor_name || "N/A"}
            </h5>
            {doctor?.specialization && (
              <p className="mb-0">Specialization: {doctor.specialization}</p>
            )}
          </div>
        </Card.Header>

        <Card.Body>
          {/* Status and Dates */}
          <Row className="mb-4">
            <Col md={6}>
              <Badge bg={getStatusVariant(status)} className="fs-6 p-2">
                Status: {status}
              </Badge>
            </Col>
            <Col md={6} className="text-end">
              <small className="text-muted">
                <strong>Issued:</strong> {prescription.issue_date ? new Date(prescription.issue_date).toLocaleDateString() : "N/A"} | 
                <strong> Valid for:</strong> {prescription.validity_days || 30} days
              </small>
            </Col>
          </Row>

          {/* Patient Information */}
          <h5 className="text-primary mb-3 border-bottom pb-2">Patient Information</h5>
          <Row className="mb-4">
            <Col md={4}>
              <Form.Group>
                <Form.Label><strong>Name</strong></Form.Label>
                <Form.Control 
                  value={prescription.patient_name || "N/A"} 
                  readOnly 
                  className="fw-bold"
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label><strong>Age</strong></Form.Label>
                <Form.Control 
                  value={prescription.patient_age || "N/A"} 
                  readOnly 
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label><strong>Weight (kg)</strong></Form.Label>
                <Form.Control 
                  value={prescription.patient_weight || "N/A"} 
                  readOnly 
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label><strong>Patient ID</strong></Form.Label>
                <Form.Control 
                  value={prescription.patient_id || "N/A"} 
                  readOnly 
                />
              </Form.Group>
            </Col>
          </Row>

          <hr />

          {/* Medicines Table */}
          <h5 className="text-primary mb-3 border-bottom pb-2">Prescribed Medicines</h5>
          {!prescription.medicines || prescription.medicines.length === 0 ? (
            <Alert variant="info" className="text-center">
              No medicines listed in this prescription.
            </Alert>
          ) : (
            <Table bordered hover responsive className="medicines-table">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Medicine Name</th>
                  <th>Dosage</th>
                  <th>Frequency / Timing</th>
                  <th>Duration</th>
                  <th>Valid Until</th>
                </tr>
              </thead>
              <tbody>
                {prescription.medicines.map((med, idx) => (
                  <tr key={idx}>
                    <td className="fw-bold">{idx + 1}</td>
                    <td>{med.name || "Not specified"}</td>
                    <td>{med.dosage || "As directed"}</td>
                    <td>{med.frequency || med.time || "As needed"}</td>
                    <td>{med.duration || med.validity || "Until finished"}</td>
                    <td>{calculateValidityDate(med.validity || prescription.validity_days)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}

          {/* Doctor's Instructions */}
          <h5 className="text-primary mb-3 mt-4 border-bottom pb-2">Doctor's Instructions & Notes</h5>
          <div className="p-3 bg-light rounded">
            {prescription.notes || prescription.prescription ? (
              <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                {prescription.notes || prescription.prescription}
              </p>
            ) : (
              <p className="text-muted mb-0">No additional instructions provided.</p>
            )}
          </div>

          {/* Signature and Timestamp Section */}
          <Row className="mt-5 signature-section">
            <Col md={6}>
              <div className="text-center">
                {doctor?.signature_url ? (
                  <>
                    <p className="mb-1"><strong>Doctor's Signature:</strong></p>
                    <img 
                      src={doctor.signature_url} 
                      alt="Doctor Signature" 
                      style={{ maxWidth: '200px', maxHeight: '80px', borderBottom: '1px solid #333' }}
                      className="mb-2"
                    />
                    <p className="mb-0">{prescription.doctor_name || "Doctor"}</p>
                    <small className="text-muted">Medical Practitioner</small>
                  </>
                ) : (
                  <>
                    <div style={{ height: '80px', borderBottom: '1px solid #333', marginBottom: '10px' }}></div>
                    <p className="mb-0"><strong>{prescription.doctor_name || "Doctor"}</strong></p>
                    <small className="text-muted">Medical Practitioner</small>
                  </>
                )}
              </div>
            </Col>
            <Col md={6}>
              <div className="text-center">
                <p className="mb-1"><strong>Date & Time Viewed:</strong></p>
                <div style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p className="mb-0">{currentTime}</p>
                </div>
                <small className="text-muted">Electronic Record Access</small>
              </div>
            </Col>
          </Row>

          {/* Footer */}
          <div className="mt-4 pt-3 border-top text-center">
            <small className="text-muted">
              This is an electronically generated prescription. Please keep this document safe for future reference.
              {hospital?.name && ` For verification, contact ${hospital.name}.`}
            </small>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}