// src/pages/PatientRecords.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  CircularProgress,
  TextField,
  Tabs,
  Tab,
  Snackbar,
  Alert,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Menu,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  Breadcrumbs,
  Link,
  InputAdornment,
  CardHeader
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Assignment as AssignmentIcon,
  Medication as MedicationIcon,
  Print as PrintIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  MoreVert as MoreVertIcon,
  BarChart as BarChartIcon,
  Timeline as TimelineIcon,
  PieChart as PieChartIcon,
  CalendarToday as CalendarIcon,
  LocalHospital as HospitalIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon,
  Home as HomeIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon
} from "@mui/icons-material";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import axios from "axios";

const BASE_URL = "http://127.0.0.1:5000";

// Color palette for charts
const CHART_COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088fe', '#00C49F'];

const SEVERITY_COLORS = {
  low: 'success',
  medium: 'warning',
  high: 'error',
  critical: 'error'
};

const VITAL_RANGES = {
  blood_pressure: { min: 90, max: 120, unit: 'mmHg' },
  heart_rate: { min: 60, max: 100, unit: 'bpm' },
  temperature: { min: 36.1, max: 37.2, unit: '°C' },
  blood_sugar: { min: 70, max: 140, unit: 'mg/dL' },
  oxygen_saturation: { min: 95, max: 100, unit: '%' }
};

export default function PatientRecords() {
  const navigate = useNavigate();
  const { id } = useParams();

  // State Management
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [scanReports, setScanReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState(0);
  const [chartType, setChartType] = useState('line');
  const [msg, setMsg] = useState("");
  const [severity, setSeverity] = useState("success");
  
  // Dialog states
  const [addRecordDialog, setAddRecordDialog] = useState(false);
  const [uploadScanDialog, setUploadScanDialog] = useState(false);
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  
  // Form states
  const [newRecord, setNewRecord] = useState({
    diagnosis: "",
    symptoms: "",
    current_condition: "",
    treatment_plan: "",
    medications: "",
    blood_pressure: "",
    heart_rate: "",
    temperature: "",
    weight: "",
    height: "",
    blood_sugar: "",
    oxygen_saturation: "",
    allergies: "",
    follow_up_date: "",
    next_appointment_date: "",
    doctor_notes: "",
    record_type: "consultation",
    severity: "medium"
  });

  const [scanReport, setScanReport] = useState({
    report_type: "",
    report_date: new Date().toISOString().split('T')[0],
    description: "",
    findings: "",
    file: null,
    fileName: ""
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecordType, setSelectedRecordType] = useState('all');

  // ------------------ UTILITY FUNCTIONS ------------------
  const getCurrentDoctor = () => {
    try {
      const userData = localStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        if (user.role === "doctor") {
          return user;
        }
      }
    } catch (error) {
      console.error("Error getting doctor info:", error);
    }
    return null;
  };

  const showMessage = (message, type = "success") => {
    setMsg(message);
    setSeverity(type);
  };

  // ------------------ DATA FETCHING ------------------
  const fetchAllData = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchPatient(),
        fetchRecords(),
        fetchPrescriptions(),
        fetchAppointments(),
        fetchScanReports()
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
      showMessage("Failed to refresh data", "error");
    } finally {
      setRefreshing(false);
    }
  }, [id]);

  const fetchPatient = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/profile/patient/${id}`);
      if (!res.data.error) setPatient(res.data);
    } catch (err) {
      console.error("Patient fetch error:", err);
      showMessage("Failed to load patient data", "error");
    }
  };

  const fetchRecords = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/patient-records/${id}`);
      if (!res.data.error) setRecords(res.data || []);
    } catch (err) {
      console.error("Records fetch error:", err);
      showMessage("Failed to load medical records", "error");
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/prescriptions/patient/${id}`);
      if (!res.data.error) setPrescriptions(res.data || []);
    } catch (err) {
      console.error("Prescriptions fetch error:", err);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/appointments/patient/${id}`);
      if (!res.data.error) setAppointments(res.data || []);
    } catch (err) {
      console.error("Appointments fetch error:", err);
    }
  };

  const fetchScanReports = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/scan-reports/patient/${id}`);
      if (!res.data.error) setScanReports(res.data || []);
    } catch (err) {
      console.error("Scan reports fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // ------------------ RECORD MANAGEMENT ------------------
  const handleAddRecord = async () => {
    try {
      const currentDoctor = getCurrentDoctor();
      if (!currentDoctor) {
        showMessage("Doctor not logged in. Please login as a doctor.", "error");
        return;
      }

      // Validation
      if (!newRecord.diagnosis.trim() || !newRecord.symptoms.trim() || 
          !newRecord.current_condition.trim() || !newRecord.treatment_plan.trim()) {
        showMessage("Please fill in all required fields", "error");
        return;
      }

      const recordData = {
        patient_id: parseInt(id),
        doctor_id: parseInt(currentDoctor.id),
        ...newRecord,
        heart_rate: newRecord.heart_rate ? parseFloat(newRecord.heart_rate) : null,
        temperature: newRecord.temperature ? parseFloat(newRecord.temperature) : null,
        weight: newRecord.weight ? parseFloat(newRecord.weight) : null,
        height: newRecord.height ? parseFloat(newRecord.height) : null,
        blood_sugar: newRecord.blood_sugar ? parseFloat(newRecord.blood_sugar) : null,
        oxygen_saturation: newRecord.oxygen_saturation ? parseFloat(newRecord.oxygen_saturation) : null,
        medications: newRecord.medications.trim() || null,
        allergies: newRecord.allergies.trim() || null,
        doctor_notes: newRecord.doctor_notes.trim() || null,
        follow_up_date: newRecord.follow_up_date || null,
        next_appointment_date: newRecord.next_appointment_date || null,
      };

      const response = await axios.post(`${BASE_URL}/patient-records`, recordData);
      
      if (response.data.error) throw new Error(response.data.error);
      
      showMessage("Medical record added successfully!");
      setAddRecordDialog(false);
      
      // Reset form
      setNewRecord({
        diagnosis: "",
        symptoms: "",
        current_condition: "",
        treatment_plan: "",
        medications: "",
        blood_pressure: "",
        heart_rate: "",
        temperature: "",
        weight: "",
        height: "",
        blood_sugar: "",
        oxygen_saturation: "",
        allergies: "",
        follow_up_date: "",
        next_appointment_date: "",
        doctor_notes: "",
        record_type: "consultation",
        severity: "medium"
      });
      
      fetchRecords();
    } catch (err) {
      console.error("Add record error:", err);
      showMessage(err.response?.data?.error || "Failed to add record", "error");
    }
  };

  // ------------------ SCAN REPORT MANAGEMENT ------------------
  const handleUploadScanReport = async () => {
    try {
      const currentDoctor = getCurrentDoctor();
      if (!currentDoctor) {
        showMessage("Doctor not logged in", "error");
        return;
      }

      if (!scanReport.report_type.trim()) {
        showMessage("Please select a report type", "error");
        return;
      }

      const formData = new FormData();
      formData.append('patient_id', id);
      formData.append('doctor_id', currentDoctor.id);
      formData.append('report_type', scanReport.report_type);
      formData.append('report_date', scanReport.report_date);
      formData.append('description', scanReport.description);
      formData.append('findings', scanReport.findings);
      
      if (scanReport.file) {
        formData.append('scan_file', scanReport.file);
      }

      const response = await axios.post(`${BASE_URL}/scan-reports/upload`, formData);

      if (response.data.error) throw new Error(response.data.error);

      showMessage("Scan report uploaded successfully!");
      setUploadScanDialog(false);
      setScanReport({
        report_type: "",
        report_date: new Date().toISOString().split('T')[0],
        description: "",
        findings: "",
        file: null,
        fileName: ""
      });
      fetchScanReports();
    } catch (err) {
      console.error("Upload scan report error:", err);
      showMessage(err.response?.data?.error || "Failed to upload scan report", "error");
    }
  };

  const handleDownloadScan = async (scanId, fileName) => {
    try {
      const response = await axios.get(`${BASE_URL}/scan-reports/download/${scanId}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName || 'scan_report');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      showMessage("Failed to download scan report", "error");
    }
  };

  // ------------------ FILE HANDLING ------------------
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        showMessage("File size too large. Please select a file smaller than 10MB.", "error");
        return;
      }
      
      // Check file type
      const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'application/pdf', 
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        showMessage("Please select a valid file type (JPEG, PNG, GIF, PDF, DOC, DOCX)", "error");
        return;
      }
      
      setScanReport({
        ...scanReport, 
        file: file,
        fileName: file.name
      });
    }
  };

  // ------------------ EXPORT & SHARE FUNCTIONS ------------------
  const exportToPDF = () => {
    window.print();
    showMessage("PDF export ready - use browser print to save as PDF");
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Diagnosis', 'Condition', 'BP', 'Sugar', 'Temperature', 'Weight', 'Height'];
    const csvData = records.map(record => [
      new Date(record.created_at).toLocaleDateString(),
      record.diagnosis || '',
      record.current_condition || '',
      record.blood_pressure || '',
      record.blood_sugar || '',
      record.temperature || '',
      record.weight || '',
      record.height || ''
    ]);
    
    const csvContent = [headers, ...csvData].map(row => 
      row.map(field => `"${field}"`).join(',')
    ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `patient-${patient?.name}-records.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showMessage("CSV exported successfully!");
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Medical Records - ${patient?.name}`,
          text: `Medical records summary for ${patient?.name}`,
          url: window.location.href,
        });
        showMessage("Records shared successfully!");
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      showMessage("Link copied to clipboard!");
    }
  };

  // ------------------ DATA PROCESSING ------------------
  const calculateBMI = (weight, height) => {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getHealthStatus = () => {
    if (records.length === 0) return { status: 'Unknown', color: 'default', score: 0 };
    
    const lastRecord = records[records.length - 1];
    let score = 100;
    
    // Blood Pressure check
    if (lastRecord.blood_pressure) {
      const systolic = parseInt(lastRecord.blood_pressure.split('/')[0]);
      if (systolic > 140) score -= 30;
      else if (systolic > 120) score -= 15;
    }
    
    // Heart Rate check
    if (lastRecord.heart_rate) {
      const hr = parseInt(lastRecord.heart_rate);
      if (hr < 60 || hr > 100) score -= 20;
    }
    
    // Blood Sugar check
    if (lastRecord.blood_sugar) {
      const sugar = parseInt(lastRecord.blood_sugar);
      if (sugar < 70 || sugar > 140) score -= 25;
    }
    
    if (score >= 80) return { status: 'Excellent', color: 'success', score };
    if (score >= 60) return { status: 'Good', color: 'success', score };
    if (score >= 40) return { status: 'Fair', color: 'warning', score };
    return { status: 'Poor', color: 'error', score };
  };

  const getVitalStatus = (value, type) => {
    if (!value) return { status: 'unknown', color: 'default' };
    
    const range = VITAL_RANGES[type];
    if (!range) return { status: 'normal', color: 'success' };
    
    const numValue = parseFloat(value);
    
    if (numValue < range.min) return { status: 'low', color: 'warning' };
    if (numValue > range.max) return { status: 'high', color: 'error' };
    return { status: 'normal', color: 'success' };
  };

  // ------------------ FILTERED DATA ------------------
  const filteredRecords = records.filter(record => {
    const matchesSearch = searchTerm === '' || 
      record.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.symptoms?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.current_condition?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedRecordType === 'all' || record.record_type === selectedRecordType;
    
    return matchesSearch && matchesType;
  });

  // ------------------ CHART DATA ------------------
  const chartData = records.map((rec, index) => ({
    name: `Visit ${index + 1}`,
    date: new Date(rec.created_at).toLocaleDateString(),
    bp: rec.blood_pressure ? parseInt(rec.blood_pressure.split('/')[0]) || 0 : 0,
    sugar: rec.blood_sugar || 0,
    temp: rec.temperature || 0,
    weight: rec.weight || 0,
    heartRate: rec.heart_rate || 0,
  }));

  const medicationData = prescriptions.reduce((acc, prescription) => {
    prescription.medicines?.forEach(med => {
      const existing = acc.find(item => item.name === med.name);
      if (existing) {
        existing.count++;
      } else {
        acc.push({ name: med.name, count: 1 });
      }
    });
    return acc;
  }, []);

  const healthStatus = getHealthStatus();

  // ------------------ RENDER COMPONENT ------------------
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh" flexDirection="column">
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>Loading Patient Records...</Typography>
      </Box>
    );
  }

  if (!patient) {
    return (
      <Box textAlign="center" mt={5}>
        <Typography variant="h6" color="error" gutterBottom>
          Patient not found or access denied.
        </Typography>
        <Button variant="contained" onClick={() => navigate(-1)} sx={{ mt: 2 }}>
          Go Back
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* HEADER */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3} flexWrap="wrap" gap={2}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate(-1)}>
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Patient Medical Records
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Chip 
                label={healthStatus.status} 
                color={healthStatus.color}
                icon={healthStatus.color === 'success' ? <CheckCircleIcon /> : <WarningIcon />}
              />
              <Typography variant="body2" color="text.secondary">
                Last updated: {records.length > 0 ? new Date(records[records.length - 1].created_at).toLocaleDateString() : 'Never'}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        <Box display="flex" gap={1} flexWrap="wrap">
          <TextField
            size="small"
            placeholder="Search records..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 200 }}
          />
          
          <Tooltip title="Filter records">
            <IconButton onClick={(e) => setFilterMenuAnchor(e.currentTarget)}>
              <FilterIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Refresh data">
            <IconButton onClick={fetchAllData} disabled={refreshing}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="More actions">
            <IconButton onClick={(e) => setActionMenuAnchor(e.currentTarget)}>
              <MoreVertIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* FILTER MENU */}
      <Menu
        anchorEl={filterMenuAnchor}
        open={Boolean(filterMenuAnchor)}
        onClose={() => setFilterMenuAnchor(null)}
      >
        <MenuItem disabled>Filter by Record Type</MenuItem>
        <MenuItem 
          selected={selectedRecordType === 'all'}
          onClick={() => { setSelectedRecordType('all'); setFilterMenuAnchor(null); }}
        >
          All Records
        </MenuItem>
        <MenuItem 
          selected={selectedRecordType === 'consultation'}
          onClick={() => { setSelectedRecordType('consultation'); setFilterMenuAnchor(null); }}
        >
          Consultations
        </MenuItem>
        <MenuItem 
          selected={selectedRecordType === 'followup'}
          onClick={() => { setSelectedRecordType('followup'); setFilterMenuAnchor(null); }}
        >
          Follow-ups
        </MenuItem>
        <MenuItem 
          selected={selectedRecordType === 'emergency'}
          onClick={() => { setSelectedRecordType('emergency'); setFilterMenuAnchor(null); }}
        >
          Emergency
        </MenuItem>
      </Menu>

      {/* ACTION MENU */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={() => setActionMenuAnchor(null)}
      >
        <MenuItem onClick={exportToPDF}>
          <ListItemIcon><DownloadIcon fontSize="small" /></ListItemIcon>
          Export to PDF
        </MenuItem>
        <MenuItem onClick={exportToCSV}>
          <ListItemIcon><DownloadIcon fontSize="small" /></ListItemIcon>
          Export to CSV
        </MenuItem>
        <MenuItem onClick={handleShare}>
          <ListItemIcon><ShareIcon fontSize="small" /></ListItemIcon>
          Share Records
        </MenuItem>
        <MenuItem onClick={() => window.print()}>
          <ListItemIcon><PrintIcon fontSize="small" /></ListItemIcon>
          Print
        </MenuItem>
      </Menu>

      {/* SUMMARY CARDS */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card sx={{ textAlign: 'center', p: 2, bgcolor: '#e3f2fd' }}>
            <Avatar sx={{ bgcolor: '#1976d2', mx: 'auto', mb: 1 }}>
              <PersonIcon />
            </Avatar>
            <Typography variant="h6" fontWeight="bold">{patient.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {patient.age} years • {patient.gender || 'Not specified'}
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ textAlign: 'center', p: 2, bgcolor: '#e8f5e9' }}>
            <Avatar sx={{ bgcolor: '#2e7d32', mx: 'auto', mb: 1 }}>
              <AssignmentIcon />
            </Avatar>
            <Typography variant="h4" fontWeight="bold">{records.length}</Typography>
            <Typography variant="body2">Medical Records</Typography>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ textAlign: 'center', p: 2, bgcolor: '#fff3e0' }}>
            <Avatar sx={{ bgcolor: '#f57c00', mx: 'auto', mb: 1 }}>
              <MedicationIcon />
            </Avatar>
            <Typography variant="h4" fontWeight="bold">{prescriptions.length}</Typography>
            <Typography variant="body2">Prescriptions</Typography>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ textAlign: 'center', p: 2, bgcolor: '#fce4ec' }}>
            <Avatar sx={{ bgcolor: '#c2185b', mx: 'auto', mb: 1 }}>
              <CalendarIcon />
            </Avatar>
            <Typography variant="h4" fontWeight="bold">{appointments.length}</Typography>
            <Typography variant="body2">Appointments</Typography>
          </Card>
        </Grid>
      </Grid>

      {/* MAIN CONTENT */}
      <Grid container spacing={3}>
        {/* SIDEBAR */}
        <Grid item xs={12} md={4}>
          {/* PATIENT INFO */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <HospitalIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">Patient Details</Typography>
              </Box>
              
              <List dense>
                <ListItem>
                  <ListItemIcon><EmailIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="Email" secondary={patient.email || 'Not provided'} />
                </ListItem>
                <ListItem>
                  <ListItemIcon><PhoneIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="Phone" secondary={patient.phone_number || 'Not provided'} />
                </ListItem>
                <ListItem>
                  <ListItemIcon><LocationIcon color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Address" 
                    secondary={patient.address ? `${patient.address}, ${patient.city}` : 'Not provided'} 
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* QUICK ACTIONS */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Quick Actions
              </Typography>
              <Button
                fullWidth
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setAddRecordDialog(true)}
                sx={{ mb: 1 }}
              >
                Add New Record
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                onClick={() => setUploadScanDialog(true)}
                sx={{ mb: 1 }}
              >
                Upload Scan Report
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<CalendarIcon />}
                onClick={() => navigate(`/patient/${id}/appointments`)}
                sx={{ mb: 1 }}
              >
                Schedule Appointment
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<MedicationIcon />}
                onClick={() => navigate(`/patient/${id}/prescriptions`)}
              >
                View Prescriptions
              </Button>
            </CardContent>
          </Card>

          {/* VITAL STATS */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Current Vital Statistics
              </Typography>
              {records.length > 0 ? (
                <Box>
                  <Typography variant="body2">
                    BP: <strong>{records[records.length - 1].blood_pressure || 'N/A'}</strong>
                  </Typography>
                  <Typography variant="body2">
                    Heart Rate: <strong>{records[records.length - 1].heart_rate || 'N/A'} bpm</strong>
                  </Typography>
                  <Typography variant="body2">
                    Temperature: <strong>{records[records.length - 1].temperature || 'N/A'}°C</strong>
                  </Typography>
                  <Typography variant="body2">
                    Blood Sugar: <strong>{records[records.length - 1].blood_sugar || 'N/A'} mg/dL</strong>
                  </Typography>
                  {records[records.length - 1].weight && records[records.length - 1].height && (
                    <Typography variant="body2">
                      BMI: <strong>{calculateBMI(records[records.length - 1].weight, records[records.length - 1].height)}</strong>
                    </Typography>
                  )}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No vital statistics recorded
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* MAIN CONTENT AREA */}
        <Grid item xs={12} md={8}>
          {/* CHARTS */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                  Health Trends
                </Typography>
                <Box>
                  <Tooltip title="Line Chart">
                    <IconButton 
                      size="small" 
                      onClick={() => setChartType('line')}
                      color={chartType === 'line' ? 'primary' : 'default'}
                    >
                      <TimelineIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Bar Chart">
                    <IconButton 
                      size="small" 
                      onClick={() => setChartType('bar')}
                      color={chartType === 'bar' ? 'primary' : 'default'}
                    >
                      <BarChartIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Pie Chart">
                    <IconButton 
                      size="small" 
                      onClick={() => setChartType('pie')}
                      color={chartType === 'pie' ? 'primary' : 'default'}
                    >
                      <PieChartIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              {records.length === 0 ? (
                <Typography color="text.secondary" textAlign="center" py={4}>
                  No data available for charts
                </Typography>
              ) : chartType === 'pie' ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={medicationData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {medicationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : chartType === 'bar' ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <ChartTooltip />
                    <Legend />
                    <Bar dataKey="bp" fill="#ef5350" name="Blood Pressure" />
                    <Bar dataKey="sugar" fill="#42a5f5" name="Blood Sugar" />
                    <Bar dataKey="temp" fill="#66bb6a" name="Temperature" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <ChartTooltip />
                    <Legend />
                    <Line type="monotone" dataKey="bp" stroke="#ef5350" name="Blood Pressure" />
                    <Line type="monotone" dataKey="sugar" stroke="#42a5f5" name="Blood Sugar" />
                    <Line type="monotone" dataKey="temp" stroke="#66bb6a" name="Temperature" />
                    <Line type="monotone" dataKey="weight" stroke="#ffa726" name="Weight" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* TABS */}
          <Card>
            <CardContent>
              <Tabs
                value={tab}
                onChange={(e, v) => setTab(v)}
                sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
              >
                <Tab icon={<AssignmentIcon />} label="Medical Records" />
                <Tab icon={<MedicationIcon />} label="Medications" />
                <Tab icon={<DescriptionIcon />} label="Scan Reports" />
                <Tab icon={<CalendarIcon />} label="Appointments" />
              </Tabs>

              {/* MEDICAL RECORDS TAB */}
              {tab === 0 && (
                <Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Medical History</Typography>
                    <Button
                      startIcon={<AddIcon />}
                      variant="outlined"
                      size="small"
                      onClick={() => setAddRecordDialog(true)}
                    >
                      Add Record
                    </Button>
                  </Box>
                  
                  {filteredRecords.length === 0 ? (
                    <Typography color="text.secondary" textAlign="center" py={4}>
                      {searchTerm || selectedRecordType !== 'all' ? 'No matching records found' : 'No medical records found'}
                    </Typography>
                  ) : (
                    <List>
                      {filteredRecords.map((record, index) => (
                        <Accordion key={record.id || index} sx={{ mb: 1 }}>
                          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Box sx={{ width: '100%' }}>
                              <Box display="flex" justifyContent="space-between">
                                <Typography fontWeight="bold">
                                  {new Date(record.created_at).toLocaleDateString()}
                                </Typography>
                                <Chip 
                                  label={record.diagnosis || 'No diagnosis'} 
                                  size="small" 
                                  color="primary" 
                                  variant="outlined"
                                />
                              </Box>
                              <Typography variant="body2" color="text.secondary">
                                Condition: {record.current_condition || 'Not specified'}
                              </Typography>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Grid container spacing={2}>
                              <Grid item xs={12} sm={6}>
                                <Typography><strong>BP:</strong> {record.blood_pressure || 'N/A'}</Typography>
                                <Typography><strong>Heart Rate:</strong> {record.heart_rate || 'N/A'} bpm</Typography>
                                <Typography><strong>Blood Sugar:</strong> {record.blood_sugar || 'N/A'}</Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography><strong>Temperature:</strong> {record.temperature || 'N/A'}°C</Typography>
                                <Typography><strong>Weight:</strong> {record.weight || 'N/A'} kg</Typography>
                                <Typography><strong>Height:</strong> {record.height || 'N/A'} cm</Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography><strong>Symptoms:</strong> {record.symptoms || 'None recorded'}</Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography><strong>Treatment Plan:</strong> {record.treatment_plan || 'None specified'}</Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography><strong>Doctor Notes:</strong> {record.doctor_notes || 'No additional notes'}</Typography>
                              </Grid>
                            </Grid>
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </List>
                  )}
                </Box>
              )}

              {/* MEDICATIONS TAB */}
              {tab === 1 && (
                <Box>
                  <Typography variant="h6" gutterBottom>Medication History</Typography>
                  {prescriptions.length === 0 ? (
                    <Typography color="text.secondary" textAlign="center" py={4}>
                      No prescription history
                    </Typography>
                  ) : (
                    <List>
                      {prescriptions.map((prescription, index) => (
                        <Accordion key={prescription.id || index} sx={{ mb: 1 }}>
                          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Box sx={{ width: '100%' }}>
                              <Typography fontWeight="bold">
                                {new Date(prescription.created_at).toLocaleDateString()}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                By Dr. {prescription.doctor_name} • {prescription.medicines?.length || 0} medicines
                              </Typography>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            <TableContainer>
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>Medicine</TableCell>
                                    <TableCell>Dosage</TableCell>
                                    <TableCell>Frequency</TableCell>
                                    <TableCell>Duration</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {prescription.medicines?.map((medicine, medIndex) => (
                                    <TableRow key={medIndex}>
                                      <TableCell>{medicine.name}</TableCell>
                                      <TableCell>{medicine.dosage}</TableCell>
                                      <TableCell>{medicine.frequency}</TableCell>
                                      <TableCell>{medicine.duration}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                            {prescription.notes && (
                              <Typography variant="body2" sx={{ mt: 2, fontStyle: 'italic' }}>
                                <strong>Notes:</strong> {prescription.notes}
                              </Typography>
                            )}
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </List>
                  )}
                </Box>
              )}

              {/* SCAN REPORTS TAB */}
              {tab === 2 && (
                <Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Scan Reports</Typography>
                    <Button
                      startIcon={<CloudUploadIcon />}
                      variant="outlined"
                      size="small"
                      onClick={() => setUploadScanDialog(true)}
                    >
                      Upload Scan
                    </Button>
                  </Box>
                  {scanReports.length === 0 ? (
                    <Typography color="text.secondary" textAlign="center" py={4}>
                      No scan reports found
                    </Typography>
                  ) : (
                    <List>
                      {scanReports.map((scan, index) => (
                        <ListItem key={scan.id || index} divider>
                          <ListItemIcon>
                            <DescriptionIcon color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Typography fontWeight="bold">
                                  {scan.report_type}
                                </Typography>
                                <Chip 
                                  label={new Date(scan.report_date).toLocaleDateString()} 
                                  size="small" 
                                  variant="outlined"
                                />
                              </Box>
                            }
                            secondary={
                              <>
                                <Typography variant="body2">
                                  {scan.description}
                                </Typography>
                                {scan.findings && (
                                  <Typography variant="body2">
                                    <strong>Findings:</strong> {scan.findings}
                                  </Typography>
                                )}
                              </>
                            }
                          />
                          <Button
                            size="small"
                            onClick={() => handleDownloadScan(scan.id, scan.file_name)}
                            startIcon={<DownloadIcon />}
                          >
                            Download
                          </Button>
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Box>
              )}

              {/* APPOINTMENTS TAB */}
              {tab === 3 && (
                <Box>
                  <Typography variant="h6" gutterBottom>Appointment History</Typography>
                  {appointments.length === 0 ? (
                    <Typography color="text.secondary" textAlign="center" py={4}>
                      No appointment history
                    </Typography>
                  ) : (
                    <List>
                      {appointments.map((appointment, index) => (
                        <ListItem key={appointment.id || index} divider>
                          <ListItemText
                            primary={
                              <Box display="flex" justifyContent="space-between">
                                <Typography fontWeight="bold">
                                  {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                                </Typography>
                                <Chip 
                                  label={appointment.status} 
                                  size="small"
                                  color={
                                    appointment.status === 'accepted' ? 'success' :
                                    appointment.status === 'pending' ? 'warning' : 'error'
                                  }
                                />
                              </Box>
                            }
                            secondary={
                              <>
                                <Typography variant="body2">
                                  <strong>Doctor:</strong> {appointment.doctor_name}
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Reason:</strong> {appointment.reason}
                                </Typography>
                              </>
                            }
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ADD RECORD DIALOG */}
      <Dialog open={addRecordDialog} onClose={() => setAddRecordDialog(false)} maxWidth="md" fullWidth scroll="paper">
        <DialogTitle>Add New Medical Record</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Diagnosis *"
                value={newRecord.diagnosis}
                onChange={(e) => setNewRecord({...newRecord, diagnosis: e.target.value})}
                required
                error={!newRecord.diagnosis.trim()}
                helperText={!newRecord.diagnosis.trim() ? "Diagnosis is required" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Current Condition *"
                value={newRecord.current_condition}
                onChange={(e) => setNewRecord({...newRecord, current_condition: e.target.value})}
                required
                error={!newRecord.current_condition.trim()}
                helperText={!newRecord.current_condition.trim() ? "Current condition is required" : ""}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Symptoms *"
                value={newRecord.symptoms}
                onChange={(e) => setNewRecord({...newRecord, symptoms: e.target.value})}
                required
                error={!newRecord.symptoms.trim()}
                helperText={!newRecord.symptoms.trim() ? "Symptoms are required" : ""}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Treatment Plan *"
                value={newRecord.treatment_plan}
                onChange={(e) => setNewRecord({...newRecord, treatment_plan: e.target.value})}
                required
                error={!newRecord.treatment_plan.trim()}
                helperText={!newRecord.treatment_plan.trim() ? "Treatment plan is required" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Blood Pressure (e.g., 120/80)"
                value={newRecord.blood_pressure}
                onChange={(e) => setNewRecord({...newRecord, blood_pressure: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Heart Rate (bpm)"
                type="number"
                value={newRecord.heart_rate}
                onChange={(e) => setNewRecord({...newRecord, heart_rate: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Temperature (°C)"
                type="number"
                value={newRecord.temperature}
                onChange={(e) => setNewRecord({...newRecord, temperature: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Blood Sugar (mg/dL)"
                type="number"
                value={newRecord.blood_sugar}
                onChange={(e) => setNewRecord({...newRecord, blood_sugar: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Weight (kg)"
                type="number"
                value={newRecord.weight}
                onChange={(e) => setNewRecord({...newRecord, weight: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Height (cm)"
                type="number"
                value={newRecord.height}
                onChange={(e) => setNewRecord({...newRecord, height: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Oxygen Saturation (%)"
                type="number"
                value={newRecord.oxygen_saturation}
                onChange={(e) => setNewRecord({...newRecord, oxygen_saturation: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Medications"
                value={newRecord.medications}
                onChange={(e) => setNewRecord({...newRecord, medications: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Allergies"
                value={newRecord.allergies}
                onChange={(e) => setNewRecord({...newRecord, allergies: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Doctor Notes"
                value={newRecord.doctor_notes}
                onChange={(e) => setNewRecord({...newRecord, doctor_notes: e.target.value})}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddRecordDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleAddRecord} 
            variant="contained"
            disabled={!newRecord.diagnosis.trim() || !newRecord.symptoms.trim() || 
                     !newRecord.current_condition.trim() || !newRecord.treatment_plan.trim()}
          >
            Save Record
          </Button>
        </DialogActions>
      </Dialog>

      {/* UPLOAD SCAN DIALOG */}
      <Dialog open={uploadScanDialog} onClose={() => setUploadScanDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Upload Scan Report</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Report Type *</InputLabel>
                <Select
                  value={scanReport.report_type}
                  label="Report Type *"
                  onChange={(e) => setScanReport({...scanReport, report_type: e.target.value})}
                >
                  <MenuItem value="X-Ray">X-Ray</MenuItem>
                  <MenuItem value="MRI">MRI</MenuItem>
                  <MenuItem value="CT Scan">CT Scan</MenuItem>
                  <MenuItem value="Ultrasound">Ultrasound</MenuItem>
                  <MenuItem value="Blood Test">Blood Test</MenuItem>
                  <MenuItem value="Urine Test">Urine Test</MenuItem>
                  <MenuItem value="ECG">ECG</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Report Date"
                type="date"
                value={scanReport.report_date}
                onChange={(e) => setScanReport({...scanReport, report_date: e.target.value})}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={scanReport.description}
                onChange={(e) => setScanReport({...scanReport, description: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Findings"
                value={scanReport.findings}
                onChange={(e) => setScanReport({...scanReport, findings: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUploadIcon />}
                fullWidth
                sx={{ py: 2 }}
              >
                {scanReport.fileName || "Upload Scan File"}
                <input
                  type="file"
                  hidden
                  onChange={handleFileChange}
                  accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
                />
              </Button>
              {scanReport.fileName && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Selected file: {scanReport.fileName}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Supported formats: JPG, PNG, GIF, PDF, DOC, DOCX (Max 10MB)
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadScanDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleUploadScanReport} 
            variant="contained"
            disabled={!scanReport.report_type.trim()}
          >
            Upload Report
          </Button>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar
        open={!!msg}
        autoHideDuration={6000}
        onClose={() => setMsg("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setMsg("")} severity={severity} sx={{ width: "100%" }}>
          {msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}