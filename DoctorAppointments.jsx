// src/pages/DoctorAppointments.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress, TextField, TablePagination, Button, Snackbar, Alert, Divider, Stack, Skeleton, Chip, Grid
} from "@mui/material";
import { CheckCircle, Cancel, ArrowBack } from "@mui/icons-material";

const BASE_URL = "http://127.0.0.1:5000";

export default function DoctorAppointments() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagePending, setPagePending] = useState(0);
  const [pagePast, setPagePast] = useState(0);
  const rowsPerPage = 7;
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const doctorId = JSON.parse(localStorage.getItem("user"))?.id;

  // -------------------- FETCH APPOINTMENTS --------------------
  const fetchAppointments = () => {
    if (!doctorId) return;
    setLoading(true);
    fetch(`${BASE_URL}/appointments?doctor_id=${doctorId}`)
      .then(res => res.json())
      .then(data => setAppointments(data || []))
      .catch(err => {
        console.error("Failed to load appointments:", err);
        setSnackbar({ open: true, message: "Failed to load appointments", severity: "error" });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, [doctorId]);

  const todayStr = new Date().toISOString().split("T")[0];

  const pendingAppointments = useMemo(() => appointments.filter(a => a.status === "pending" && a.date >= todayStr), [appointments]);
  const pastAppointments = useMemo(() => appointments.filter(a => a.status !== "pending" || a.date < todayStr), [appointments]);

  const filterAppointments = (list) => {
    if (!searchTerm) return list;
    const term = searchTerm.toLowerCase();
    return list.filter(
      a => (a.patient_name?.toLowerCase().includes(term) || a.status?.toLowerCase().includes(term))
    );
  };

  // -------------------- UPDATE STATUS --------------------
  const updateStatus = (appointmentId, status) => {
    setUpdatingId(appointmentId);
    fetch(`${BASE_URL}/appointments/${appointmentId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    })
      .then(res => res.json())
      .then(() => {
        setSnackbar({ open: true, message: `Appointment ${status}`, severity: "success" });
        fetchAppointments();
      })
      .catch(err => {
        console.error(err);
        setSnackbar({ open: true, message: "Failed to update status", severity: "error" });
      })
      .finally(() => setUpdatingId(null));
  };

  // -------------------- STATISTICS CARDS --------------------
  const totalAppointments = appointments.length;
  const todayAppointments = appointments.filter(a => a.date === todayStr).length;
  const completedAppointments = appointments.filter(a => a.status === "accepted").length;

  return (
    <Box sx={{ p: 3 }}>
      {/* Back Button */}
      <Button variant="outlined" startIcon={<ArrowBack />} sx={{ mb: 3 }} onClick={() => navigate(-1)}>
        Back
      </Button>

      {/* Page Title */}
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>My Appointments</Typography>

      {/* Statistics Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, borderRadius: 2, boxShadow: 3 }}>
            <Typography variant="subtitle1" color="textSecondary">Today's Appointments</Typography>
            <Typography variant="h5" fontWeight="bold">{todayAppointments}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, borderRadius: 2, boxShadow: 3 }}>
            <Typography variant="subtitle1" color="textSecondary">Pending Appointments</Typography>
            <Typography variant="h5" fontWeight="bold">{pendingAppointments.length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, borderRadius: 2, boxShadow: 3 }}>
            <Typography variant="subtitle1" color="textSecondary">Completed Appointments</Typography>
            <Typography variant="h5" fontWeight="bold">{completedAppointments}</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Search */}
      <TextField
        placeholder="Search by patient name or status"
        fullWidth
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
        size="small"
      />

      {loading ? (
        <Stack spacing={1} mt={3}>
          {[...Array(rowsPerPage)].map((_, i) => <Skeleton key={i} variant="rectangular" height={50} />)}
        </Stack>
      ) : (
        <>
          {/* Pending Appointments */}
          <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>Pending Appointments</Typography>
          <Paper sx={{ mb: 5, p: 1, borderRadius: 2, boxShadow: 2 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.100' }}>
                    <TableCell>Patient</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Time</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filterAppointments(pendingAppointments)
                    .slice(pagePending * rowsPerPage, pagePending * rowsPerPage + rowsPerPage)
                    .map(a => (
                      <TableRow key={a.id} hover>
                        <TableCell>{a.patient_name}</TableCell>
                        <TableCell>{a.date}</TableCell>
                        <TableCell>{a.time}</TableCell>
                        <TableCell>
                          <Chip
                            label={a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                            color={a.status === "pending" ? "warning" : a.status === "accepted" ? "success" : "error"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Stack direction="row" spacing={1} justifyContent="center">
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              startIcon={<CheckCircle />}
                              onClick={() => updateStatus(a.id, "accepted")}
                              disabled={updatingId === a.id}
                            >
                              Accept
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<Cancel />}
                              onClick={() => updateStatus(a.id, "rejected")}
                              disabled={updatingId === a.id}
                            >
                              Reject
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={filterAppointments(pendingAppointments).length}
              page={pagePending}
              onPageChange={(e, newPage) => setPagePending(newPage)}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={[]}
            />
          </Paper>

          <Divider sx={{ mb: 3 }} />

          {/* Past Appointments */}
          <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>Past Appointments</Typography>
          <Paper sx={{ p: 1, borderRadius: 2, boxShadow: 2 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.100' }}>
                    <TableCell>Patient</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Time</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filterAppointments(pastAppointments)
                    .slice(pagePast * rowsPerPage, pagePast * rowsPerPage + rowsPerPage)
                    .map(a => (
                      <TableRow key={a.id} hover>
                        <TableCell>{a.patient_name}</TableCell>
                        <TableCell>{a.date}</TableCell>
                        <TableCell>{a.time}</TableCell>
                        <TableCell>
                          <Chip
                            label={a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                            color={a.status === "accepted" ? "success" : "error"}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={filterAppointments(pastAppointments).length}
              page={pagePast}
              onPageChange={(e, newPage) => setPagePast(newPage)}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={[]}
            />
          </Paper>
        </>
      )}

      {/* Snackbar Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
