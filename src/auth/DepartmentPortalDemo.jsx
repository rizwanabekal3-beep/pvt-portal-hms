import { Link, useNavigate } from "react-router-dom";
import { Lock, LogOut, ShieldAlert, Stethoscope, UserCheck } from "lucide-react";
import { useAuth } from "./useAuth";

/**
 * Demonstration landing view when signing in as a Patient or non-admin Department Staff
 * (Doctor, Receptionist, Laboratory, Pharmacy). Shows their active mock session and lets
 * the user verify that attempting to open /admin is blocked and redirects to /access-denied.
 */
export default function DepartmentPortalDemo() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  if (!session) {
    return (
      <div className="access-screen">
        <div className="access-card">
          <h1>No Active Session</h1>
          <p className="access-message">Please sign in from the MediCare Portal Selection screen.</p>
          <div className="access-actions">
            <Link className="btn-primary" to="/">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="access-screen">
      <div className="access-card">
        <div className="access-icon access-icon--teal">
          {session.role === "patient" ? (
            <UserCheck size={34} aria-hidden="true" />
          ) : (
            <Stethoscope size={34} aria-hidden="true" />
          )}
        </div>

        <span className="access-pill">ACTIVE DEMO SESSION</span>
        <h1>{session.roleLabel} Portal</h1>
        <p className="access-message">
          Signed in as <strong>{session.name}</strong> (ID: <code>{session.userId}</code>). This is a
          non-administrator workspace session.
        </p>

        <div className="access-info-box">
          <Lock size={18} aria-hidden="true" />
          <span>
            Admin Portal routes (<code>/admin/*</code>) are restricted to the <strong>Admin</strong> role.
            Click below to verify that unauthorized navigation is blocked.
          </span>
        </div>

        <div className="access-actions">
          <Link className="btn-secondary" to="/admin">
            <ShieldAlert size={16} aria-hidden="true" />
            Test Admin Route Access
          </Link>
          <button type="button" className="btn-primary" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
