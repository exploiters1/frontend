import React from "react";

export default function PatientHome() {
  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex align-items-center gap-3 mb-4">
        <img src="/logo.png" alt="Hospital Logo" width="48" height="48" />
        <div>
          <h2 className="mb-0">City Hospital</h2>
          <small className="text-muted">Patient Portal</small>
        </div>
      </div>

      {/* Content */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title">Welcome!</h5>
          <p className="text-muted mb-4">
            Here you will see your prescriptions, visit history, and next appointment.
          </p>

          <div className="alert alert-info mb-0">
            No prescriptions to display yet. Please check back later.
          </div>
        </div>
      </div>
    </div>
  );
}