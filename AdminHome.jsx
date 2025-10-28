// src/pages/AdminHome.jsx
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, AppBar, Toolbar, Typography, IconButton, Button,
  Drawer, List, ListItem, ListItemIcon, ListItemText,
  Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, CircularProgress, Switch, Tooltip,
  CssBaseline, Card, CardContent, Snackbar, Alert, TextField,
  TablePagination, Dialog, DialogTitle, DialogContent, DialogActions,
  Grid, Chip, Avatar, LinearProgress, Menu, MenuItem,
  Badge, Tabs, Tab, FormControl, InputLabel, Select,
  InputAdornment, CardHeader, Icon, useMediaQuery
} from "@mui/material";
import {
  Menu as MenuIcon, Logout as LogoutIcon, Dashboard as DashboardIcon,
  Person as PersonIcon, Group as GroupIcon, Event as EventIcon,
  Delete as DeleteIcon, Edit as EditIcon, Add as AddIcon,
  Notifications as NotificationsIcon, Search as SearchIcon,
  BarChart as BarChartIcon, Settings as SettingsIcon,
  Refresh as RefreshIcon, Download as DownloadIcon,
  FilterList as FilterIcon, CalendarToday as CalendarIcon,
  LocalHospital as HospitalIcon, Warning as WarningIcon,
  CheckCircle as CheckCircleIcon, Cancel as CancelIcon,
  MoreVert as MoreIcon, Email as EmailIcon, Phone as PhoneIcon,
  LocationOn as LocationIcon, AccessTime as TimeIcon
} from "@mui/icons-material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const drawerWidth = 280;
const BASE_URL = "http://127.0.0.1:5000";

// Color scheme for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const logout = () => {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminPreferences");
};

export default function AdminHome() {
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:768px)');

  // ---------------- STATES ----------------
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("adminDarkMode") === "true" || 
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [notifications, setNotifications] = useState([]);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    todayAppointments: 0
  });

  // Advanced filtering states
  const [filters, setFilters] = useState({
    doctorSpecialization: "",
    patientAgeRange: "",
    appointmentStatus: "",
    dateRange: ""
  });
  const [exportAnchor, setExportAnchor] = useState(null);

  // Modals
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: "", id: null, name: "" });
  const [editDialog, setEditDialog] = useState({ open: false, type: "", data: {} });
  const [addDialog, setAddDialog] = useState({ open: false, type: "", data: {} });
  const [detailDialog, setDetailDialog] = useState({ open: false, type: "", data: {} });

  // ---------------- THEME ----------------
  const theme = useMemo(() => createTheme({
    palette: {
      mode: darkMode ? "dark" : "light",
      primary: {
        main: darkMode ? '#90caf9' : '#1976d2',
      },
      background: {
        default: darkMode ? '#121212' : '#f5f5f5',
        paper: darkMode ? '#1e1e1e' : '#ffffff',
      }
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    },
    shape: {
      borderRadius: 12,
    }
  }), [darkMode]);

  // ---------------- EFFECTS ----------------
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Auto-refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem("adminDarkMode", darkMode.toString());
  }, [darkMode]);

  useEffect(() => {
    calculateStats();
    generateNotifications();
  }, [doctors, patients, appointments]);

  // ---------------- DATA FETCHING ----------------
  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [docRes, patRes, appRes] = await Promise.all([
        fetch(`${BASE_URL}/doctors`),
        fetch(`${BASE_URL}/patients`),
        fetch(`${BASE_URL}/appointments`)
      ]);

      const doctorsData = await docRes.json();
      const patientsData = await patRes.json();
      const appointmentsData = await appRes.json();

      setDoctors(doctorsData || []);
      setPatients(patientsData || []);
      setAppointments(appointmentsData || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setSnackbar({ open: true, message: "Failed to load data", severity: "error" });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ---------------- STATISTICS & ANALYTICS ----------------
  const calculateStats = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayApps = appointments.filter(app => app.date === today);
    const pendingApps = appointments.filter(app => app.status === 'pending');

    setStats({
      totalDoctors: doctors.length,
      totalPatients: patients.length,
      totalAppointments: appointments.length,
      pendingAppointments: pendingApps.length,
      todayAppointments: todayApps.length
    });
  }, [doctors, patients, appointments]);

  const generateNotifications = useCallback(() => {
    const newNotifications = [];
    const today = new Date().toISOString().split('T')[0];
    
    // Today's appointments
    const todaysApps = appointments.filter(app => app.date === today);
    if (todaysApps.length > 0) {
      newNotifications.push({
        id: 1,
        type: 'info',
        message: `${todaysApps.length} appointments scheduled for today`,
        time: new Date(),
        icon: <CalendarIcon />
      });
    }

    // Pending appointments
    const pendingApps = appointments.filter(app => app.status === 'pending');
    if (pendingApps.length > 0) {
      newNotifications.push({
        id: 2,
        type: 'warning',
        message: `${pendingApps.length} pending appointments need review`,
        time: new Date(),
        icon: <WarningIcon />
      });
    }

    // Low doctor count
    if (doctors.length < 3) {
      newNotifications.push({
        id: 3,
        type: 'error',
        message: 'Low number of doctors registered',
        time: new Date(),
        icon: <HospitalIcon />
      });
    }

    setNotifications(newNotifications);
  }, [appointments, doctors]);

  // ---------------- CHART DATA ----------------
  const appointmentTrends = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      appointments: appointments.filter(app => app.date === date).length
    }));
  }, [appointments]);

  const doctorSpecializationData = useMemo(() => {
    const specCount = doctors.reduce((acc, doctor) => {
      acc[doctor.specialization] = (acc[doctor.specialization] || 0) + 1;
      return acc;
    }, {});
    
    return Object.entries(specCount).map(([name, value]) => ({ name, value }));
  }, [doctors]);

  const appointmentStatusData = useMemo(() => {
    const statusCount = appointments.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {});
    
    return Object.entries(statusCount).map(([name, value]) => ({ name, value }));
  }, [appointments]);

  // ---------------- HANDLERS ----------------
  const handleLogout = () => {
    logout();
    setSnackbar({ open: true, message: "Logged out successfully!", severity: "success" });
    setTimeout(() => navigate("/admin/login"), 1000);
  };

  const handleUpdateAppointmentStatus = async (appointmentId, status) => {
    try {
      const res = await fetch(`${BASE_URL}/appointments/${appointmentId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status");
      setSnackbar({ open: true, message: data.message, severity: "success" });
      fetchData();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: err.message, severity: "error" });
    }
  };

  const handleDelete = async () => {
    try {
      const { type, id } = deleteDialog;
      const url = type === "doctor" ? `${BASE_URL}/doctors/${id}` : `${BASE_URL}/patients/${id}`;
      const res = await fetch(url, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setSnackbar({ open: true, message: data.message, severity: "success" });
      fetchData();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: err.message, severity: "error" });
    } finally {
      setDeleteDialog({ open: false, type: "", id: null, name: "" });
    }
  };

  const handleEdit = async () => {
    try {
      const { type, data } = editDialog;
      const url = type === "doctor" ? `${BASE_URL}/doctors/${data.id}` : `${BASE_URL}/patients/${data.id}`;
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Update failed");
      setSnackbar({ open: true, message: result.message, severity: "success" });
      fetchData();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: err.message, severity: "error" });
    } finally {
      setEditDialog({ open: false, type: "", data: {} });
    }
  };

  const handleAdd = async () => {
    try {
      const { type, data } = addDialog;
      const url = type === "doctor" ? `${BASE_URL}/doctors` : `${BASE_URL}/patients`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Add failed");
      setSnackbar({ open: true, message: result.message, severity: "success" });
      fetchData();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: err.message, severity: "error" });
    } finally {
      setAddDialog({ open: false, type: "", data: {} });
    }
  };

  const handleExport = async (format) => {
    try {
      let data, filename, mimeType;
      
      switch (page) {
        case 1: // Doctors
          data = filteredDoctors;
          filename = `doctors_export.${format}`;
          break;
        case 2: // Patients
          data = filteredPatients;
          filename = `patients_export.${format}`;
          break;
        case 3: // Appointments
          data = filteredAppointments;
          filename = `appointments_export.${format}`;
          break;
        default:
          return;
      }

      if (format === 'json') {
        mimeType = 'application/json';
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
      } else if (format === 'csv') {
        // Basic CSV conversion
        const headers = Object.keys(data[0] || {}).join(',');
        const rows = data.map(row => Object.values(row).join(','));
        const csv = [headers, ...rows].join('\n');
        mimeType = 'text/csv';
        const blob = new Blob([csv], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
      }

      setSnackbar({ open: true, message: `Data exported as ${format.toUpperCase()}`, severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: "Export failed", severity: "error" });
    }
    setExportAnchor(null);
  };

  // ---------------- FILTERED DATA ----------------
  const filteredDoctors = doctors.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) &&
    (filters.doctorSpecialization ? d.specialization === filters.doctorSpecialization : true)
  );

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (filters.patientAgeRange ? {
      'young': p.age < 30,
      'adult': p.age >= 30 && p.age < 60,
      'senior': p.age >= 60
    }[filters.patientAgeRange] : true)
  );

  const filteredAppointments = appointments.filter(a =>
    (a.doctor_name.toLowerCase().includes(search.toLowerCase()) ||
     a.patient_name.toLowerCase().includes(search.toLowerCase())) &&
    (filters.appointmentStatus ? a.status === filters.appointmentStatus : true)
  );

  // ---------------- DRAWER ----------------
  const drawer = (
    <Box sx={{ width: drawerWidth, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <HospitalIcon color="primary" fontSize="large" />
          <Typography variant="h6" fontWeight="bold" color="primary">
            EncryptedMed
          </Typography>
        </Box>
      </Toolbar>
      
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
          Welcome back, Admin
        </Typography>
        <Chip 
          icon={<CheckCircleIcon />} 
          label="Online" 
          color="success" 
          size="small" 
          variant="outlined"
        />
      </Box>

      <List sx={{ flex: 1, pt: 1 }}>
        {[
          { text: "Dashboard", icon: <DashboardIcon color="primary" />, page: 0, badge: notifications.length },
          { text: "Doctors", icon: <GroupIcon color="primary" />, page: 1, badge: 0 },
          { text: "Patients", icon: <PersonIcon color="primary" />, page: 2, badge: 0 },
          { text: "Appointments", icon: <EventIcon color="primary" />, page: 3, badge: stats.pendingAppointments },
          { text: "Analytics", icon: <BarChartIcon color="primary" />, page: 4, badge: 0 },
        ].map((item) => (
          <ListItem 
            button 
            key={item.text} 
            onClick={() => setPage(item.page)}
            selected={page === item.page}
            sx={{
              borderRadius: 2,
              mx: 1,
              mb: 0.5,
              '&.Mui-selected': {
                backgroundColor: 'primary.main',
                color: 'white',
                '& .MuiListItemIcon-root': { color: 'white' }
              }
            }}
          >
            <ListItemIcon>
              {item.badge > 0 ? (
                <Badge badgeContent={item.badge} color="error">
                  {item.icon}
                </Badge>
              ) : item.icon}
            </ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>

      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <ListItem button onClick={handleLogout}>
          <ListItemIcon><LogoutIcon color="error" /></ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </Box>
    </Box>
  );

  // ---------------- DASHBOARD ----------------
  const dashboard = (
    <Box>
      {/* Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard 
            title="Total Doctors" 
            value={stats.totalDoctors} 
            icon={<GroupIcon />} 
            color="#1976d2"
            trend="+2 this week"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard 
            title="Total Patients" 
            value={stats.totalPatients} 
            icon={<PersonIcon />} 
            color="#2e7d32"
            trend="+12 today"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard 
            title="Total Appointments" 
            value={stats.totalAppointments} 
            icon={<EventIcon />} 
            color="#ed6c02"
            trend="+5% this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard 
            title="Pending Appointments" 
            value={stats.pendingAppointments} 
            icon={<WarningIcon />} 
            color="#d32f2f"
            trend="Needs attention"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard 
            title="Today's Appointments" 
            value={stats.todayAppointments} 
            icon={<CalendarIcon />} 
            color="#9c27b0"
            trend="Scheduled"
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <ChartCard title="Appointment Trends (Last 7 Days)">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={appointmentTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <ChartTooltip />
                <Line type="monotone" dataKey="appointments" stroke="#1976d2" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <ChartCard title="Appointment Status">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={appointmentStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {appointmentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Doctor Specializations">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={doctorSpecializationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <ChartTooltip />
                <Bar dataKey="value" fill="#00C49F" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Recent Activity">
            <List>
              {appointments.slice(0, 5).map((appointment) => (
                <ListItem key={appointment.id} divider>
                  <ListItemIcon>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                      <EventIcon fontSize="small" />
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={`${appointment.patient_name} with Dr. ${appointment.doctor_name}`}
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <TimeIcon fontSize="small" />
                        <Typography variant="body2">{appointment.time} • {appointment.date}</Typography>
                        <Chip 
                          label={appointment.status} 
                          size="small" 
                          color={
                            appointment.status === 'accepted' ? 'success' :
                            appointment.status === 'rejected' ? 'error' : 'warning'
                          }
                        />
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  );

  // ---------------- ANALYTICS PAGE ----------------
  const analytics = (
    <Box>
      <Typography variant="h4" gutterBottom>Advanced Analytics</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <ChartCard title="Monthly Performance Overview">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={appointmentTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <ChartTooltip />
                <Bar dataKey="appointments" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
        <Grid item xs={12} lg={4}>
          <ChartCard title="System Health">
            <Box sx={{ p: 3 }}>
              <HealthMetric label="Database" value={95} />
              <HealthMetric label="API Response" value={98} />
              <HealthMetric label="Server Uptime" value={99.9} />
              <HealthMetric label="Security" value={100} />
            </Box>
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: "flex" }}>
        {/* APPBAR */}
        <AppBar 
          position="fixed" 
          sx={{ 
            zIndex: (t) => t.zIndex.drawer + 1,
            background: darkMode ? 
              'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)' :
              'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)'
          }}
        >
          <Toolbar>
            <IconButton 
              edge="start" 
              onClick={() => setMobileOpen(!mobileOpen)} 
              color="inherit" 
              sx={{ mr: 2, display: { md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 600 }}>
              Admin Dashboard
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Tooltip title="Refresh Data">
                <IconButton color="inherit" onClick={fetchData} disabled={refreshing}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>

              <Tooltip title="Notifications">
                <IconButton 
                  color="inherit" 
                  onClick={(e) => setNotificationAnchor(e.currentTarget)}
                >
                  <Badge badgeContent={notifications.length} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
              </Tooltip>

              <Tooltip title="Toggle dark mode">
                <Switch 
                  checked={darkMode} 
                  onChange={() => setDarkMode(!darkMode)} 
                  color="default"
                />
              </Tooltip>
            </Box>
          </Toolbar>
          {refreshing && <LinearProgress color="secondary" />}
        </AppBar>

        {/* NOTIFICATIONS MENU */}
        <Menu
          anchorEl={notificationAnchor}
          open={Boolean(notificationAnchor)}
          onClose={() => setNotificationAnchor(null)}
          PaperProps={{ sx: { width: 360, maxHeight: 400 } }}
        >
          <MenuItem disabled>
            <Typography variant="subtitle1" fontWeight="bold">Notifications</Typography>
          </MenuItem>
          {notifications.length === 0 ? (
            <MenuItem disabled>No new notifications</MenuItem>
          ) : (
            notifications.map(notification => (
              <MenuItem key={notification.id} onClick={() => setNotificationAnchor(null)}>
                <ListItemIcon>{notification.icon}</ListItemIcon>
                <ListItemText 
                  primary={notification.message}
                  secondary={notification.time.toLocaleTimeString()}
                />
              </MenuItem>
            ))
          )}
        </Menu>

        {/* DRAWER */}
        <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
          <Drawer 
            variant="temporary" 
            open={mobileOpen} 
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{ 
              display: { xs: "block", md: "none" }, 
              "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: 'border-box' } 
            }}
          >
            {drawer}
          </Drawer>
          <Drawer 
            variant="permanent" 
            sx={{ 
              display: { xs: "none", md: "block" }, 
              "& .MuiDrawer-paper": { 
                width: drawerWidth, 
                boxSizing: 'border-box',
                border: 'none',
                boxShadow: theme.shadows[3]
              } 
            }} 
            open
          >
            {drawer}
          </Drawer>
        </Box>

        {/* MAIN CONTENT */}
        <Box component="main" sx={{ flexGrow: 1, p: 3, width: { md: `calc(100% - ${drawerWidth}px)` } }}>
          <Toolbar />
          
          {/* PAGE CONTENT */}
          {page === 0 && dashboard}
          {page === 1 && (
            <DataTable
              title="Doctors Management"
              columns={["Doctor", "Contact", "Specialization", "Status", "Actions"]}
              rows={filteredDoctors.map(d => [
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {d.name.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" fontWeight="bold">{d.name}</Typography>
                    <Typography variant="body2" color="textSecondary">{d.email}</Typography>
                  </Box>
                </Box>,
                <Box>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <EmailIcon fontSize="small" /> {d.email}
                  </Typography>
                </Box>,
                <Chip label={d.specialization} color="primary" variant="outlined" size="small" />,
                <Chip label="Active" color="success" size="small" />,
                <AdvancedActionButtons
                  onEdit={() => setEditDialog({ open: true, type: "doctor", data: d })}
                  onDelete={() => setDeleteDialog({ open: true, type: "doctor", id: d.id, name: d.name })}
                  onView={() => setDetailDialog({ open: true, type: "doctor", data: d })}
                />
              ])}
              loading={loading}
              search={search}
              setSearch={setSearch}
              rowsPerPage={rowsPerPage}
              setRowsPerPage={setRowsPerPage}
              onAdd={() => setAddDialog({ open: true, type: "doctor", data: {} })}
              filters={
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel>Specialization</InputLabel>
                  <Select
                    value={filters.doctorSpecialization}
                    label="Specialization"
                    onChange={(e) => setFilters({...filters, doctorSpecialization: e.target.value})}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Cardiology">Cardiology</MenuItem>
                    <MenuItem value="Neurology">Neurology</MenuItem>
                    <MenuItem value="Pediatrics">Pediatrics</MenuItem>
                    <MenuItem value="Orthopedics">Orthopedics</MenuItem>
                  </Select>
                </FormControl>
              }
              onExport={(format) => handleExport(format)}
            />
          )}
          {page === 2 && (
            <DataTable
              title="Patients Management"
              columns={["Patient", "Contact", "Details", "Last Visit", "Actions"]}
              rows={filteredPatients.map(p => [
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'secondary.main' }}>
                    {p.name.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" fontWeight="bold">{p.name}</Typography>
                    <Typography variant="body2" color="textSecondary">ID: {p.id}</Typography>
                  </Box>
                </Box>,
                <Box>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                    <EmailIcon fontSize="small" /> {p.email}
                  </Typography>
                </Box>,
                <Box>
                  <Typography variant="body2">Age: {p.age} years</Typography>
                  <Typography variant="body2">Weight: {p.weight} kg</Typography>
                </Box>,
                <Typography variant="body2" color="textSecondary">
                  {p.last_visit || 'No visits yet'}
                </Typography>,
                <AdvancedActionButtons
                  onEdit={() => setEditDialog({ open: true, type: "patient", data: p })}
                  onDelete={() => setDeleteDialog({ open: true, type: "patient", id: p.id, name: p.name })}
                  onView={() => setDetailDialog({ open: true, type: "patient", data: p })}
                />
              ])}
              loading={loading}
              search={search}
              setSearch={setSearch}
              rowsPerPage={rowsPerPage}
              setRowsPerPage={setRowsPerPage}
              onAdd={() => setAddDialog({ open: true, type: "patient", data: {} })}
              filters={
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Age Range</InputLabel>
                  <Select
                    value={filters.patientAgeRange}
                    label="Age Range"
                    onChange={(e) => setFilters({...filters, patientAgeRange: e.target.value})}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="young">Under 30</MenuItem>
                    <MenuItem value="adult">30-59</MenuItem>
                    <MenuItem value="senior">60+</MenuItem>
                  </Select>
                </FormControl>
              }
              onExport={(format) => handleExport(format)}
            />
          )}
          {page === 3 && (
            <DataTable
              title="Appointments Management"
              columns={["Appointment", "Doctor", "Patient", "Schedule", "Status", "Actions"]}
              rows={filteredAppointments.map(a => [
                <Box>
                  <Typography variant="subtitle2" fontWeight="bold">Appointment #{a.id}</Typography>
                  <Typography variant="body2" color="textSecondary">{a.purpose}</Typography>
                </Box>,
                <Typography variant="body2" fontWeight="medium">{a.doctor_name}</Typography>,
                <Typography variant="body2">{a.patient_name}</Typography>,
                <Box>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CalendarIcon fontSize="small" /> {a.date}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TimeIcon fontSize="small" /> {a.time}
                  </Typography>
                </Box>,
                <Chip 
                  label={a.status} 
                  color={
                    a.status === 'accepted' ? 'success' :
                    a.status === 'rejected' ? 'error' : 'warning'
                  }
                  size="small"
                />,
                <Box sx={{ display: "flex", gap: 1, flexWrap: 'wrap' }}>
                  {a.status !== "accepted" && (
                    <Button 
                      variant="contained" 
                      color="success" 
                      size="small" 
                      startIcon={<CheckCircleIcon />}
                      onClick={() => handleUpdateAppointmentStatus(a.id, "accepted")}
                    >
                      Accept
                    </Button>
                  )}
                  {a.status !== "rejected" && (
                    <Button 
                      variant="outlined" 
                      color="error" 
                      size="small" 
                      startIcon={<CancelIcon />}
                      onClick={() => handleUpdateAppointmentStatus(a.id, "rejected")}
                    >
                      Reject
                    </Button>
                  )}
                </Box>
              ])}
              loading={loading}
              search={search}
              setSearch={setSearch}
              rowsPerPage={rowsPerPage}
              setRowsPerPage={setRowsPerPage}
              filters={
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filters.appointmentStatus}
                    label="Status"
                    onChange={(e) => setFilters({...filters, appointmentStatus: e.target.value})}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="accepted">Accepted</MenuItem>
                    <MenuItem value="rejected">Rejected</MenuItem>
                  </Select>
                </FormControl>
              }
              onExport={(format) => handleExport(format)}
            />
          )}
          {page === 4 && analytics}

          {/* SNACKBAR */}
          <Snackbar
            open={snackbar.open}
            autoHideDuration={4000}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          >
            <Alert 
              onClose={() => setSnackbar({ ...snackbar, open: false })} 
              severity={snackbar.severity}
              variant="filled"
            >
              {snackbar.message}
            </Alert>
          </Snackbar>

          {/* DELETE CONFIRMATION */}
          <Dialog 
            open={deleteDialog.open} 
            onClose={() => setDeleteDialog({ open: false, type: "", id: null, name: "" })}
            PaperProps={{ sx: { borderRadius: 3 } }}
          >
            <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <WarningIcon color="error" sx={{ mr: 1, verticalAlign: 'middle' }} />
              Confirm Delete
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              <Typography>
                Are you sure you want to delete <strong>{deleteDialog.name}</strong>? 
                This action cannot be undone.
              </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 3, gap: 1 }}>
              <Button 
                onClick={() => setDeleteDialog({ open: false, type: "", id: null, name: "" })}
                variant="outlined"
              >
                Cancel
              </Button>
              <Button 
                color="error" 
                onClick={handleDelete}
                variant="contained"
                startIcon={<DeleteIcon />}
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>

          {/* EDIT/ADD MODAL */}
          <EditAddModal
            open={editDialog.open || addDialog.open}
            type={editDialog.type || addDialog.type}
            data={editDialog.data || addDialog.data}
            onChange={d => editDialog.open ? 
              setEditDialog({ ...editDialog, data: d }) : 
              setAddDialog({ ...addDialog, data: d })
            }
            onClose={() => editDialog.open ? 
              setEditDialog({ open: false, type: "", data: {} }) : 
              setAddDialog({ open: false, type: "", data: {} })
            }
            onSave={editDialog.open ? handleEdit : handleAdd}
            isEdit={editDialog.open}
          />

          {/* DETAIL MODAL */}
          <DetailModal
            open={detailDialog.open}
            type={detailDialog.type}
            data={detailDialog.data}
            onClose={() => setDetailDialog({ open: false, type: "", data: {} })}
          />
        </Box>
      </Box>
    </ThemeProvider>
  );
}

// ---------------- ENHANCED HELPER COMPONENTS ----------------
const StatCard = ({ title, value, icon, color, trend }) => (
  <Card 
    sx={{ 
      p: 3, 
      height: '100%',
      background: `linear-gradient(135deg, ${color}20 0%, ${color}10 100%)`,
      border: `1px solid ${color}30`,
      position: 'relative',
      overflow: 'visible',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: 4,
        transition: 'all 0.3s ease-in-out'
      }
    }}
  >
    <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box>
          <Typography variant="h3" fontWeight="bold" color={color} sx={{ mb: 1 }}>
            {value}
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
            {title}
          </Typography>
          <Chip 
            label={trend} 
            size="small" 
            sx={{ 
              backgroundColor: `${color}20`, 
              color: color,
              fontWeight: 'medium'
            }} 
          />
        </Box>
        <Avatar sx={{ bgcolor: `${color}20`, color: color, width: 48, height: 48 }}>
          {icon}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

const ChartCard = ({ title, children, action }) => (
  <Card sx={{ p: 3, height: '100%' }}>
    <CardHeader
      title={title}
      action={action}
      titleTypographyProps={{ variant: 'h6', fontWeight: 'bold' }}
    />
    {children}
  </Card>
);

const HealthMetric = ({ label, value }) => (
  <Box sx={{ mb: 3 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
      <Typography variant="body2" fontWeight="medium">{label}</Typography>
      <Typography variant="body2" color="textSecondary">{value}%</Typography>
    </Box>
    <LinearProgress 
      variant="determinate" 
      value={value} 
      sx={{ 
        height: 8, 
        borderRadius: 4,
        backgroundColor: 'grey.200',
        '& .MuiLinearProgress-bar': {
          backgroundColor: value > 90 ? '#4caf50' : value > 70 ? '#ff9800' : '#f44336',
          borderRadius: 4
        }
      }} 
    />
  </Box>
);

const AdvancedActionButtons = ({ onEdit, onDelete, onView }) => {
  const [anchorEl, setAnchorEl] = useState(null);

  return (
    <>
      <IconButton
        size="small"
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <MoreIcon />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        PaperProps={{ sx: { width: 160 } }}
      >
        <MenuItem onClick={() => { onView(); setAnchorEl(null); }}>
          <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
          View Details
        </MenuItem>
        <MenuItem onClick={() => { onEdit(); setAnchorEl(null); }}>
          <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
          Edit
        </MenuItem>
        <MenuItem onClick={() => { onDelete(); setAnchorEl(null); }}>
          <ListItemIcon><DeleteIcon fontSize="small" /></ListItemIcon>
          Delete
        </MenuItem>
      </Menu>
    </>
  );
};

const DataTable = ({ 
  title, 
  columns, 
  rows, 
  loading, 
  search, 
  setSearch, 
  rowsPerPage, 
  setRowsPerPage, 
  onAdd, 
  filters,
  onExport 
}) => {
  const [page, setPage] = useState(0);
  const [exportAnchor, setExportAnchor] = useState(null);

  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => { 
    setRowsPerPage(+event.target.value); 
    setPage(0); 
  };

  return (
    <Paper sx={{ p: 3, mt: 2 }}>
      {/* Header with Search, Filters and Actions */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h5" fontWeight="bold">{title}</Typography>
        
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {/* Search */}
          <TextField 
            placeholder="Search..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 250 }}
          />
          
          {/* Filters */}
          {filters}
          
          {/* Export Button */}
          {onExport && (
            <>
              <Button
                startIcon={<DownloadIcon />}
                onClick={(e) => setExportAnchor(e.currentTarget)}
                variant="outlined"
                size="small"
              >
                Export
              </Button>
              <Menu
                anchorEl={exportAnchor}
                open={Boolean(exportAnchor)}
                onClose={() => setExportAnchor(null)}
              >
                <MenuItem onClick={() => onExport('csv')}>Export as CSV</MenuItem>
                <MenuItem onClick={() => onExport('json')}>Export as JSON</MenuItem>
              </Menu>
            </>
          )}
          
          {/* Add Button */}
          {onAdd && (
            <Button 
              startIcon={<AddIcon />} 
              onClick={onAdd} 
              variant="contained"
              size="small"
            >
              Add New
            </Button>
          )}
        </Box>
      </Box>

      {/* Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <TableContainer sx={{ borderRadius: 2, border: 1, borderColor: 'divider' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'action.hover' }}>
                  {columns.map((col, index) => (
                    <TableCell key={index} sx={{ fontWeight: 'bold', py: 2 }}>
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, idx) => (
                  <TableRow 
                    key={idx} 
                    hover
                    sx={{ 
                      '&:last-child td, &:last-child th': { border: 0 },
                      '&:hover': { backgroundColor: 'action.hover' }
                    }}
                  >
                    {row.map((cell, i) => (
                      <TableCell key={i} sx={{ py: 2 }}>
                        {cell}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          
          {/* Pagination */}
          <TablePagination
            component="div"
            count={rows.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            sx={{ borderTop: 1, borderColor: 'divider' }}
          />
        </>
      )}
    </Paper>
  );
};

const EditAddModal = ({ open, type, data, onChange, onClose, onSave, isEdit }) => {
  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      fullWidth 
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider' }}>
        {isEdit ? 'Edit' : 'Add New'} {type?.charAt(0).toUpperCase() + type?.slice(1)}
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField 
              label="Full Name" 
              value={data.name || ""} 
              onChange={(e) => onChange({ ...data, name: e.target.value })} 
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12}>
            <TextField 
              label="Email Address" 
              type="email" 
              value={data.email || ""} 
              onChange={(e) => onChange({ ...data, email: e.target.value })} 
              fullWidth
              required
            />
          </Grid>
          {type === "doctor" && (
            <Grid item xs={12}>
              <TextField 
                label="Specialization" 
                value={data.specialization || ""} 
                onChange={(e) => onChange({ ...data, specialization: e.target.value })} 
                fullWidth
                required
              />
            </Grid>
          )}
          {type === "patient" && (
            <>
              <Grid item xs={6}>
                <TextField 
                  label="Age" 
                  type="number" 
                  value={data.age || ""} 
                  onChange={(e) => onChange({ ...data, age: e.target.value })} 
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField 
                  label="Weight (kg)" 
                  type="number" 
                  value={data.weight || ""} 
                  onChange={(e) => onChange({ ...data, weight: e.target.value })} 
                  fullWidth
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  label="Medical History" 
                  multiline 
                  rows={3} 
                  value={data.medical_history || ""} 
                  onChange={(e) => onChange({ ...data, medical_history: e.target.value })} 
                  fullWidth
                />
              </Grid>
            </>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={onClose} variant="outlined">Cancel</Button>
        <Button onClick={onSave} variant="contained" size="large">
          {isEdit ? 'Update' : 'Create'} {type}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const DetailModal = ({ open, type, data, onClose }) => {
  if (!open) return null;

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      fullWidth 
      maxWidth="md"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider' }}>
        {type?.charAt(0).toUpperCase() + type?.slice(1)} Details
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center' }}>
              <Avatar sx={{ width: 120, height: 120, mx: 'auto', mb: 2, fontSize: '2rem' }}>
                {data.name?.split(' ').map(n => n[0]).join('')}
              </Avatar>
              <Typography variant="h6" fontWeight="bold">{data.name}</Typography>
              <Typography variant="body2" color="textSecondary">{data.email}</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>Information</Typography>
            <Grid container spacing={2}>
              {type === 'doctor' && (
                <>
                  <DetailItem icon={<GroupIcon />} label="Specialization" value={data.specialization} />
                  <DetailItem icon={<EmailIcon />} label="Email" value={data.email} />
                  <DetailItem icon={<CalendarIcon />} label="Joined" value={data.join_date} />
                </>
              )}
              {type === 'patient' && (
                <>
                  <DetailItem icon={<PersonIcon />} label="Age" value={`${data.age} years`} />
                  <DetailItem icon={<HospitalIcon />} label="Weight" value={`${data.weight} kg`} />
                  <DetailItem icon={<EmailIcon />} label="Email" value={data.email} />
                  <DetailItem icon={<CalendarIcon />} label="Last Visit" value={data.last_visit || 'No visits'} />
                </>
              )}
            </Grid>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="contained">Close</Button>
      </DialogActions>
    </Dialog>
  );
};

const DetailItem = ({ icon, label, value }) => (
  <Grid item xs={12} sm={6}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      {icon}
      <Typography variant="body2" fontWeight="medium" color="textSecondary">
        {label}:
      </Typography>
    </Box>
    <Typography variant="body1">{value || 'N/A'}</Typography>
  </Grid>
);