import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

export default function ProtectedRoute() {
  const authenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  return authenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
}