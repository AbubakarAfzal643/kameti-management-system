import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { MorphingSpinner } from "./MorphingSpinner.jsx";

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-canvas gap-4 select-none">
        <MorphingSpinner size="xl" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-base font-bold text-white tracking-tight">Checking authentication...</p>
          <p className="text-xs text-muted">Verifying session permissions</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // If a Member tries to access an Admin route, redirect to Member dashboard
    if (role === "member") {
      return <Navigate to="/member/dashboard" replace />;
    }
    // If an Admin tries to access a Member route, redirect to Admin dashboard
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}
