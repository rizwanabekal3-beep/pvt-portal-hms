import { useState } from "react";
import { Save, RotateCcw, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useHospital } from "../context/useHospital";

export default function Settings() {
  const { settings, updateSettings, resetHospitalData } = useHospital();
  const [form, setForm] = useState(settings);
  const [savedBanner, setSavedBanner] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      ...form,
      totalBeds: Math.max(10, Number(form.totalBeds) || 120),
      lowStockThreshold: Math.max(1, Number(form.lowStockThreshold) || 50),
    });
    setSavedBanner("Settings saved locally in browser storage.");
    setTimeout(() => setSavedBanner(""), 3500);
  };

  const handleResetDemo = () => {
    resetHospitalData();
    setSavedBanner("Sample hospital dataset has been restored to defaults.");
    setTimeout(() => setSavedBanner(""), 3500);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">PORTAL CONFIGURATION</span>
          <h1>Admin Settings</h1>
          <p>
            Configure administrator profile details, hospital bed capacity, and frontend demo
            storage.
          </p>
        </div>
      </div>

      {savedBanner ? (
        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "var(--mc-green-bg)",
            color: "var(--mc-green-text)",
            border: "1px solid #b7ebc9",
            padding: "12px 16px",
            borderRadius: 12,
            marginBottom: 20,
            fontWeight: 600,
            fontSize: 13.5,
          }}
        >
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{savedBanner}</span>
        </div>
      ) : null}

      <form onSubmit={handleSave} className="settings-grid">
        <section className="settings-card">
          <h2>Administrator Profile</h2>
          <p className="settings-card__desc">
            Displayed in the top navigation bar and audit logs.
          </p>

          <div className="admin-form">
            <div className="form-field">
              <label htmlFor="set-admin-name">Administrator Name</label>
              <input
                id="set-admin-name"
                type="text"
                value={form.adminName}
                onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="set-admin-id">Admin ID</label>
              <input
                id="set-admin-id"
                type="text"
                value={form.adminId}
                onChange={(e) => setForm({ ...form, adminId: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="set-admin-email">Email Address</label>
              <input
                id="set-admin-email"
                type="email"
                value={form.adminEmail}
                onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="set-admin-phone">Contact Phone</label>
              <input
                id="set-admin-phone"
                type="tel"
                value={form.adminPhone}
                onChange={(e) => setForm({ ...form, adminPhone: e.target.value })}
              />
            </div>
          </div>
        </section>

        <section className="settings-card">
          <h2>Hospital &amp; System Preferences</h2>
          <p className="settings-card__desc">
            Adjust capacity baselines and alert behavior across the Admin Portal.
          </p>

          <div className="admin-form">
            <div className="form-field">
              <label htmlFor="set-hosp-name">Hospital Name</label>
              <input
                id="set-hosp-name"
                type="text"
                value={form.hospitalName}
                onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="set-beds">Total Bed Capacity</label>
                <input
                  id="set-beds"
                  type="number"
                  min={10}
                  value={form.totalBeds}
                  onChange={(e) => setForm({ ...form, totalBeds: e.target.value })}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="set-threshold">Default Low-Stock Threshold</label>
                <input
                  id="set-threshold"
                  type="number"
                  min={1}
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="toggle-row">
              <div>
                <strong style={{ display: "block", fontSize: 13.5 }}>
                  Enable Live Department Notifications
                </strong>
                <span style={{ fontSize: 12, color: "var(--mc-muted)" }}>
                  Generate alerts when doctors, patients, or lab tests are added.
                </span>
              </div>
              <input
                type="checkbox"
                aria-label="Enable live department notifications"
                checked={form.notificationsEnabled}
                onChange={(e) =>
                  setForm({ ...form, notificationsEnabled: e.target.checked })
                }
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={handleResetDemo}>
                <RotateCcw size={15} aria-hidden="true" />
                Reset Sample Data
              </button>
              <button type="submit" className="btn-primary">
                <Save size={15} aria-hidden="true" />
                Save Settings
              </button>
            </div>
          </div>
        </section>

        <section className="settings-card" style={{ gridColumn: "1 / -1" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <ShieldCheck size={22} color="var(--mc-teal)" aria-hidden="true" />
            <div>
              <h2>Frontend Access Control Notice</h2>
              <p className="settings-card__desc" style={{ marginBottom: 0 }}>
                This Admin Portal is currently a frontend-only React demonstration using{" "}
                <code>localStorage</code> for persistence and UI-level route guards. Real
                authentication, role verification, and data security should be enforced by a
                backend API before production deployment.
              </p>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
