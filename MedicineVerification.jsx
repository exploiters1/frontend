import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Stepper,
  Step,
  StepLabel,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Checkbox,
  Avatar,
  Paper,
  LinearProgress,
  IconButton,
  Tooltip,
  Divider,
  Alert,
  Badge
} from '@mui/material';
import {
  Verified as VerifiedIcon,
  Warning as WarningIcon,
  LocalPharmacy as PharmacyIcon,
  MedicalServices as MedicineIcon,
  QrCodeScanner as QrCodeIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Info as InfoIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const BASE_URL = "http://127.0.0.1:5000";

export default function MedicineVerification() {
  const { id: patientId } = useParams();
  const [prescriptions, setPrescriptions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifyingMedicine, setVerifyingMedicine] = useState(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [qrScannerOpen, setQrScannerOpen] = useState(false);

  useEffect(() => {
    fetchVerificationData();
  }, [patientId]);

  const fetchVerificationData = async () => {
    try {
      setLoading(true);
      const [prescriptionsRes, statsRes] = await Promise.all([
        axios.get(`${BASE_URL}/prescription-verification/patient/${patientId}`),
        axios.get(`${BASE_URL}/prescription-verification/stats/${patientId}`)
      ]);

      if (!prescriptionsRes.data.error) {
        setPrescriptions(prescriptionsRes.data.prescriptions || []);
      }
      if (!statsRes.data.error) {
        setStats(statsRes.data);
      }
    } catch (error) {
      console.error('Error fetching verification data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyMedicine = async (prescriptionId, medicineName, verified = true) => {
    try {
      const response = await axios.post(`${BASE_URL}/verify-medicine`, {
        prescription_id: prescriptionId,
        medicine_name: medicineName,
        patient_id: patientId,
        verified: verified,
        patient_notes: verificationNotes,
        verification_method: 'manual'
      });

      if (!response.data.error) {
        // Refresh data
        fetchVerificationData();
        setVerifyingMedicine(null);
        setVerificationNotes('');
      }
    } catch (error) {
      console.error('Error verifying medicine:', error);
    }
  };

  const handleCompletePrescriptionVerification = async (prescriptionId) => {
    try {
      const response = await axios.post(`${BASE_URL}/verify-prescription-complete`, {
        prescription_id: prescriptionId,
        patient_id: patientId,
        verification_notes: verificationNotes
      });

      if (!response.data.error) {
        fetchVerificationData();
      }
    } catch (error) {
      console.error('Error completing verification:', error);
    }
  };

  const VerificationStepper = ({ prescription }) => {
    const steps = [
      'Prescribed',
      'Dispensed',
      'Medicine Verification',
      'Complete'
    ];

    const getActiveStep = () => {
      if (prescription.verification_status === 'verified') return 3;
      if (prescription.verification_status === 'in_progress') return 2;
      if (prescription.dispense_status === 'Dispensed') return 1;
      return 0;
    };

    return (
      <Box sx={{ mb: 3 }}>
        <Stepper activeStep={getActiveStep()} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>
    );
  };

  const MedicineVerificationCard = ({ medicine, prescriptionId }) => {
    const isVerified = medicine.verified;

    return (
      <Card 
        variant="outlined" 
        sx={{ 
          mb: 2,
          borderColor: isVerified ? 'success.main' : 'grey.300',
          bgcolor: isVerified ? 'success.50' : 'background.paper'
        }}
      >
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
            <Box flex={1}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <MedicineIcon color={isVerified ? "success" : "action"} />
                <Typography variant="h6" fontWeight="medium">
                  {medicine.name}
                </Typography>
                <Chip
                  icon={isVerified ? <CheckCircleIcon /> : <WarningIcon />}
                  label={isVerified ? "Verified" : "Pending Verification"}
                  color={isVerified ? "success" : "warning"}
                  size="small"
                />
              </Box>

              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Dosage: <strong>{medicine.dosage}</strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Frequency: <strong>{medicine.frequency}</strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Duration: <strong>{medicine.duration}</strong>
                  </Typography>
                </Grid>
                {medicine.verification_method && (
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Verified via: <strong>{medicine.verification_method}</strong>
                    </Typography>
                  </Grid>
                )}
              </Grid>

              {medicine.patient_notes && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Your Notes:</strong> {medicine.patient_notes}
                  </Typography>
                </Alert>
              )}
            </Box>

            <Box display="flex" flexDirection="column" gap={1} ml={2}>
              {!isVerified ? (
                <>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => setVerifyingMedicine({ prescriptionId, medicineName: medicine.name, action: 'verify' })}
                    size="small"
                  >
                    Verify
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<CancelIcon />}
                    onClick={() => setVerifyingMedicine({ prescriptionId, medicineName: medicine.name, action: 'reject' })}
                    size="small"
                  >
                    Issue
                  </Button>
                  <Tooltip title="Scan QR Code to Verify">
                    <IconButton 
                      color="primary"
                      onClick={() => setQrScannerOpen(true)}
                    >
                      <QrCodeIcon />
                    </IconButton>
                  </Tooltip>
                </>
              ) : (
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={() => setVerifyingMedicine({ prescriptionId, medicineName: medicine.name, action: 'review' })}
                  size="small"
                >
                  Review
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading verification data...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header Stats */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={3}>
            <Card sx={{ p: 3, textAlign: 'center', bgcolor: 'primary.50' }}>
              <Typography variant="h4" fontWeight="bold" color="primary.main">
                {stats.stats?.verified_medicines || 0}/{stats.stats?.total_medicines || 0}
              </Typography>
              <Typography variant="body1">Medicines Verified</Typography>
              <LinearProgress 
                variant="determinate" 
                value={stats.verification_rate} 
                sx={{ mt: 2, height: 8, borderRadius: 4 }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {stats.verification_rate}% Complete
              </Typography>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card sx={{ p: 3, textAlign: 'center', bgcolor: 'success.50' }}>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {stats.stats?.verified_prescriptions || 0}
              </Typography>
              <Typography variant="body1">Verified Prescriptions</Typography>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card sx={{ p: 3, textAlign: 'center', bgcolor: 'warning.50' }}>
              <Typography variant="h4" fontWeight="bold" color="warning.main">
                {stats.stats?.in_progress_prescriptions || 0}
              </Typography>
              <Typography variant="body1">In Progress</Typography>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card sx={{ p: 3, textAlign: 'center', bgcolor: 'info.50' }}>
              <Typography variant="h4" fontWeight="bold" color="info.main">
                {stats.stats?.pending_prescriptions || 0}
              </Typography>
              <Typography variant="body1">Pending Verification</Typography>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Prescriptions List */}
      {prescriptions.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <VerifiedIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Prescriptions Pending Verification
          </Typography>
          <Typography variant="body2" color="text.secondary">
            All your medicines have been verified or no prescriptions are awaiting verification.
          </Typography>
        </Card>
      ) : (
        prescriptions.map((prescription) => (
          <Card key={prescription.id} sx={{ mb: 4 }}>
            <CardContent>
              {/* Prescription Header */}
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
                <Box>
                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Prescription from Dr. {prescription.doctor_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Dispensed on {new Date(prescription.dispensed_at).toLocaleDateString()} • 
                    Pharmacy: {prescription.pharmacy_name}
                  </Typography>
                </Box>
                <Chip
                  label={prescription.verification_status === 'verified' ? 'Fully Verified' : 
                         prescription.verification_status === 'in_progress' ? 'Verification In Progress' : 'Pending Verification'}
                  color={prescription.verification_status === 'verified' ? 'success' : 
                         prescription.verification_status === 'in_progress' ? 'warning' : 'default'}
                  variant="outlined"
                />
              </Box>

              {/* Verification Progress */}
              <VerificationStepper prescription={prescription} />

              {/* Medicines List */}
              <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 2 }}>
                Medicines to Verify ({prescription.verification_count}/{prescription.total_medicines})
              </Typography>

              {prescription.medicines.map((medicine, index) => (
                <MedicineVerificationCard
                  key={index}
                  medicine={medicine}
                  prescriptionId={prescription.id}
                />
              ))}

              {/* Complete Verification Button */}
              {prescription.verification_status === 'in_progress' && prescription.all_verified && (
                <Box sx={{ mt: 3, textAlign: 'center' }}>
                  <Button
                    variant="contained"
                    color="success"
                    size="large"
                    startIcon={<VerifiedIcon />}
                    onClick={() => handleCompletePrescriptionVerification(prescription.id)}
                  >
                    Complete Prescription Verification
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        ))
      )}

      {/* Verification Dialog */}
      <Dialog 
        open={!!verifyingMedicine} 
        onClose={() => setVerifyingMedicine(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {verifyingMedicine?.action === 'verify' && 'Verify Medicine'}
          {verifyingMedicine?.action === 'reject' && 'Report Issue with Medicine'}
          {verifyingMedicine?.action === 'review' && 'Review Medicine Verification'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Medicine: <strong>{verifyingMedicine?.medicineName}</strong>
          </Typography>
          
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Additional Notes (Optional)"
            value={verificationNotes}
            onChange={(e) => setVerificationNotes(e.target.value)}
            sx={{ mt: 2 }}
            placeholder="Enter any notes about this medicine verification..."
          />

          {verifyingMedicine?.action === 'reject' && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Please describe any issues with the medicine (wrong medication, dosage, packaging, etc.)
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVerifyingMedicine(null)}>Cancel</Button>
          {verifyingMedicine?.action === 'verify' && (
            <Button 
              variant="contained" 
              color="success"
              onClick={() => handleVerifyMedicine(
                verifyingMedicine.prescriptionId, 
                verifyingMedicine.medicineName, 
                true
              )}
            >
              Confirm Verification
            </Button>
          )}
          {verifyingMedicine?.action === 'reject' && (
            <Button 
              variant="contained" 
              color="error"
              onClick={() => handleVerifyMedicine(
                verifyingMedicine.prescriptionId, 
                verifyingMedicine.medicineName, 
                false
              )}
            >
              Report Issue
            </Button>
          )}
          {verifyingMedicine?.action === 'review' && (
            <Button 
              variant="contained" 
              onClick={() => setVerifyingMedicine(null)}
            >
              Close
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* QR Scanner Dialog */}
      <Dialog 
        open={qrScannerOpen} 
        onClose={() => setQrScannerOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Scan Medicine QR Code</DialogTitle>
        <DialogContent>
          <Box textAlign="center" py={4}>
            <QrCodeIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              QR Code Scanner
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Point your camera at the QR code on the medicine packaging to verify automatically.
            </Typography>
            <Button variant="outlined" disabled>
              Camera Access Required
            </Button>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              For demo purposes, manual verification is available.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQrScannerOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}