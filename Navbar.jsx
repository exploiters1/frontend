import React from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light p-3">
      <Link className="navbar-brand" to="/">MedicalApp</Link>
      <div className="collapse navbar-collapse">
        <ul className="navbar-nav ms-auto">
          <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
          <li className="nav-item"><Link className="nav-link" to="/doctor/login">Doctor Login</Link></li>
          <li className="nav-item"><Link className="nav-link" to="/patient/login">Patient Login</Link></li>
        </ul>
      </div>
    </nav>
  );
}
