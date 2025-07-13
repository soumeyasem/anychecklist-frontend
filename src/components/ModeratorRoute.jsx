// src/components/ModeratorRoute.jsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ModeratorRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} />;
  if (!["admin", "moderator"].includes(user?.role)) return <Navigate to="/dashboard" />;

  return children;
};

export default ModeratorRoute;