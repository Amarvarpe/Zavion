import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen bg-[#08070C] grid place-items-center text-[#E6C77A]">Checking secure session…</div>;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/admin/login" replace state={{ from: location }} />;
}
