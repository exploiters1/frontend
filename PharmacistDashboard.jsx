// src/pages/PharmacistDashboard.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  CircularProgress,
  Snackbar,
  Alert,
  IconButton,
  Tooltip,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  InputAdornment,
  Paper,
  Fab,
  Tabs,
  Tab,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Divider,
  CardHeader,
} from "@mui/material";
import {
  LocalPharmacy as PharmacyIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Print as PrintIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  QrCodeScanner as ScanIcon,
  Person as PersonIcon,
  MedicalServices as MedicalIcon,
  Inventory as InventoryIcon,
  VerifiedUser as VerifiedIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
  History as HistoryIcon,
  Receipt as ReceiptIcon,
  CameraAlt as CameraIcon,
  QrCode as QrCodeIcon,
  Vaccines as VaccineIcon,
} from "@mui/icons-material";
import axios from "axios";
import { format, parseISO } from 'date-fns';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const BASE_URL = "http://127.0.0.1:5000";

export default function PharmacistDashboard() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [activeTab, setActiveTab] = useState(0);
  
  // Scanning states
  const [scanDialog, setScanDialog] = useState(false);
  const [scannedPatient, setScannedPatient] = useState(null);
  const [patientPrescriptions, setPatientPrescriptions] = useState([]);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Fetch prescriptions
  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/get_all_prescriptions`);
      if (res.data && !res.data.error) {
        const prescriptionsData = res.data.prescriptions || [];
        setPrescriptions(prescriptionsData);
        setFilteredPrescriptions(prescriptionsData);
      }
    } catch (err) {
      setMessage("Failed to fetch prescriptions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
    return () => {
      // Cleanup camera stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Camera and Scanning Functions
  const startCamera = async () => {
    setScanDialog(true);
    setScanning(true);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setMessage("Camera access denied. Using demo mode.");
      setScanning(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setScanDialog(false);
    setScanning(false);
  };

  const simulateQRScan = () => {
    setScanning(true);
    
    // Simulate scanning process
    setTimeout(() => {
      const patients = [...new Set(prescriptions.map(p => p.patient_id))];
      if (patients.length > 0) {
        const randomPatientId = patients[Math.floor(Math.random() * patients.length)];
        const patientScripts = prescriptions.filter(p => p.patient_id === randomPatientId);
        const patientName = patientScripts[0]?.patient_name || "Demo Patient";
        
        setScannedPatient({
          id: randomPatientId,
          name: patientName,
          prescriptionCount: patientScripts.length,
          lastVisit: patientScripts[0]?.date
        });
        setPatientPrescriptions(patientScripts);
        setMessage(`✅ Patient ${patientName} verified successfully!`);
        setActiveTab(1); // Switch to patient view
      } else {
        setMessage("No patients found for scanning demo.");
      }
      setScanning(false);
      setScanDialog(false);
    }, 2000);
  };

  // Search functionality
  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setSearch(value);
    
    if (!value) {
      setFilteredPrescriptions(prescriptions);
    } else {
      const filtered = prescriptions.filter(
        p =>
          p.patient_name?.toLowerCase().includes(value) ||
          p.doctor_name?.toLowerCase().includes(value) ||
          p.date?.toLowerCase().includes(value)
      );
      setFilteredPrescriptions(filtered);
    }
  };

  // Update dispense status
  const handleUpdateStatus = async (id, status) => {
    try {
      await axios.post(`${BASE_URL}/update_dispense_status`, {
        prescription_id: id,
        status,
      });
      setMessage(`📦 Prescription marked as ${status}`);
      fetchPrescriptions();
      
      // Update local state for scanned patient
      if (scannedPatient) {
        const updated = patientPrescriptions.map(p => 
          p.id === id ? { ...p, status } : p
        );
        setPatientPrescriptions(updated);
      }
    } catch (err) {
      setMessage("❌ Failed to update status");
    }
  };

  // Enhanced Print Function
  const handlePrint = (prescription) => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription - ${prescription.patient_name}</title>
        <style>
          body { 
            font-family: 'Arial', sans-serif; 
            margin: 30px; 
            line-height: 1.6;
            color: #333;
          }
          .header { 
            text-align: center; 
            border-bottom: 3px solid #2c5aa0; 
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .clinic-info {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .section { 
            margin: 25px 0; 
            padding: 20px;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
          }
          .medicine-table { 
            width: 100%; 
            border-collapse: collapse;
            margin: 15px 0;
          }
          .medicine-table th, .medicine-table td { 
            border: 1px solid #ddd; 
            padding: 12px; 
            text-align: left; 
          }
          .medicine-table th {
            background: #2c5aa0;
            color: white;
          }
          .footer { 
            margin-top: 40px; 
            text-align: center; 
            font-size: 12px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
          .verification-badge {
            background: #28a745;
            color: white;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 12px;
            margin-left: 10px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 style="color: #2c5aa0; margin-bottom: 10px;">MEDICAL PRESCRIPTION</h1>
          <div class="clinic-info">
            <h3 style="margin: 0; color: #2c5aa0;">City General Pharmacy</h3>
            <p style="margin: 5px 0;">123 Healthcare Street, Medical City</p>
            <p style="margin: 5px 0;">Phone: (555) 123-HEAL | License: PH-12345</p>
          </div>
        </div>
        
        <div class="section">
          <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 8px;">
            Patient Information
          </h3>
          <table style="width: 100%;">
            <tr>
              <td style="width: 30%;"><strong>Patient Name:</strong></td>
              <td>${prescription.patient_name}</td>
              <td><span class="verification-badge">Verified</span></td>
            </tr>
            <tr>
              <td><strong>Prescription Date:</strong></td>
              <td>${prescription.date}</td>
              <td><strong>Status:</strong> ${prescription.status}</td>
            </tr>
            <tr>
              <td><strong>Doctor:</strong></td>
              <td colspan="2">${prescription.doctor_name}</td>
            </tr>
          </table>
        </div>

        <div class="section">
          <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 8px;">
            Prescribed Medications
          </h3>
          <table class="medicine-table">
            <thead>
              <tr>
                <th>Medicine Name</th>
                <th>Dosage</th>
                <th>Duration</th>
                <th>Instructions</th>
              </tr>
            </thead>
            <tbody>
              ${prescription.medicines.map(med => `
                <tr>
                  <td><strong>${med.name}</strong></td>
                  <td>${med.dosage}</td>
                  <td>${med.duration}</td>
                  <td>${med.instructions || 'Take as directed'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${prescription.prescription_text ? `
        <div class="section">
          <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 8px;">
            Doctor's Instructions
          </h3>
          <p>${prescription.prescription_text}</p>
        </div>
        ` : ''}

        ${prescription.notes ? `
        <div class="section">
          <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 8px;">
            Additional Notes
          </h3>
          <p>${prescription.notes}</p>
        </div>
        ` : ''}

        <div class="footer">
          <p><strong>Generated by Advanced Pharmacy System</strong></p>
          <p>Printed on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
          <p>This is a computer-generated document and does not require signature</p>
        </div>
      </body>
      </html>
    `;
    
    const win = window.open("", "", "width=900,height=700");
    win.document.write(printContent);
    win.document.close();
    win.print();
  };

  // Generate Patient Report PDF
  const generatePatientReport = async () => {
    if (!scannedPatient) return;
    
    const element = document.getElementById('patient-report');
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`patient-report-${scannedPatient.name}-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  // Statistics
  const stats = {
    total: prescriptions.length,
    pending: prescriptions.filter(p => p.status === "Pending").length,
    dispensed: prescriptions.filter(p => p.status === "Dispensed").length,
    uniquePatients: new Set(prescriptions.map(p => p.patient_id)).size
  };

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="80vh">
        <CircularProgress size={60} />
        <Typography variant="h6" color="textSecondary" sx={{ mt: 2 }}>
          Loading Advanced Pharmacy System...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, bgcolor: '#f8f9fa', minHeight: '100vh' }}>
      {/* Floating Scan Button */}
      <Fab
        color="primary"
        aria-label="scan patient"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
        onClick={startCamera}
      >
        <ScanIcon />
      </Fab>

      {/* Header Section */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
            <PharmacyIcon sx={{ mr: 2, verticalAlign: 'middle', fontSize: 40 }} />
            Advanced Pharmacy Management
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Professional prescription management with patient verification
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          <Button
            startIcon={<RefreshIcon />}
            variant="outlined"
            onClick={fetchPrescriptions}
          >
            Refresh
          </Button>
          <Button
            startIcon={<ScanIcon />}
            variant="contained"
            onClick={startCamera}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            Scan Patient
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Prescriptions"
            value={stats.total}
            icon={<InventoryIcon />}
            color="#1976d2"
            subtitle="All prescriptions"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending"
            value={stats.pending}
            icon={<CancelIcon />}
            color="#ed6c02"
            subtitle="Awaiting dispense"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Dispensed"
            value={stats.dispensed}
            icon={<CheckCircleIcon />}
            color="#2e7d32"
            subtitle="Completed today"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Patients"
            value={stats.uniquePatients}
            icon={<PersonIcon />}
            color="#9c27b0"
            subtitle="Unique patients"
          />
        </Grid>
      </Grid>

      {/* Scanned Patient Banner */}
      {scannedPatient && (
        <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box display="flex" alignItems="center">
                <VerifiedIcon sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    PATIENT VERIFIED - READY FOR DISPENSING
                  </Typography>
                  <Typography variant="body1">
                    {scannedPatient.name} • {scannedPatient.prescriptionCount} Prescriptions • Last Visit: {scannedPatient.lastVisit}
                  </Typography>
                </Box>
              </Box>
              <Box display="flex" gap={1}>
                <Button 
                  color="inherit" 
                  startIcon={<DownloadIcon />}
                  onClick={generatePatientReport}
                >
                  Export
                </Button>
                <Button 
                  color="inherit" 
                  startIcon={<CloseIcon />}
                  onClick={() => {
                    setScannedPatient(null);
                    setActiveTab(0);
                  }}
                >
                  Clear
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Card>
        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab 
            label="All Prescriptions" 
            icon={<InventoryIcon />} 
            iconPosition="start" 
          />
          <Tab 
            label={scannedPatient ? `Patient: ${scannedPatient.name}` : "Patient View"} 
            icon={<PersonIcon />} 
            iconPosition="start" 
            disabled={!scannedPatient}
          />
          <Tab 
            label="Dispensing" 
            icon={<VaccineIcon />} 
            iconPosition="start" 
          />
        </Tabs>

        <CardContent>
          {/* Tab 1: All Prescriptions */}
          {activeTab === 0 && (
            <AllPrescriptionsView
              prescriptions={filteredPrescriptions}
              search={search}
              onSearch={handleSearch}
              onUpdateStatus={handleUpdateStatus}
              onPrint={handlePrint}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={setPage}
              onRowsPerPageChange={setRowsPerPage}
            />
          )}

          {/* Tab 2: Patient View */}
          {activeTab === 1 && scannedPatient && (
            <PatientView
              patient={scannedPatient}
              prescriptions={patientPrescriptions}
              onUpdateStatus={handleUpdateStatus}
              onPrint={handlePrint}
            />
          )}

          {/* Tab 3: Dispensing */}
          {activeTab === 2 && (
            <DispensingView
              scannedPatient={scannedPatient}
              onStartScan={startCamera}
            />
          )}
        </CardContent>
      </Card>

      {/* Scanning Dialog */}
      <ScanDialog
        open={scanDialog}
        scanning={scanning}
        videoRef={videoRef}
        onClose={stopCamera}
        onSimulateScan={simulateQRScan}
      />

      {/* Hidden element for PDF generation */}
      <Box id="patient-report" sx={{ display: 'none' }}>
        {scannedPatient && (
          <PatientReport patient={scannedPatient} prescriptions={patientPrescriptions} />
        )}
      </Box>

      {/* Notification Snackbar */}
      <Snackbar
        open={!!message}
        autoHideDuration={4000}
        onClose={() => setMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setMessage("")} severity="info" sx={{ width: "100%" }}>
          {message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Component: Statistics Card
const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{ 
    p: 2, 
    background: `linear-gradient(135deg, ${color}20, ${color}40)`,
    border: `1px solid ${color}30`,
    transition: 'transform 0.2s, box-shadow 0.2s',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: 3
    }
  }}>
    <Box display="flex" alignItems="center" justifyContent="space-between">
      <Box>
        <Typography color="textSecondary" variant="body2" fontWeight="medium">
          {title}
        </Typography>
        <Typography variant="h4" fontWeight="bold" color={color} sx={{ mt: 0.5 }}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="textSecondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      <Avatar sx={{ bgcolor: `${color}20`, color, width: 48, height: 48 }}>
        {icon}
      </Avatar>
    </Box>
  </Card>
);

// Component: All Prescriptions View
const AllPrescriptionsView = ({ 
  prescriptions, 
  search, 
  onSearch, 
  onUpdateStatus, 
  onPrint, 
  page, 
  rowsPerPage, 
  onPageChange, 
  onRowsPerPageChange 
}) => (
  <Box>
    {/* Search Bar */}
    <Box sx={{ mb: 3 }}>
      <TextField
        placeholder="Search patients, doctors, medications..."
        fullWidth
        value={search}
        onChange={onSearch}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
        }}
      />
    </Box>

    {/* Prescriptions Table */}
    <TableContainer component={Paper} variant="outlined">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell><strong>Patient</strong></TableCell>
            <TableCell><strong>Doctor</strong></TableCell>
            <TableCell><strong>Date</strong></TableCell>
            <TableCell><strong>Medications</strong></TableCell>
            <TableCell><strong>Status</strong></TableCell>
            <TableCell align="center"><strong>Actions</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {prescriptions
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((prescription) => (
            <TableRow key={prescription.id} hover>
              <TableCell>
                <Box display="flex" alignItems="center">
                  <Avatar sx={{ width: 32, height: 32, mr: 2, bgcolor: 'primary.main' }}>
                    <PersonIcon fontSize="small" />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {prescription.patient_name}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      ID: {prescription.patient_id}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Box display="flex" alignItems="center">
                  <MedicalIcon sx={{ mr: 1, color: 'secondary.main', fontSize: 20 }} />
                  <Typography variant="body2">
                    {prescription.doctor_name}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {prescription.date}
                </Typography>
              </TableCell>
              <TableCell>
                <Box>
                  <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                    {prescription.medicines?.slice(0, 2).map(m => m.name).join(', ')}
                    {prescription.medicines?.length > 2 && ` +${prescription.medicines.length - 2} more`}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {prescription.medicines?.length || 0} medications
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  label={prescription.status}
                  color={prescription.status === "Dispensed" ? "success" : "warning"}
                  size="small"
                />
              </TableCell>
              <TableCell align="center">
                <Box display="flex" justifyContent="center" gap={1}>
                  <Tooltip title="Dispense Medication">
                    <IconButton
                      size="small"
                      color="success"
                      onClick={() => onUpdateStatus(prescription.id, "Dispensed")}
                      disabled={prescription.status === "Dispensed"}
                    >
                      <CheckCircleIcon />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Print Prescription">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => onPrint(prescription)}
                    >
                      <PrintIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>

    <TablePagination
      rowsPerPageOptions={[5, 10, 25]}
      component="div"
      count={prescriptions.length}
      rowsPerPage={rowsPerPage}
      page={page}
      onPageChange={(event, newPage) => onPageChange(newPage)}
      onRowsPerPageChange={(event) => {
        onRowsPerPageChange(parseInt(event.target.value, 10));
        onPageChange(0);
      }}
    />
  </Box>
);

// Component: Patient View
const PatientView = ({ patient, prescriptions, onUpdateStatus, onPrint }) => (
  <Box>
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card sx={{ mb: 2 }}>
          <CardHeader
            title="Patient Summary"
            avatar={<PersonIcon color="primary" />}
          />
          <CardContent>
            <List dense>
              <ListItem>
                <ListItemText 
                  primary="Patient Name" 
                  secondary={patient.name}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Patient ID" 
                  secondary={patient.id}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Total Prescriptions" 
                  secondary={patient.prescriptionCount}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Last Visit" 
                  secondary={patient.lastVisit}
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} md={8}>
        <Typography variant="h6" gutterBottom>
          Prescription History ({prescriptions.length})
        </Typography>
        
        {prescriptions.length === 0 ? (
          <Typography color="textSecondary" textAlign="center" sx={{ py: 4 }}>
            No prescriptions found for this patient.
          </Typography>
        ) : (
          <Box display="flex" flexDirection="column" gap={2}>
            {prescriptions.map((prescription) => (
              <Card key={prescription.id} variant="outlined">
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={3}>
                      <Typography variant="body2" color="textSecondary">
                        Date
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {prescription.date}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <Typography variant="body2" color="textSecondary">
                        Doctor
                      </Typography>
                      <Typography variant="body1">
                        {prescription.doctor_name}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <Chip
                        label={prescription.status}
                        color={prescription.status === "Dispensed" ? "success" : "warning"}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Box display="flex" gap={1} justifyContent="flex-end">
                        <Button
                          size="small"
                          startIcon={<CheckCircleIcon />}
                          onClick={() => onUpdateStatus(prescription.id, "Dispensed")}
                          disabled={prescription.status === "Dispensed"}
                          variant="outlined"
                          color="success"
                        >
                          Dispense
                        </Button>
                        <Button
                          size="small"
                          startIcon={<PrintIcon />}
                          onClick={() => onPrint(prescription)}
                          variant="outlined"
                        >
                          Print
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                  
                  {/* Medicines */}
                  {prescription.medicines && prescription.medicines.length > 0 && (
                    <Box sx={{ mt: 2, pl: 2, borderLeft: '2px solid', borderColor: 'primary.main' }}>
                      <Typography variant="body2" fontWeight="bold" color="primary">
                        Medications:
                      </Typography>
                      <Box display="flex" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
                        {prescription.medicines.map((medicine, index) => (
                          <Chip
                            key={index}
                            label={`${medicine.name} - ${medicine.dosage}`}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Grid>
    </Grid>
  </Box>
);

// Component: Dispensing View
const DispensingView = ({ scannedPatient, onStartScan }) => (
  <Box textAlign="center" sx={{ py: 8 }}>
    {!scannedPatient ? (
      <>
        <ScanIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="textSecondary" gutterBottom>
          Ready for Medication Dispensing
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
          Scan a patient's QR code to begin the dispensing process
        </Typography>
        <Button
          variant="contained"
          startIcon={<ScanIcon />}
          onClick={onStartScan}
          size="large"
        >
          Scan Patient QR Code
        </Button>
      </>
    ) : (
      <>
        <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
        <Typography variant="h6" color="success.main" gutterBottom>
          Ready to Dispense for {scannedPatient.name}
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
          Switch to Patient View to manage prescriptions
        </Typography>
        <Button
          variant="contained"
          startIcon={<VaccineIcon />}
          onClick={() => {/* Dispensing logic would go here */}}
          size="large"
        >
          Start Dispensing Process
        </Button>
      </>
    )}
  </Box>
);

// Component: Scan Dialog
const ScanDialog = ({ open, scanning, videoRef, onClose, onSimulateScan }) => (
  <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
    <DialogTitle>
      <Box display="flex" alignItems="center" gap={1}>
        <ScanIcon color="primary" />
        Patient QR Code Scanner
      </Box>
    </DialogTitle>
    <DialogContent>
      <Box textAlign="center" sx={{ py: 4 }}>
        {scanning ? (
          <Box>
            <Box
              ref={videoRef}
              component="video"
              autoPlay
              playsInline
              sx={{
                width: '100%',
                maxWidth: 400,
                height: 300,
                backgroundColor: '#000',
                borderRadius: 2,
                mb: 2
              }}
            />
            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
              Point camera at patient's QR code...
            </Typography>
            <LinearProgress sx={{ mb: 2 }} />
          </Box>
        ) : (
          <Box>
            <CameraIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="textSecondary" gutterBottom>
              Camera Access Required
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Please allow camera permissions to scan patient QR codes
            </Typography>
          </Box>
        )}
      </Box>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button 
        variant="contained" 
        onClick={onSimulateScan}
        disabled={scanning}
        startIcon={<QrCodeIcon />}
      >
        Demo Scan
      </Button>
    </DialogActions>
  </Dialog>
);

// Component: Patient Report (for PDF generation)
const PatientReport = ({ patient, prescriptions }) => (
  <Box sx={{ p: 3 }}>
    <Typography variant="h4" gutterBottom color="primary">
      Patient Medical Report
    </Typography>
    <Typography variant="h6" gutterBottom>
      {patient.name} - Patient ID: {patient.id}
    </Typography>
    <Typography variant="body2" color="textSecondary" gutterBottom>
      Generated on {format(new Date(), 'PPPP')}
    </Typography>
    
    <Divider sx={{ my: 2 }} />
    
    <Box sx={{ mt: 3 }}>
      <Typography variant="h5" gutterBottom color="primary">
        Prescription History
      </Typography>
      {prescriptions.map((prescription, index) => (
        <Box key={prescription.id} sx={{ mb: 3, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
          <Typography variant="h6" gutterBottom>
            Prescription #{index + 1}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="body2"><strong>Date:</strong> {prescription.date}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2"><strong>Doctor:</strong> {prescription.doctor_name}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2"><strong>Status:</strong> {prescription.status}</Typography>
            </Grid>
          </Grid>
          
          {prescription.medicines && prescription.medicines.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" fontWeight="bold">
                Medications:
              </Typography>
              <ul>
                {prescription.medicines.map((medicine, medIndex) => (
                  <li key={medIndex}>
                    <Typography variant="body2">
                      {medicine.name} - {medicine.dosage} ({medicine.duration})
                    </Typography>
                  </li>
                ))}
              </ul>
            </Box>
          )}
        </Box>
      ))}
    </Box>
  </Box>
);