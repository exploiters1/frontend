// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ role, children }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || user.type !== role) return <Navigate to="/" />;
  return children;
};

export default ProtectedRoute;
