// src/pages/DoctorDashboard.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  CircularProgress,
} from "@mui/material";
import {
  MedicalServices as DoctorIcon,
  QrCodeScanner as ScanIcon,
  Close as CloseIcon,
  QrCode as QrCodeIcon,
  FlipCameraAndroid as FlipCameraIcon,
  VerifiedUser as VerifiedIcon,
} from "@mui/icons-material";
import QrScanner from "qr-scanner";
import DoctorHome from "./DoctorHome";
import DoctorPrescription from "./DoctorPrescription";

const BASE_URL = "http://127.0.0.1:5000";

export default function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState("home");
  const [scanDialog, setScanDialog] = useState(false);
  const [scannedPatient, setScannedPatient] = useState(null);
  const [facingMode, setFacingMode] = useState("environment");
  const [scanStep, setScanStep] = useState(0);
  const [scanning, setScanning] = useState(false);

  const videoRef = useRef(null);
  const qrScannerRef = useRef(null);

  const renderContent = () => {
    if (activeTab === "home") return <DoctorHome />;
    if (activeTab === "prescription") return <DoctorPrescription />;
  };

  // QR Scanner Functions
  const startQRScanner = async () => {
    setScanDialog(true);
    setScanStep(0);
    setScanning(true);

    try {
      setTimeout(async () => {
        if (videoRef.current) {
          try {
            qrScannerRef.current = new QrScanner(
              videoRef.current,
              (result) => {
                console.log("QR Code detected:", result);
                handleScanSuccess(result.data);
              },
              {
                onDecodeError: (error) => {
                  console.log("QR decode error:", error);
                },
                highlightScanRegion: true,
                highlightCodeOutline: true,
              }
            );

            await qrScannerRef.current.start();
            setScanning(true);
            
          } catch (error) {
            console.error("QR Scanner initialization error:", error);
            setScanning(false);
          }
        }
      }, 100);
    } catch (error) {
      console.error("Scanner start error:", error);
      setScanning(false);
    }
  };

  const stopQRScanner = () => {
    if (qrScannerRef.current) {
      qrScannerRef.current.stop();
      qrScannerRef.current.destroy();
      qrScannerRef.current = null;
    }
    setScanDialog(false);
    setScanning(false);
    setScanStep(0);
    setScannedPatient(null);
  };

  const toggleCamera = async () => {
    if (qrScannerRef.current) {
      const newFacingMode = facingMode === "environment" ? "user" : "environment";
      setFacingMode(newFacingMode);
      
      try {
        await qrScannerRef.current.setCamera(newFacingMode);
      } catch (error) {
        console.error("Camera switch error:", error);
      }
    }
  };

  const handleScanSuccess = async (qrData) => {
    if (!qrData) return;
    
    setScanStep(1);
    setScanning(false);
    
    if (qrScannerRef.current) {
      qrScannerRef.current.stop();
    }

    // Process the scanned QR code
    setTimeout(() => {
      // For demo - create a mock patient from QR data
      let patientName = "Patient";
      let patientId = "123";

      if (qrData.startsWith('{')) {
        try {
          const data = JSON.parse(qrData);
          patientId = data.patient_id || data.id;
          patientName = data.name || "Patient";
        } catch (e) {
          console.error('JSON parse error:', e);
        }
      } else if (qrData.startsWith('PATIENT_')) {
        patientId = qrData.replace('PATIENT_', '');
      } else if (!isNaN(qrData)) {
        patientId = qrData;
      }

      setScannedPatient({
        id: patientId,
        name: patientName,
        age: 35,
        weight: 70
      });
      setScanStep(2);
    }, 1500);
  };

  const simulateQRScan = () => {
    setScanning(true);
    setScanStep(1);
    
    if (qrScannerRef.current) {
      qrScannerRef.current.stop();
    }

    setTimeout(() => {
      setScannedPatient({
        id: "456",
        name: "Jane Smith", 
        age: 28,
        weight: 60
      });
      setScanStep(2);
      setScanning(false);
    }, 2000);
  };

  return (
    <div className="container mt-4">
      <h1 className="text-center mb-4">Doctor Dashboard</h1>

      {/* Quick Scan Button */}
      <div className="text-center mb-3">
        <Button
          variant="contained"
          startIcon={<ScanIcon />}
          onClick={startQRScanner}
          size="large"
        >
          Scan Patient QR Code
        </Button>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            type="button"
            className={"nav-link" + (activeTab === "home" ? " active" : "")}
            onClick={() => setActiveTab("home")}
          >
            Home
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={"nav-link" + (activeTab === "prescription" ? " active" : "")}
            onClick={() => setActiveTab("prescription")}
          >
            Add Prescription
          </button>
        </li>
      </ul>

      <div className="card p-4">{renderContent()}</div>

      {/* QR Scanner Dialog */}
      <Dialog open={scanDialog} onClose={stopQRScanner} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={1}>
              <ScanIcon color="primary" />
              <Typography variant="h6">Scan Patient QR Code</Typography>
            </Box>
            <IconButton onClick={stopQRScanner} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Stepper activeStep={scanStep} sx={{ mb: 3 }}>
            <Step><StepLabel>Ready</StepLabel></Step>
            <Step><StepLabel>Scanning</StepLabel></Step>
            <Step><StepLabel>Complete</StepLabel></Step>
          </Stepper>

          {scanStep === 0 && (
            <Box textAlign="center">
              <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                Position the patient's QR code within the frame
              </Typography>
              <Box sx={{ 
                position: 'relative', 
                display: 'inline-block',
                border: '2px solid #1976d2',
                borderRadius: 2,
                overflow: 'hidden'
              }}>
                <video
                  ref={videoRef}
                  style={{
                    width: '100%',
                    maxWidth: 400,
                    height: 300,
                    backgroundColor: '#000'
                  }}
                  playsInline
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 200,
                    height: 200,
                    border: '2px solid #00ff00',
                    borderRadius: 1,
                  }}
                />
              </Box>
            </Box>
          )}

          {scanStep === 1 && (
            <Box textAlign="center" sx={{ py: 4 }}>
              <CircularProgress size={60} />
              <Typography variant="h6" sx={{ mt: 2 }}>
                Processing Patient QR Code...
              </Typography>
            </Box>
          )}

          {scanStep === 2 && scannedPatient && (
            <Box textAlign="center" sx={{ py: 2 }}>
              <VerifiedIcon sx={{ fontSize: 60, color: 'success.main' }} />
              <Typography variant="h6" color="success.main" sx={{ mt: 2, mb: 1 }}>
                Patient Verified!
              </Typography>
              <Typography variant="body1">
                <strong>Name:</strong> {scannedPatient.name}
              </Typography>
              <Typography variant="body1">
                <strong>Patient ID:</strong> {scannedPatient.id}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Box display="flex" justifyContent="space-between" width="100%">
            <Button 
              startIcon={<FlipCameraIcon />}
              onClick={toggleCamera}
              disabled={scanStep !== 0}
            >
              Switch Camera
            </Button>
            <Box>
              <Button onClick={stopQRScanner}>
                {scanStep === 2 ? 'Close' : 'Cancel'}
              </Button>
              {scanStep === 0 && (
                <Button 
                  variant="contained" 
                  onClick={simulateQRScan}
                  startIcon={<QrCodeIcon />}
                  sx={{ ml: 1 }}
                >
                  Demo Scan
                </Button>
              )}
            </Box>
          </Box>
        </DialogActions>
      </Dialog>
    </div>
  );
}