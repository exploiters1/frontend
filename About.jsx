//src/pages/About.jsx
import React from "react";

const About = () => {
  return (
    <div className="container mt-5 p-4 bg-white shadow rounded">
      <h2 className="fw-bold text-success mb-3">About Us</h2>
      <p className="text-muted">
        The <strong>Encrypted Medical Prescription System (EMPS)</strong> is a
        secure platform designed to simplify healthcare communication between
        doctors and patients.
      </p>
      <ul className="list-group list-group-flush mb-3">
        <li className="list-group-item">🔒 End-to-end encrypted prescriptions</li>
        <li className="list-group-item">👨‍⚕ Easy access for doctors to issue prescriptions</li>
        <li className="list-group-item">🧑‍🤝‍🧑 Patients can search prescriptions by doctor, medicine, or date</li>
        <li className="list-group-item">📊 Digital record-keeping for future reference</li>
      </ul>
      <p className="text-muted">
        Our mission is to make medical prescriptions <strong>secure, accessible, and reliable</strong>.
      </p>
    </div>
  );
}

export default About;