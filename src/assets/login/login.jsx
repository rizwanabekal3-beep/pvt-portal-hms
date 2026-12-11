
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { saveLabSession } from "../../lab/labData";
import "./login.css";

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
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [notice, setNotice] = useState("");

  const { login } = useAuth();
  const location = useLocation();
  const authRequired = Boolean(location.state?.authRequired);

  const selected = portals.find(
    (portal) => portal.id === selectedPortal
  );

  const handleLogin = (e) => {
    e.preventDefault();
    setNotice("");

    if (!selected) return;

    const trimmedId = userId.trim();
    if (!trimmedId || !password.trim()) {
      setNotice("Please enter your staff ID and password.");
      return;
    }

    login({
      role: selected.id,
      userId: trimmedId,
      name:
        selected.id === "admin"
          ? "Dr. Elena Vance"
          : `${selected.title.replace(" Portal", "")} User`,
    });

    if (selected.id === "admin") {
      const target = location.state?.from?.startsWith("/admin")
        ? location.state.from
        : "/admin";
      navigate(target, { replace: true });
      return;
    }

    if (selectedPortal === "doctor") {
      navigate("/doctor");
      return;
    }

    if (selectedPortal === "pharmacy") {
      navigate("/pharmacy");
      return;
    }

    if (selectedPortal === "laboratory") {
      saveLabSession(
        {
          portal: "laboratory",
          userId: trimmedId.toUpperCase(),
          role: selected.title,
          loggedInAt: new Date().toISOString(),
        },
        rememberMe
      );
      navigate("/lab");
      return;
    }

    navigate("/department-portal", { replace: true });
  };

  const handlePatientDemoLogin = () => {
    login({
      role: "patient",
      userId: "PAT-502",
      name: "Maya Lin",
    });
    navigate("/department-portal", { replace: true });
  };

  const fillDemoAdminCredentials = () => {
    setUserId("ADM-1001");
    setPassword("admin123");
  };

  const goBack = () => {
    setSelectedPortal(null);
    setUserId("");
    setPassword("");
    setShowPassword(false);
    setRememberMe(false);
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
        <span className="secure-label">✦ Secure Staff Access</span>
      </header>

      <main className="login-main">

        {!selectedPortal ? (
          <section className="portal-section">

            {authRequired ? (
              <div className="login-alert-banner" role="alert">
                Administrator sign-in is required to access the MediCare Admin Portal.
              </div>
            ) : null}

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
                  onClick={() => setSelectedPortal(portal.id)}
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

            <div className="patient-demo-bar">
              <span>Testing role access control?</span>
              <button
                type="button"
                className="patient-demo-link"
                onClick={handlePatientDemoLogin}
              >
                Sign in as Demo Patient (blocked from Admin)
              </button>
            </div>

          </section>
        ) : (

          <section className="form-section">

            <button className="back-button" onClick={goBack}>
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

                <label>{selected.loginId}</label>
                <input
                  type="text"
                  placeholder={`Enter your ${selected.loginId}`}
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  required
                />

                <label>Password</label>
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <div className="form-options">
                  <label className="remember">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    Remember me
                  </label>
                  <a href="mailto:admin@medicare.com?subject=Password%20Reset">
                    Forgot password?
                  </a>
                </div>

                {notice && (
                  <div className="login-notice" role="alert">
                    {notice}
                  </div>
                )}

                <button className="sign-in-button" type="submit">
                  Sign In <span>→</span>
                </button>

              </form>

              <div className="selected-role">
                <span>{selected.icon}</span>
                Logging in as <strong>{selected.title}</strong>
              </div>

              {selected.id === "admin" ? (
                <div className="demo-credentials-box">
                  <span>
                    Demo Admin: <strong>ADM-1001</strong> / <strong>admin123</strong>
                  </span>
                  <button
                    type="button"
                    className="demo-fill-btn"
                    onClick={fillDemoAdminCredentials}
                  >
                    Fill Demo
                  </button>
                </div>
              ) : (
                <div className="demo-credentials-box">
                  <span>
                    Non-admin demo session (Admin Portal routes will be restricted).
                  </span>
                </div>
              )}

            </div>
          </section>
        )}

      </main>

      <footer className="login-footer">
        <span>© 2026 MediCare Hospital. All rights reserved.</span>
        <span>Privacy Policy · Terms & Conditions</span>
      </footer>

    </div>
  );
}

export default App;
