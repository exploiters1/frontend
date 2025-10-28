import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, CircularProgress, Button, Typography, Divider } from "@mui/material";

const BASE_URL = "http://127.0.0.1:5000";

export default function DoctorPrescription() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    fetch(`${BASE_URL}/prescriptions/id/${id}`)
      .then(res => res.json())
      .then(data => setPrescription(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => {
    if (!printRef.current) return;
    const printContents = printRef.current.innerHTML;
    const originalContents = document.body.innerHTML;

    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  if (loading) return <CircularProgress sx={{ mt: 5, ml: 5 }} />;
  if (!prescription) return <Typography sx={{ mt: 5, ml: 5 }}>Prescription not found</Typography>;

  const today = new Date().toLocaleDateString();

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 2, display: "flex", gap: 2 }}>
        <Button variant="outlined" onClick={() => navigate(-1)}>Back</Button>
        <Button variant="contained" color="primary" onClick={handlePrint}>Print Prescription</Button>
      </Box>

      <Box ref={printRef} sx={{ width: "100%", maxWidth: 800, mx: "auto", p: 3, border: "1px solid #000", borderRadius: 2 }}>
        {/* Header */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold">{prescription.hospital_name || "Clinic/Hospital Name"}</Typography>
            <Typography variant="subtitle1">Address: {prescription.hospital_address || "Not Set"}</Typography>
            <Typography variant="subtitle2">Phone: {prescription.hospital_phone || "-"}</Typography>
          </Box>
          <Box sx={{ textAlign: "right" }}>
            <Typography variant="h6">Dr. {prescription.doctor_name}</Typography>
            <Typography variant="body2">{prescription.doctor_specialization}</Typography>
            <Typography variant="body2">Email: {prescription.doctor_email}</Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Patient Details */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight="bold">Patient Details</Typography>
          <Typography>Name: {prescription.patient_name}</Typography>
          <Typography>Age: {prescription.patient_age || "-"} | Gender: {prescription.patient_gender || "-"}</Typography>
          <Typography>Phone: {prescription.patient_phone || "-"}</Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Medicines Table */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>Prescription</Typography>
          <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ border: "1px solid #000", padding: "8px" }}>#</th>
                <th style={{ border: "1px solid #000", padding: "8px" }}>Medicine</th>
                <th style={{ border: "1px solid #000", padding: "8px" }}>Dosage</th>
                <th style={{ border: "1px solid #000", padding: "8px" }}>Frequency</th>
                <th style={{ border: "1px solid #000", padding: "8px" }}>Duration</th>
              </tr>
            </thead>
            <tbody>
              {prescription.medicines.map((med, idx) => (
                <tr key={idx}>
                  <td style={{ border: "1px solid #000", padding: "8px", textAlign: "center" }}>{idx + 1}</td>
                  <td style={{ border: "1px solid #000", padding: "8px" }}>{med.name}</td>
                  <td style={{ border: "1px solid #000", padding: "8px" }}>{med.dosage}</td>
                  <td style={{ border: "1px solid #000", padding: "8px" }}>{med.frequency}</td>
                  <td style={{ border: "1px solid #000", padding: "8px" }}>{med.duration}</td>
                </tr>
              ))}
            </tbody>
          </Box>
        </Box>

        {/* Notes */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" fontWeight="bold">Notes</Typography>
          <Typography>{prescription.notes || "No additional notes"}</Typography>
        </Box>

        {/* Footer */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 5 }}>
          <Box>
            <Typography>Patient Signature: _____________________</Typography>
          </Box>
          <Box textAlign="right">
            <Typography>Date: {today}</Typography>
            <Typography>Doctor Signature: _____________________</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
