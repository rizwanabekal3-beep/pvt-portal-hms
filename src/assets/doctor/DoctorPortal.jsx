import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "./doctor.css";

const appointments = [
  { time: "09:00 AM", name: "Olivia Bennett", detail: "Follow-up · Cardiology", initials: "OB", tone: "mint" },
  { time: "10:30 AM", name: "Ethan Parker", detail: "Consultation · General", initials: "EP", tone: "blue" },
  { time: "11:15 AM", name: "Mia Thompson", detail: "Annual checkup · General", initials: "MT", tone: "peach" },
  { time: "01:00 PM", name: "Noah Williams", detail: "Follow-up · Cardiology", initials: "NW", tone: "lavender" },
];

const patients = [
  { name: "Olivia Bennett", id: "PT-2048", condition: "Hypertension", date: "Today, 9:00 AM", initials: "OB", tone: "mint" },
  { name: "Ethan Parker", id: "PT-1936", condition: "Seasonal allergy", date: "Today, 10:30 AM", initials: "EP", tone: "blue" },
  { name: "Mia Thompson", id: "PT-1872", condition: "Routine checkup", date: "Today, 11:15 AM", initials: "MT", tone: "peach" },
  { name: "Noah Williams", id: "PT-1754", condition: "Blood pressure review", date: "Today, 1:00 PM", initials: "NW", tone: "lavender" },
];

const prescriptions = [
  { patient: "Olivia Bennett", medication: "Atenolol", dosage: "25 mg · Once daily", updated: "Today", status: "Active" },
  { patient: "Ethan Parker", medication: "Cetirizine", dosage: "10 mg · As needed", updated: "Dec 09, 2026", status: "Active" },
  { patient: "Noah Williams", medication: "Lisinopril", dosage: "10 mg · Once daily", updated: "Dec 08, 2026", status: "Renewal due" },
];

function DoctorPortal() {
  const location = useLocation();
  const [query, setQuery] = useState("");
  const [isOnDuty, setIsOnDuty] = useState(true);
  const [appointmentAlerts, setAppointmentAlerts] = useState(true);
  const [reportAlerts, setReportAlerts] = useState(true);
  const pageId = location.pathname.replace(/\/+$/, "").split("/").pop();
  const pageTitles = {
    doctor: "Overview",
    appointments: "Appointments",
    patients: "My patients",
    profile: "My profile",
    prescriptions: "Prescriptions",
    settings: "Settings",
  };
  const currentPage = pageTitles[pageId] ? pageId : "doctor";
  const pageTitle = pageTitles[currentPage];
  const pageDescriptions = {
    appointments: "Manage your schedule and upcoming patient visits.",
    patients: "Review and search your patient list.",
    profile: "Your professional details and contact information.",
    prescriptions: "Review recent medication plans for your patients.",
    settings: "Manage your dashboard preferences.",
  };
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const filteredPatients = patients.filter((patient) =>
    `${patient.name} ${patient.id} ${patient.condition}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  return (
    <div className="doctor-page">
      <aside className="doctor-sidebar">
        <Link className="doctor-brand" to="/" aria-label="MediCare home">
          <span className="doctor-brand-icon">✚</span>
          <span>
            <strong>MediCare</strong>
            <small>DOCTOR WORKSPACE</small>
          </span>
        </Link>

        <div className="doctor-nav-label">WORKSPACE</div>
        <nav className="doctor-nav" aria-label="Doctor workspace">
          <NavLink to="/doctor" end><span>▦</span> Overview</NavLink>
          <NavLink to="/doctor/appointments"><span>▣</span> Appointments <b>4</b></NavLink>
          <NavLink to="/doctor/patients"><span>♙</span> My patients</NavLink>
          <NavLink to="/doctor/profile"><span>♧</span> My profile</NavLink>
          <NavLink to="/doctor/prescriptions"><span>▤</span> Prescriptions</NavLink>
          <NavLink to="/doctor/settings"><span>⚙</span> Settings</NavLink>
        </nav>

        <div className="sidebar-help">
          <div className="help-icon">✦</div>
          <strong>Need a hand?</strong>
          <p>Our hospital support team is here to help.</p>
          <a href="mailto:support@medicare.com">Contact support <span>→</span></a>
        </div>

        <Link className="sidebar-signout" to="/">← <span>Back to sign in</span></Link>
      </aside>

      <main className="doctor-main">
        <header className="doctor-topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{pageTitle}</strong></div>
          <div className="doctor-top-actions">
            <span className="today-label">{today}</span>
            <button
              className={`duty-toggle ${isOnDuty ? "on-duty" : "off-duty"}`}
              type="button"
              onClick={() => setIsOnDuty((current) => !current)}
              aria-pressed={isOnDuty}
            >
              <i /> {isOnDuty ? "On duty" : "Off duty"}
            </button>
            <button className="notification-button" type="button" aria-label="Notifications">
              ♧<i />
            </button>
            <Link className="doctor-profile" to="/doctor/profile" aria-label="View doctor profile">
              <span className="profile-avatar">JD</span>
              <span><strong>Dr. James Davis</strong><small>Cardiologist</small></span>
              <span className="profile-caret">⌄</span>
            </Link>
          </div>
        </header>

        <div className="doctor-content">
          {currentPage === "doctor" ? (
            <section className="doctor-welcome">
              <div>
                <div className="welcome-tag">YOUR MEDICAL WORKSPACE</div>
                <h1>Good morning, Dr. Davis <span>☀</span></h1>
                <p>Here’s what’s happening with your patients today.</p>
              </div>
              <Link className="schedule-button" to="/doctor/appointments"><span>＋</span> View schedule</Link>
            </section>
          ) : (
            <section className="subpage-heading">
              <div className="welcome-tag">DOCTOR WORKSPACE</div>
              <h1>{pageTitle}</h1>
              <p>{pageDescriptions[currentPage]}</p>
            </section>
          )}

          {currentPage === "doctor" && <section className="doctor-stats" aria-label="Today's summary">
            <article className="stat-card">
              <div className="stat-top"><span>Appointments today</span><span className="stat-icon mint">▣</span></div>
              <strong>12</strong><small><b className="positive">+2</b> compared to yesterday</small>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Active patients</span><span className="stat-icon blue">♙</span></div>
              <strong>248</strong><small><b className="positive">+8</b> this month</small>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Pending reports</span><span className="stat-icon peach">▤</span></div>
              <strong>3</strong><small>Require your review</small>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Patient satisfaction</span><span className="stat-icon lavender">♡</span></div>
              <strong>98<span className="stat-percent">%</span></strong><small><b className="positive">+1.4%</b> this quarter</small>
            </article>
          </section>
          }

          {(currentPage === "doctor" || currentPage === "appointments") && <section className={`doctor-panels ${currentPage === "appointments" ? "single-panel" : ""}`}>
            <article className="panel appointments-panel" id="appointments">
              <div className="panel-heading">
                <div><h2>Today’s appointments</h2><p>You have 4 appointments coming up</p></div>
                {currentPage === "doctor" && <Link to="/doctor/appointments">Full schedule <span>→</span></Link>}
              </div>
              <div className="appointment-list">
                {appointments.map((appointment) => (
                  <div className="appointment-row" key={appointment.name}>
                    <time>{appointment.time}</time>
                    <span className={`patient-avatar ${appointment.tone}`}>{appointment.initials}</span>
                    <div className="appointment-person"><strong>{appointment.name}</strong><span>{appointment.detail}</span></div>
                    <button type="button" aria-label={`More options for ${appointment.name}`}>···</button>
                  </div>
                ))}
              </div>
              <div className="schedule-note"><span>ⓘ</span> Your next appointment starts in <strong>25 minutes</strong></div>
            </article>

            {currentPage === "doctor" && <article className="panel reminders-panel">
              <div className="panel-heading">
                <div><h2>Reminders</h2><p>Items that need your attention</p></div>
                <span className="reminder-count">2</span>
              </div>
              <div className="reminder-item">
                <span className="reminder-symbol report">▤</span>
                <div><strong>Lab reports to review</strong><p>3 reports are awaiting your review</p></div>
                <span className="reminder-arrow">→</span>
              </div>
              <div className="reminder-item">
                <span className="reminder-symbol message">✉</span>
                <div><strong>Patient messages</strong><p>You have 2 unread messages</p></div>
                <span className="reminder-arrow">→</span>
              </div>
              <div className="on-call-card"><span>✚</span><div><strong>You’re on call today</strong><p>On call until 8:00 PM</p></div><i /></div>
            </article>}
          </section>
          }

          {(currentPage === "doctor" || currentPage === "patients") && <section className="panel patients-panel" id="patients">
            <div className="panel-heading patients-heading">
              <div><h2>Recent patients</h2><p>Your latest patient activity</p></div>
              <label className="patient-search">
                <span>⌕</span>
                <input
                  type="search"
                  placeholder="Search patients..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Search patients"
                />
              </label>
            </div>
            <div className="patient-table-wrap">
              <table className="patient-table">
                <thead><tr><th>PATIENT</th><th>PATIENT ID</th><th>CONDITION</th><th>NEXT APPOINTMENT</th><th /></tr></thead>
                <tbody>
                  {filteredPatients.map((patient) => (
                    <tr key={patient.id}>
                      <td><span className={`patient-avatar ${patient.tone}`}>{patient.initials}</span><strong>{patient.name}</strong></td>
                      <td>{patient.id}</td>
                      <td><span className="condition-tag">{patient.condition}</span></td>
                      <td>{patient.date}</td>
                      <td><button className="row-action" type="button" aria-label={`Open ${patient.name}'s record`}>···</button></td>
                    </tr>
                  ))}
                  {filteredPatients.length === 0 && (
                    <tr><td className="no-patients" colSpan="5">No patients match “{query}”.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          }

          {currentPage === "profile" && <section className="panel profile-panel" id="profile">
            <div className="panel-heading profile-heading">
              <div><h2>My profile</h2><p>Your professional details and contact information</p></div>
              <span className={`profile-duty ${isOnDuty ? "on-duty" : "off-duty"}`}><i />{isOnDuty ? "On duty" : "Off duty"}</span>
            </div>
            <div className="profile-details">
              <div className="profile-summary">
                <span className="profile-avatar profile-avatar-large">JD</span>
                <div>
                  <h3>Dr. James Davis</h3>
                  <p>Cardiologist · Department of Cardiology</p>
                  <span className="profile-id">DOCTOR ID · MED-DR-1024</span>
                </div>
              </div>
              <div className="profile-detail-grid">
                <div><span>Email address</span><strong>james.davis@medicare.com</strong></div>
                <div><span>Phone number</span><strong>+1 (555) 018-4220</strong></div>
                <div><span>Medical license</span><strong>MD-458219</strong></div>
                <div><span>Office location</span><strong>Cardiology Wing · Room 204</strong></div>
              </div>
            </div>
          </section>
          }

          {currentPage === "prescriptions" && <section className="panel prescriptions-panel" id="prescriptions">
            <div className="panel-heading">
              <div><h2>Prescriptions</h2><p>Recent medication plans for your patients</p></div>
              <span className="prescription-count">{prescriptions.length} recent</span>
            </div>
            <div className="patient-table-wrap">
              <table className="patient-table prescription-table">
                <thead><tr><th>PATIENT</th><th>MEDICATION</th><th>DOSAGE</th><th>LAST UPDATED</th><th>STATUS</th></tr></thead>
                <tbody>
                  {prescriptions.map((prescription) => (
                    <tr key={`${prescription.patient}-${prescription.medication}`}>
                      <td><strong>{prescription.patient}</strong></td>
                      <td>{prescription.medication}</td>
                      <td>{prescription.dosage}</td>
                      <td>{prescription.updated}</td>
                      <td><span className={`prescription-status ${prescription.status === "Active" ? "active" : "due"}`}>{prescription.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          }

          {currentPage === "settings" && <section className="panel settings-panel" id="settings">
            <div className="panel-heading">
              <div><h2>Settings</h2><p>Manage your dashboard preferences</p></div>
            </div>
            <div className="setting-row">
              <div><strong>Appointment reminders</strong><p>Get notified about upcoming appointments</p></div>
              <label className="setting-switch">
                <input type="checkbox" checked={appointmentAlerts} onChange={(event) => setAppointmentAlerts(event.target.checked)} />
                <span />
                <span className="sr-only">Appointment reminders</span>
              </label>
            </div>
            <div className="setting-row">
              <div><strong>Report notifications</strong><p>Get notified when patient reports are ready</p></div>
              <label className="setting-switch">
                <input type="checkbox" checked={reportAlerts} onChange={(event) => setReportAlerts(event.target.checked)} />
                <span />
                <span className="sr-only">Report notifications</span>
              </label>
            </div>
          </section>
          }
          <footer className="doctor-footer">© 2026 MediCare Hospital <span>Care that makes a difference.</span></footer>
        </div>
      </main>
    </div>
  );
}

export default DoctorPortal;
