import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const user = JSON.parse(localStorage.getItem("user"));

  // Not logged in → go to login
  if (!user) {
    return <Navigate to={`/${role}/login`} replace />;
  }

  // Logged in with wrong role → block
  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}
