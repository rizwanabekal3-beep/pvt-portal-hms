import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "./useAuth";

export default function AccessDenied() {
  const { session, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentRole = location.state?.currentRole || session?.roleLabel || "Guest";
  const attemptedPath = location.state?.from || "/admin";

  const handleSwitchAccount = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="access-screen">
      <div className="access-card">
        <div className="access-icon access-icon--danger">
          <ShieldAlert size={34} aria-hidden="true" />
        </div>

        <span className="access-pill">RESTRICTED ADMIN AREA</span>
        <h1>Access Denied</h1>
        <p className="access-message">
          Your current account role (<strong>{currentRole}</strong>) is not authorized to view{" "}
          <code>{attemptedPath}</code>. Only hospital administrators can access the MediCare Admin Portal.
        </p>

        <div className="access-info-box">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>
            Patients and non-admin department staff are isolated to their respective portals.
            (Frontend demo role check — real enforcement requires backend authentication.)
          </span>
        </div>

        <div className="access-actions">
          {session && session.role !== "admin" ? (
            <Link className="btn-secondary" to="/department-portal">
              <ArrowLeft size={16} aria-hidden="true" />
              Return to {currentRole} Portal
            </Link>
          ) : (
            <Link className="btn-secondary" to="/">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Portal Selection
            </Link>
          )}

          <button type="button" className="btn-primary" onClick={handleSwitchAccount}>
            <LogOut size={16} aria-hidden="true" />
            Sign Out & Switch to Admin
          </button>
        </div>
      </div>
    </div>
  );
}
