// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

// Public Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

//pharmacist

import PharmacistLogin from "./pages/PharmacistLogin";
import PharmacistRegister from "./pages/PharmacistRegister";
import PharmacistDashboard from "./pages/PharmacistDashboard";



// Admin Pages
import AdminRegister from "./pages/AdminRegister";
import AdminLogin from "./pages/AdminLogin";
import AdminHome from "./pages/AdminHome";

//pharmacist


// Auth Pages
import DoctorRegistration from "./pages/DoctorRegistration";
import PatientRegistration from "./pages/PatientRegistration";
import DoctorLogin from "./pages/DoctorLogin";
import PatientLogin from "./pages/PatientLogin";

// Doctor Pages
import DoctorHome from "./pages/DoctorHome";
import Prescriptions from "./pages/Prescriptions";
import DoctorProfile from "./pages/DoctorProfile"; 
import PatientRecords from "./pages/PatientRecords";
import DoctorAppointments from "./pages/DoctorAppointments";
import DoctorPrescription from "./pages/DoctorPrescription";
// Patient Pages
import PatientHome from "./pages/PatientHome";
import Profile from "./pages/Profile";
import PatientProfiles from "./pages/PatientProfiles";
import PatientPrescriptions from "./pages/PatientPrescriptions";
import PatientPrescriptionView from "./pages/PatientPrescriptionView";
import PrescriptionList from "./pages/PrescriptionList";
import PrescriptionDetail from "./pages/PrescriptionDetail";
import MedicineVerification from "./components/MedicineVerification";
export default function App() {
  return (
    <Router>
      <Navbar /> {/* Always visible */}

      <Routes>
        {/* ------------------ Public Routes ------------------ */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

  {/*-----------------------Pharmacist--------------------*/}   
    <Route path="/pharmacist-login" element={<PharmacistLogin />} />
    <Route path="/pharmacist-register" element={<PharmacistRegister />} />
    <Route path="/pharmacist-dashboard" element={<PharmacistDashboard />} />
        




        {/* ------------------ Registration Routes ------------------ */}
        <Route path="/doctor/register" element={<DoctorRegistration />} />
        <Route path="/patient/register" element={<PatientRegistration />} />

        {/* ------------------ Login Routes ------------------ */}
        <Route path="/doctor/login" element={<DoctorLogin />} />
        <Route path="/patient/login" element={<PatientLogin />} />

        {/* ------------------ Admin Routes ------------------ */}
         <Route path="/admin/register" element={<AdminRegister />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/home" element={<AdminHome />} />

        {/* ------------------ Doctor Routes ------------------ */}
        <Route path="/doctor/home" element={<DoctorHome />} />
        <Route path="/doctor/prescriptions" element={<Prescriptions />} />
        <Route path="/doctor/profile" element={<DoctorProfile />} /> 
        <Route path="/doctor/patient-records/:id" element={<PatientRecords />} />
        <Route path="/doctor/appointments" element={<DoctorAppointments />} />
        <Route path="/doctor/prescription/:id" element={<DoctorPrescription />} />


        {/* ------------------ Patient Routes ------------------ */}
        <Route path="/patient/home" element={<PatientHome />} />
        <Route path="/patient/my-prescriptions" element={<Prescriptions />} />
        <Route path="/patient/profile" element={<Profile />} />
         <Route path="/patient/profiles" element={<PatientProfiles />} />
        <Route path="/patient/prescriptions" element={<PatientPrescriptions />} />
        <Route path="/patient/prescription/:id" element={<PatientPrescriptionView />} />
        <Route path="/patient/prescriptions/:id" element={<PrescriptionDetail />} />
        <Route path="/prescriptions" element={<PrescriptionList />} />
        <Route path="/patient/patient-records/:id" element={<PatientRecords />} />
        <Route path="/patient/MedicineVerification/:id" element={<MedicineVerification />} />
        
        {/* ------------------ Fallback Route ------------------ */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
