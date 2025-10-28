import React from "react";
import { Link } from "react-router-dom";

export default function DoctorHome() {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="container-fluid py-4">
      {/* Header Section */}
      <div className="row align-items-center mb-5">
        <div className="col-md-8">
          <div className="d-flex align-items-center gap-3">
            <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" style={{width: '60px', height: '60px'}}>
              <img 
                src="/logo.png" 
                alt="City Hospital" 
                className="img-fluid"
                style={{maxWidth: '40px', maxHeight: '40px'}}
              />
            </div>
            <div>
              <h1 className="h3 mb-1 fw-bold text-dark">City Hospital Medical Center</h1>
              <p className="text-muted mb-0">Electronic Health Record System</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 text-end">
          <div className="text-muted small">{currentDate}</div>
          <div className="badge bg-light text-dark p-2 mt-1">
            <i className="bi bi-person-circle me-2"></i>
            Dr. Sarah Johnson
          </div>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="card border-0 bg-light">
            <div className="card-body p-4">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <h2 className="h4 mb-2">Welcome back, Dr. Johnson</h2>
                  <p className="text-muted mb-0">
                    You have 3 scheduled appointments today. Last login: Today at 08:15 AM
                  </p>
                </div>
                <div className="col-md-4 text-end">
                  <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                    <button className="btn btn-outline-primary">
                      <i className="bi bi-calendar3 me-2"></i>
                      View Schedule
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="row mb-4">
        <div className="col-12">
          <h3 className="h5 mb-3 text-uppercase text-primary fw-bold">Clinical Tools</h3>
        </div>
      </div>

      <div className="row g-4 mb-5">
        {/* Create Prescription */}
        <div className="col-xl-3 col-md-6">
          <div className="card border-0 shadow-sm h-100 transition-all">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-primary bg-opacity-10 rounded p-3 me-3">
                  <i className="bi bi-prescription2 text-primary fs-4"></i>
                </div>
                <h5 className="card-title mb-0 fw-semibold">Create Prescription</h5>
              </div>
              <p className="card-text text-muted small mb-4">
                Generate new electronic prescriptions with medication details, dosage instructions, and patient-specific notes.
              </p>
              <Link 
                to="/doctor/prescription" 
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center"
              >
                <i className="bi bi-plus-circle me-2"></i>
                New Prescription
              </Link>
            </div>
          </div>
        </div>

        {/* Patient Records */}
        <div className="col-xl-3 col-md-6">
          <div className="card border-0 shadow-sm h-100 transition-all">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-success bg-opacity-10 rounded p-3 me-3">
                  <i className="bi bi-people text-success fs-4"></i>
                </div>
                <h5 className="card-title mb-0 fw-semibold">Patient Records</h5>
              </div>
              <p className="card-text text-muted small mb-4">
                Access comprehensive patient profiles, medical history, and treatment records in one centralized location.
              </p>
              <button className="btn btn-outline-success w-100 d-flex align-items-center justify-content-center">
                <i className="bi bi-search me-2"></i>
                Browse Patients
              </button>
            </div>
          </div>
        </div>

        {/* Medical History */}
        <div className="col-xl-3 col-md-6">
          <div className="card border-0 shadow-sm h-100 transition-all">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-info bg-opacity-10 rounded p-3 me-3">
                  <i className="bi bi-clipboard2-pulse text-info fs-4"></i>
                </div>
                <h5 className="card-title mb-0 fw-semibold">Medical History</h5>
              </div>
              <p className="card-text text-muted small mb-4">
                Review patient medical histories, previous diagnoses, lab results, and treatment progress.
              </p>
              <button className="btn btn-outline-info w-100 d-flex align-items-center justify-content-center">
                <i className="bi bi-clock-history me-2"></i>
                View History
              </button>
            </div>
          </div>
        </div>

        {/* Lab Results */}
        <div className="col-xl-3 col-md-6">
          <div className="card border-0 shadow-sm h-100 transition-all">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-warning bg-opacity-10 rounded p-3 me-3">
                  <i className="bi bi-droplet text-warning fs-4"></i>
                </div>
                <h5 className="card-title mb-0 fw-semibold">Lab Results</h5>
              </div>
              <p className="card-text text-muted small mb-4">
                Access and analyze laboratory test results, imaging reports, and diagnostic findings.
              </p>
              <button className="btn btn-outline-warning w-100 d-flex align-items-center justify-content-center">
                <i className="bi bi-graph-up me-2"></i>
                View Reports
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & Statistics */}
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-0 py-3">
              <h5 className="mb-0 fw-semibold">Recent Activity</h5>
            </div>
            <div className="card-body">
              <div className="list-group list-group-flush">
                <div className="list-group-item px-0 py-3">
                  <div className="d-flex align-items-center">
                    <div className="bg-primary bg-opacity-10 rounded p-2 me-3">
                      <i className="bi bi-prescription2 text-primary"></i>
                    </div>
                    <div className="flex-grow-1">
                      <h6 className="mb-1">New prescription created</h6>
                      <p className="text-muted mb-0 small">For Michael Chen - Amoxicillin 500mg</p>
                    </div>
                    <div className="text-muted small">Today, 10:30 AM</div>
                  </div>
                </div>
                <div className="list-group-item px-0 py-3">
                  <div className="d-flex align-items-center">
                    <div className="bg-success bg-opacity-10 rounded p-2 me-3">
                      <i className="bi bi-calendar-check text-success"></i>
                    </div>
                    <div className="flex-grow-1">
                      <h6 className="mb-1">Appointment completed</h6>
                      <p className="text-muted mb-0 small">Follow-up consultation with Emily Rodriguez</p>
                    </div>
                    <div className="text-muted small">Today, 09:15 AM</div>
                  </div>
                </div>
                <div className="list-group-item px-0 py-3">
                  <div className="d-flex align-items-center">
                    <div className="bg-info bg-opacity-10 rounded p-2 me-3">
                      <i className="bi bi-clipboard2-pulse text-info"></i>
                    </div>
                    <div className="flex-grow-1">
                      <h6 className="mb-1">Medical record updated</h6>
                      <p className="text-muted mb-0 small">Patient Robert Smith - Progress notes added</p>
                    </div>
                    <div className="text-muted small">Yesterday, 4:45 PM</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-0 py-3">
              <h5 className="mb-0 fw-semibold">Today's Overview</h5>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-6 mb-4">
                  <div className="bg-primary bg-opacity-10 rounded-circle mx-auto d-flex align-items-center justify-content-center mb-2" style={{width: '60px', height: '60px'}}>
                    <i className="bi bi-people fs-5 text-primary"></i>
                  </div>
                  <h4 className="fw-bold text-dark">8</h4>
                  <p className="text-muted small mb-0">Scheduled Patients</p>
                </div>
                <div className="col-6 mb-4">
                  <div className="bg-success bg-opacity-10 rounded-circle mx-auto d-flex align-items-center justify-content-center mb-2" style={{width: '60px', height: '60px'}}>
                    <i className="bi bi-prescription2 fs-5 text-success"></i>
                  </div>
                  <h4 className="fw-bold text-dark">12</h4>
                  <p className="text-muted small mb-0">Prescriptions This Week</p>
                </div>
                <div className="col-6">
                  <div className="bg-warning bg-opacity-10 rounded-circle mx-auto d-flex align-items-center justify-content-center mb-2" style={{width: '60px', height: '60px'}}>
                    <i className="bi bi-clock-history fs-5 text-warning"></i>
                  </div>
                  <h4 className="fw-bold text-dark">3</h4>
                  <p className="text-muted small mb-0">Pending Reviews</p>
                </div>
                <div className="col-6">
                  <div className="bg-info bg-opacity-10 rounded-circle mx-auto d-flex align-items-center justify-content-center mb-2" style={{width: '60px', height: '60px'}}>
                    <i className="bi bi-calendar3 fs-5 text-info"></i>
                  </div>
                  <h4 className="fw-bold text-dark">2</h4>
                  <p className="text-muted small mb-0">Urgent Cases</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
