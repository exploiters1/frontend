// -------------------- CONFIG --------------------
const BASE_URL = "http://127.0.0.1:5000";

// -------------------- UTILS --------------------
const handleResponse = async (res) => {
  let data;
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) throw new Error(data.error || "Server error");
  return data;
};

const getHeaders = (isFormData = false) => (isFormData ? {} : { "Content-Type": "application/json" });

// -------------------- USERS --------------------
export const registerUser = async ({ name, email, password, role, specialization = "" }) => {
  try {
    const res = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ name, email, password, role, specialization }),
    });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error registering user:", err);
    return { error: err.message };
  }
};

export const loginUser = async ({ email, password, role }) => {
  try {
    const res = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ email, password, role }),
    });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error logging in user:", err);
    return { error: err.message };
  }
};

// -------------------- PRESCRIPTIONS --------------------
export const savePrescription = async ({
  doctor_id,
  doctor_name,
  patient_id,
  patient_name,
  patient_age,
  patient_weight,
  prescription,
  medicines = [],
  validity_days = 30,
}) => {
  try {
    const res = await fetch(`${BASE_URL}/save`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        doctor_id,
        doctor_name,
        patient_id,
        patient_name,
        patient_age,
        patient_weight,
        prescription,
        medicines,
        validity_days,
      }),
    });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error saving prescription:", err);
    return { error: err.message };
  }
};

export const fetchPrescriptions = async (patient_id) => {
  if (!patient_id) return { error: "Invalid patient ID" };
  try {
    const res = await fetch(`${BASE_URL}/prescriptions/patient/${patient_id}`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching prescriptions:", err);
    return { error: err.message };
  }
};

export const fetchRecentPrescriptions = async (patient_id) => {
  if (!patient_id) return { error: "Invalid patient ID" };
  try {
    const res = await fetch(`${BASE_URL}/prescriptions/patient/${patient_id}/recent`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching recent prescriptions:", err);
    return { error: err.message };
  }
};

export const fetchPrescriptionById = async (prescription_id) => {
  if (!prescription_id) return { error: "Invalid prescription ID" };
  try {
    const res = await fetch(`${BASE_URL}/prescriptions/${prescription_id}`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching prescription by ID:", err);
    return { error: err.message };
  }
};

// -------------------- PROFILE --------------------
export const fetchProfile = async ({ role, userId }) => {
  if (!role || !userId) return { error: "Invalid role or user ID" };
  try {
    const res = await fetch(`${BASE_URL}/profile/${role}/${userId}`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching profile:", err);
    return { error: err.message };
  }
};

export const updateProfile = async ({ role, userId, formData }) => {
  if (!role || !userId) return { error: "Invalid role or user ID" };
  try {
    const res = await fetch(`${BASE_URL}/profile/${role}/${userId}`, {
      method: "PUT",
      headers: getHeaders(true),
      body: formData,
    });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error updating profile:", err);
    return { error: err.message };
  }
};

// -------------------- PATIENTS --------------------
export const fetchPatients = async () => {
  try {
    const res = await fetch(`${BASE_URL}/patients`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching patients:", err);
    return { error: err.message };
  }
};

export const fetchPatientById = async (id) => {
  if (!id) return { error: "Invalid patient ID" };
  try {
    const res = await fetch(`${BASE_URL}/profile/patient/${id}`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching patient by ID:", err);
    return { error: err.message };
  }
};

// -------------------- PATIENT RECORDS --------------------
export const fetchPatientRecords = async (patient_id) => {
  if (!patient_id) return { error: "Invalid patient ID" };
  try {
    const res = await fetch(`${BASE_URL}/patient-records/${patient_id}`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching patient records:", err);
    return { error: err.message };
  }
};

export const addPatientRecord = async ({ patient_id, doctor_id, past_diseases = "", current_condition = "", scan_report }) => {
  if (!patient_id || !doctor_id) return { error: "Patient and doctor ID are required" };
  try {
    const formData = new FormData();
    formData.append("patient_id", patient_id);
    formData.append("doctor_id", doctor_id);
    formData.append("past_diseases", past_diseases);
    formData.append("current_condition", current_condition);
    if (scan_report) formData.append("scan_report", scan_report);

    const res = await fetch(`${BASE_URL}/patient-records`, {
      method: "POST",
      body: formData,
    });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error adding patient record:", err);
    return { error: err.message };
  }
};

export const updatePatientRecord = async ({ record_id, past_diseases = "", current_condition = "", scan_report }) => {
  if (!record_id) return { error: "Record ID is required" };
  try {
    const formData = new FormData();
    formData.append("past_diseases", past_diseases);
    formData.append("current_condition", current_condition);
    if (scan_report) formData.append("scan_report", scan_report);

    const res = await fetch(`${BASE_URL}/patient-records/${record_id}`, {
      method: "PUT",
      body: formData,
    });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error updating patient record:", err);
    return { error: err.message };
  }
};

// -------------------- APPOINTMENTS --------------------
export const fetchAppointments = async ({ patient_id, doctor_id } = {}) => {
  try {
    let url = `${BASE_URL}/appointments?`;
    if (patient_id) url += `patient_id=${patient_id}&`;
    if (doctor_id) url += `doctor_id=${doctor_id}&`;
    const res = await fetch(url, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching appointments:", err);
    return { error: err.message };
  }
};

export const fetchPatientAppointments = async (patient_id) => {
  if (!patient_id) return { error: "Invalid patient ID" };
  try {
    const res = await fetch(`${BASE_URL}/appointments/patient/${patient_id}`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching patient appointments:", err);
    return { error: err.message };
  }
};

export const addAppointment = async ({ patient_id, doctor_id, date, time, reason = "" }) => {
  if (!patient_id || !doctor_id || !date || !time) return { error: "Missing required appointment data" };
  try {
    const res = await fetch(`${BASE_URL}/appointments`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ patient_id, doctor_id, date, time, reason }),
    });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error adding appointment:", err);
    return { error: err.message };
  }
};

export const deleteAppointment = async (appointment_id) => {
  if (!appointment_id) return { error: "Appointment ID required" };
  try {
    const res = await fetch(`${BASE_URL}/appointments/${appointment_id}`, { method: "DELETE" });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error deleting appointment:", err);
    return { error: err.message };
  }
};

// -------------------- DOCTORS --------------------
export const fetchDoctors = async () => {
  try {
    const res = await fetch(`${BASE_URL}/doctors`, { headers: getHeaders() });
    return await handleResponse(res);
  } catch (err) {
    console.error("Error fetching doctors:", err);
    return { error: err.message };
  }
}; 