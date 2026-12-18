import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth, type UserRole } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  redirectMessage?: string;
  requiredRole?: UserRole;
}

/**
 * Guards private routes (checkout, profile, admin dashboard) and enforces
 * authentication and role authorization.
 */
export default function ProtectedRoute({
  children,
  redirectMessage = "Inicia sesión o regístrate para continuar.",
  requiredRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: redirectMessage,
        }}
      />
    );
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/home" replace />;
  }

  return <>{children}</>;
}
