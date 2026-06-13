import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading…</p>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/roles" replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/roles" replace />;
  }
  return children;
}
