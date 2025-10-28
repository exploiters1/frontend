import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

function PatientPrescriptionHistory() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [search, setSearch] = useState("");

  // Load prescriptions from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("prescriptions")) || [];
    setPrescriptions(saved);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  // Filter by patient name
  const filtered = prescriptions.filter((p) =>
    p.patient?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mt-4 mb-5 p-4 border rounded shadow-lg bg-white">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="fw-bold text-primary">📜 Prescription History</h2>
        <button className="btn btn-outline-primary" onClick={handlePrint}>
          🖨 Print / Save PDF
        </button>
      </div>

      {/* Search */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="🔍 Search by patient name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      {filtered.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Patient</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Weight</th>
                <th>Medicines</th>
                <th>Notes</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{p.patient?.name || "-"}</td>
                  <td>{p.patient?.age || "-"}</td>
                  <td>{p.patient?.gender || "-"}</td>
                  <td>{p.patient?.weight || "-"}</td>
                  <td>
                    <ul className="list-unstyled mb-0">
                      {p.medicines?.map((m, i) => (
                        <li key={i}>
                          <b>{m.name}</b> ({m.qty}) - {m.direction}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>{p.notes || "-"}</td>
                  <td>{p.date || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-muted">No prescriptions found.</p>
      )}
    </div>
  );
}

export default PatientPrescriptionHistory;