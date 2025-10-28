import React from "react";
import { useNavigate } from "react-router-dom";
import { clearAuth } from "../utils/auth";

export default function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    navigate("/");
  };

  return (
    <button onClick={handleLogout} className="btn btn-danger mt-3">
      Logout
    </button>
  );
}