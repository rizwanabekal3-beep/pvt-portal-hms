
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import "./login.css";

const API_URL = "http://localhost:5000/api/staff";

const portals = [
  {
    id: "admin",
    title: "Admin Portal",
    description: "Hospital administration and management",
    icon: "🛡️",
    loginId: "Admin ID",
  },
  {
    id: "doctor",
    title: "Doctor Portal",
    description: "Patient care and medical consultations",
    icon: "🩺",
    loginId: "Doctor ID",
  },
  {
    id: "receptionist",
    title: "Receptionist Portal",
    description: "Patient registration and appointments",
    icon: "🗂️",
    loginId: "Receptionist ID",
  },
  {
    id: "laboratory",
    title: "Laboratory Portal",
    description: "Laboratory tests and medical reports",
    icon: "🔬",
    loginId: "Laboratory ID",
  },
  {
    id: "pharmacy",
    title: "Pharmacy Portal",
    description: "Medicine inventory and prescriptions",
    icon: "💊",
    loginId: "Pharmacy ID",
  },
];

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedPortal, setSelectedPortal] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();

  const authRequired = Boolean(location.state?.authRequired);

  const selected = portals.find(
    (portal) => portal.id === selectedPortal
  );

  // REAL BACKEND LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setNotice("");

    if (!selected) return;

    const trimmedId = userId.trim();

    if (!trimmedId || !password) {
      setNotice("Please enter your staff ID and password.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          staffId: trimmedId,
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Invalid Staff ID or password."
        );
      }

      // Verify selected portal matches actual staff role
      if (data.staff.role !== selected.id) {
        setNotice(
          "Your account does not have access to this portal."
        );
        return;
      }

      // Save authenticated backend session
      login({
        role: data.staff.role,
        userId: data.staff.staffId,
        name: data.staff.fullName,
        token: data.token,
      });

      // Navigate to the correct portal
      if (selected.id === "admin") {
        const target = location.state?.from?.startsWith("/admin")
          ? location.state.from
          : "/admin";

        navigate(target, { replace: true });
      } else if (selected.id === "doctor") {
        navigate("/doctor");
      } else if (selected.id === "pharmacy") {
        navigate("/pharmacy");
      } else if (selected.id === "receptionist") {
        navigate("/receptionist");
      } else if (selected.id === "laboratory") {
        navigate("/lab");
      }

    } catch (error) {
      console.error("Login error:", error);

      setNotice(
        error.message === "Failed to fetch"
          ? "Cannot connect to MediCare server. Please check whether the backend is running."
          : error.message
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Back to portal selection
  const goBack = () => {
    setSelectedPortal(null);
    setUserId("");
    setPassword("");
    setShowPassword(false);
    setNotice("");
  };

  return (
    <div className="login-page">

      <header className="login-header">
        <div className="brand">
          <div className="brand-icon">✚</div>
          <div>
            <h2>MediCare</h2>
            <p>Better Care. Healthier Tomorrow.</p>
          </div>
        </div>

        <span className="secure-label">
          ✦ Secure Staff Access
        </span>
      </header>

      <main className="login-main">

        {!selectedPortal ? (
          <section className="portal-section">

            {authRequired && (
              <div className="login-alert-banner" role="alert">
                Administrator sign-in is required to access the MediCare Admin Portal.
              </div>
            )}

            <div className="welcome-tag">
              WELCOME TO MEDICARE HOSPITAL
            </div>

            <h1>
              Your Work,
              <span> Your Portal.</span>
            </h1>

            <p className="section-description">
              Select your department to access your
              hospital management workspace.
            </p>

            <div className="portal-grid">
              {portals.map((portal) => (
                <button
                  className="portal-card"
                  key={portal.id}
                  onClick={() => {
                    setSelectedPortal(portal.id);
                    setNotice("");
                  }}
                >
                  <div className="portal-icon">
                    {portal.icon}
                  </div>

                  <h3>{portal.title}</h3>

                  <p>{portal.description}</p>

                  <span className="portal-link">
                    Continue <span>→</span>
                  </span>
                </button>
              ))}
            </div>

            <p className="security-note">
              🔒 Authorized hospital personnel only.
              Your access is protected.
            </p>

          </section>
        ) : (

          <section className="form-section">

            <button
              className="back-button"
              type="button"
              onClick={goBack}
            >
              ← Back to portals
            </button>

            <div className="login-card">

              <div className="selected-icon">
                {selected.icon}
              </div>

              <div className="welcome-tag">
                MEDICARE STAFF ACCESS
              </div>

              <h1>Welcome Back</h1>

              <p className="section-description">
                Sign in to your {selected.title}.
              </p>

              <form onSubmit={handleLogin}>

                <label htmlFor="staff-id">
                  {selected.loginId}
                </label>

                <input
                  id="staff-id"
                  name="staffId"
                  type="text"
                  placeholder={`Enter your ${selected.loginId}`}
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  autoComplete="username"
                  required
                />

                <label htmlFor="staff-password">
                  Password
                </label>

                <div className="password-field">
                  <input
                    id="staff-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {notice && (
                  <div className="login-notice" role="alert">
                    {notice}
                  </div>
                )}

                <button
                  className="sign-in-button"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Signing in..." : "Sign In"}
                  {!isSubmitting && <span>→</span>}
                </button>

              </form>

              <div className="selected-role">
                <span>{selected.icon}</span>
                Logging in as <strong>{selected.title}</strong>
              </div>

              <div className="demo-credentials-box">
                <span>
                  Use your hospital-issued staff credentials.
                </span>
              </div>

            </div>
          </section>
        )}

      </main>

      <footer className="login-footer">
        <span>
          © 2026 MediCare Hospital. All rights reserved.
        </span>

        <span>
          Privacy Policy · Terms & Conditions
        </span>
      </footer>

    </div>
  );
}

export default App;
