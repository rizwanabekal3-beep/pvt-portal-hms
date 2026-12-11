import { useState } from "react";
import { AuthContext } from "./useAuth";

const SESSION_STORAGE_KEY = "medicare_auth_session";

const ROLE_DISPLAY_NAMES = {
  admin: "Administrator",
  doctor: "Doctor",
  receptionist: "Receptionist",
  laboratory: "Laboratory Staff",
  pharmacy: "Pharmacy Staff",
  patient: "Patient",
};

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.role === "string" && typeof parsed.userId === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Frontend-only mock authentication & role session provider.
 * NOTE: Client-side route guards are for UI demonstration only;
 * real authorization must be enforced on a backend server.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadStoredSession);

  const login = ({ role, userId, name }) => {
    const cleanRole = role || "patient";
    const nextSession = {
      role: cleanRole,
      userId: userId?.trim() || `${cleanRole.toUpperCase()}-DEMO`,
      name: name?.trim() || ROLE_DISPLAY_NAMES[cleanRole] || "Hospital User",
      roleLabel: ROLE_DISPLAY_NAMES[cleanRole] || cleanRole,
      loggedInAt: new Date().toISOString(),
    };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession;
  };

  const logout = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setSession(null);
  };

  const value = {
    session,
    isAuthenticated: Boolean(session),
    isAdmin: session?.role === "admin",
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
