import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardPlus,
  Clock3,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../auth/useAuth";
import { useHospital } from "../context/useHospital";
import { DEPARTMENTS } from "../data/hospitalData";
import "./reception.css";

const EMPTY_VISIT = {
  patientName: "",
  contact: "",
  appointmentInfo: "",
  arrivalTime: "",
  department: DEPARTMENTS[0],
  visitType: "Walk-in",
  status: "New",
};

const STATUSES = ["New", "Waiting", "Checked-in", "Completed"];

export default function ReceptionistPortal() {
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const {
    receptions,
    patients,
    metrics,
    addReception,
    updateReception,
  } = useHospital();

  const [activeView, setActiveView] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_VISIT);
  const [notice, setNotice] = useState("");

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const filteredQueue = useMemo(() => {
    const q = query.trim().toLowerCase();
    return receptions.filter((entry) => {
      const matchesSearch =
        !q ||
        entry.patientName.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q) ||
        entry.appointmentInfo.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "All" || entry.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [receptions, query, statusFilter]);

  const openRegistration = () => {
    setForm({
      ...EMPTY_VISIT,
      arrivalTime: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
    setNotice("");
    setShowForm(true);
  };

  const registerPatient = (event) => {
    event.preventDefault();
    if (!form.patientName.trim() || !form.appointmentInfo.trim()) {
      setNotice("Patient name and appointment information are required.");
      return;
    }
    addReception(form);
    setShowForm(false);
    setForm(EMPTY_VISIT);
    setNotice("");
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const viewTitle =
    activeView === "queue"
      ? "Patient Queue"
      : activeView === "registrations"
        ? "Patient Registrations"
        : "Reception Overview";

  return (
    <div className="reception-page">
      {sidebarOpen ? (
        <button
          type="button"
          className="reception-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside className={`reception-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="reception-brand-row">
          <Link className="reception-brand" to="/" aria-label="MediCare home">
            <span className="reception-brand__mark">✚</span>
            <span>
              <strong>MediCare</strong>
              <small>RECEPTION WORKSPACE</small>
            </span>
          </Link>
          <button
            type="button"
            className="reception-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="reception-nav" aria-label="Reception workspace">
          <button
            type="button"
            className={activeView === "overview" ? "active" : ""}
            onClick={() => { setActiveView("overview"); setSidebarOpen(false); }}
          >
            <LayoutDashboard size={18} /> Overview
          </button>
          <button
            type="button"
            className={activeView === "queue" ? "active" : ""}
            onClick={() => { setActiveView("queue"); setSidebarOpen(false); }}
          >
            <Users size={18} /> Patient Queue
            <span>{metrics.reception.waiting + metrics.reception.newRegistrations}</span>
          </button>
          <button
            type="button"
            className={activeView === "registrations" ? "active" : ""}
            onClick={() => { setActiveView("registrations"); setSidebarOpen(false); }}
          >
            <ClipboardPlus size={18} /> Registrations
          </button>
        </nav>

        <div className="reception-sidebar-footer">
          <div className="reception-session">
            <span>{session?.name?.split(" ").map((p) => p[0]).join("").slice(0, 2) || "RC"}</span>
            <div>
              <strong>{session?.name || "Reception Desk"}</strong>
              <small>{session?.userId || "Receptionist"}</small>
            </div>
          </div>
          <button type="button" onClick={handleLogout}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="reception-main">
        <header className="reception-topbar">
          <button
            type="button"
            className="reception-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <div>
            <span>Front desk workspace</span>
            <strong>{today}</strong>
          </div>
          <button type="button" className="reception-register-btn" onClick={openRegistration}>
            <ClipboardPlus size={18} /> Register patient
          </button>
        </header>

        <div className="reception-content">
          <section className="reception-heading">
            <div>
              <span className="reception-eyebrow">PATIENT ARRIVAL & APPOINTMENTS</span>
              <h1>{viewTitle}</h1>
              <p>
                {activeView === "overview"
                  ? "Welcome to the front desk. Check arrivals and keep care teams moving."
                  : "Search, register, and manage the live patient queue."}
              </p>
            </div>
          </section>

          {activeView !== "registrations" ? (
            <>
              <section className="reception-stats" aria-label="Reception summary">
                <article>
                  <span className="reception-stat-icon teal"><Users size={20} /></span>
                  <div><small>New arrivals</small><strong>{metrics.reception.newRegistrations}</strong></div>
                </article>
                <article>
                  <span className="reception-stat-icon amber"><Clock3 size={20} /></span>
                  <div><small>Waiting</small><strong>{metrics.reception.waiting}</strong></div>
                </article>
                <article>
                  <span className="reception-stat-icon blue"><CheckCircle2 size={20} /></span>
                  <div><small>Checked-in</small><strong>{metrics.reception.checkedIn}</strong></div>
                </article>
                <article>
                  <span className="reception-stat-icon green"><CalendarDays size={20} /></span>
                  <div><small>Completed today</small><strong>{metrics.reception.completed}</strong></div>
                </article>
              </section>

              <section className="reception-panel">
                <div className="reception-panel__head">
                  <div>
                    <h2>Live patient queue</h2>
                    <p>{filteredQueue.length} matching arrival records</p>
                  </div>
                  <div className="reception-tools">
                    <label className="reception-search">
                      <Search size={16} />
                      <input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search patient or registration"
                      />
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                      aria-label="Filter by queue status"
                    >
                      <option value="All">All statuses</option>
                      {STATUSES.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </div>
                </div>

                <div className="reception-table-wrap">
                  <table className="reception-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Registration</th>
                        <th>Arrival</th>
                        <th>Department</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredQueue.map((entry) => (
                        <tr key={entry.id}>
                          <td>
                            <span className="reception-avatar">
                              {entry.patientName.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                            </span>
                            <div className="reception-person">
                              <strong>{entry.patientName}</strong>
                              <small>{entry.visitType}</small>
                            </div>
                          </td>
                          <td><strong>{entry.id}</strong><small>{entry.appointmentInfo}</small></td>
                          <td>{entry.arrivalTime}</td>
                          <td>{entry.department}</td>
                          <td>
                            <select
                              className={`queue-status status-${entry.status.toLowerCase().replace("-", "")}`}
                              value={entry.status}
                              onChange={(event) => updateReception(entry.id, { status: event.target.value })}
                              aria-label={`Change status for ${entry.patientName}`}
                            >
                              {STATUSES.map((status) => <option key={status}>{status}</option>)}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredQueue.length === 0 ? (
                    <div className="reception-empty">No patient records match this filter.</div>
                  ) : null}
                </div>
              </section>
            </>
          ) : (
            <section className="reception-panel">
              <div className="reception-panel__head">
                <div>
                  <h2>Registered patients</h2>
                  <p>{patients.length} patient records available</p>
                </div>
              </div>
              <div className="patient-card-grid">
                {patients.slice(0, 8).map((patient) => (
                  <article className="registered-card" key={patient.id}>
                    <span className="reception-avatar">
                      {patient.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                    </span>
                    <div>
                      <strong>{patient.name}</strong>
                      <small>{patient.id} · {patient.department}</small>
                    </div>
                    <span className="patient-status">{patient.admissionStatus}</span>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {showForm ? (
        <div className="reception-modal-backdrop" role="presentation">
          <section className="reception-modal" role="dialog" aria-modal="true" aria-labelledby="register-title">
            <div className="reception-modal__head">
              <div>
                <span>FRONT DESK REGISTRATION</span>
                <h2 id="register-title">Register patient</h2>
              </div>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close registration">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={registerPatient} className="reception-form">
              <label>
                Patient name *
                <input
                  value={form.patientName}
                  onChange={(event) => setForm({ ...form, patientName: event.target.value })}
                  placeholder="Full patient name"
                />
              </label>
              <label>
                Contact number
                <input
                  value={form.contact}
                  onChange={(event) => setForm({ ...form, contact: event.target.value })}
                  placeholder="+1 (555) 000-0000"
                />
              </label>
              <label>
                Department
                <select
                  value={form.department}
                  onChange={(event) => setForm({ ...form, department: event.target.value })}
                >
                  {DEPARTMENTS.map((department) => <option key={department}>{department}</option>)}
                </select>
              </label>
              <label>
                Visit type
                <select
                  value={form.visitType}
                  onChange={(event) => setForm({ ...form, visitType: event.target.value })}
                >
                  <option>Walk-in</option>
                  <option>Scheduled Appointment</option>
                  <option>Emergency</option>
                  <option>Follow-up</option>
                </select>
              </label>
              <label>
                Arrival time
                <input
                  value={form.arrivalTime}
                  onChange={(event) => setForm({ ...form, arrivalTime: event.target.value })}
                  placeholder="10:30 AM"
                />
              </label>
              <label>
                Queue status
                <select
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value })}
                >
                  {STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
              <label className="reception-form-full">
                Appointment information *
                <input
                  value={form.appointmentInfo}
                  onChange={(event) => setForm({ ...form, appointmentInfo: event.target.value })}
                  placeholder="Consultation, doctor, or visit reason"
                />
              </label>
              {notice ? <p className="reception-form-error reception-form-full">{notice}</p> : null}
              <div className="reception-modal-actions reception-form-full">
                <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit">Register arrival</button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}
