import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";

/**
 * UI-level route guard for the Admin Portal.
 * Redirects unauthenticated visitors to login and non-admin roles
 * (patients or other department users) to /access-denied.
 * NOTE: Frontend-only protection for demonstration purposes; real security
 * requires server-side authentication and authorization.
 */
export default function ProtectedAdminRoute({ children }) {
  const { session, isAdmin } = useAuth();
  const location = useLocation();

  if (!session) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          from: location.pathname,
          authRequired: true,
        }}
      />
    );
  }

  if (!isAdmin) {
    return (
      <Navigate
        to="/access-denied"
        replace
        state={{
          from: location.pathname,
          currentRole: session.roleLabel || session.role,
        }}
      />
    );
  }

  return children;
}
