import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  ClipboardList,
  Clock,
  UserCheck,
  CheckCircle2,
  Eye,
  Pencil,
} from "lucide-react";
import { useHospital } from "../context/useHospital";
import { DEPARTMENTS } from "../data/hospitalData";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const RECEPTION_STATUSES = ["New", "Waiting", "Checked-in", "Completed"];

const EMPTY_RECEPTION = {
  patientName: "",
  appointmentInfo: "",
  arrivalTime: "09:00 AM",
  department: DEPARTMENTS[0],
  status: "New",
  contact: "",
  visitType: "Scheduled Appointment",
};

export default function Reception() {
  const { receptions, metrics, addReception, updateReception } = useHospital();

  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | "view" | null
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [formData, setFormData] = useState(EMPTY_RECEPTION);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return receptions.filter((r) => {
      const matchesQuery =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.patientName.toLowerCase().includes(q) ||
        r.appointmentInfo.toLowerCase().includes(q);
      const matchesDept = deptFilter === "All" || r.department === deptFilter;
      const matchesStatus = statusFilter === "All" || r.status === statusFilter;
      return matchesQuery && matchesDept && matchesStatus;
    });
  }, [receptions, query, deptFilter, statusFilter]);

  const openAdd = () => {
    setFormData({
      ...EMPTY_RECEPTION,
      arrivalTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
    setErrors({});
    setSelectedEntry(null);
    setModalMode("add");
  };

  const openEdit = (entry) => {
    setFormData({
      patientName: entry.patientName,
      appointmentInfo: entry.appointmentInfo,
      arrivalTime: entry.arrivalTime,
      department: entry.department,
      status: entry.status,
      contact: entry.contact || "",
      visitType: entry.visitType || "Scheduled Appointment",
    });
    setErrors({});
    setSelectedEntry(entry);
    setModalMode("edit");
  };

  const openView = (entry) => {
    setSelectedEntry(entry);
    setModalMode("view");
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedEntry(null);
    setErrors({});
  };

  const validate = () => {
    const next = {};
    if (!formData.patientName.trim()) next.patientName = "Patient name is required.";
    if (!formData.appointmentInfo.trim())
      next.appointmentInfo = "Appointment information is required.";
    if (!formData.arrivalTime.trim()) next.arrivalTime = "Arrival time is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (modalMode === "add") {
      addReception(formData);
    } else if (modalMode === "edit" && selectedEntry) {
      updateReception(selectedEntry.id, formData);
    }
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">FRONT DESK &amp; REGISTRATION</span>
          <h1>Reception Management</h1>
          <p>Coordinate patient check-ins, walk-in registrations, and waiting room queues.</p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn-primary" onClick={openAdd}>
            <Plus size={17} aria-hidden="true" />
            New Registration
          </button>
        </div>
      </div>

      <div className="summary-grid summary-grid--4">
        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">New Registrations</span>
            <span className="summary-card__icon">
              <ClipboardList size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.reception.newRegistrations}</div>
          <div className="summary-card__status">Pending desk verification</div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Waiting Patients</span>
            <span className="summary-card__icon">
              <Clock size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.reception.waiting}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--orange" aria-hidden="true" />
            In reception lounge
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Checked-in Patients</span>
            <span className="summary-card__icon">
              <UserCheck size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.reception.checkedIn}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--teal" aria-hidden="true" />
            Sent to departments
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Completed</span>
            <span className="summary-card__icon">
              <CheckCircle2 size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.reception.completed}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            Finished visits today
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="Reception registrations">
        <div className="panel-toolbar">
          <search className="filter-bar">
            <div className="search-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search registration ID, patient, appointment..."
                aria-label="Search reception bookings"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              aria-label="Filter by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              aria-label="Filter by reception status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {RECEPTION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </search>
        </div>

        <div tabIndex={0} role="region" aria-label="Reception queue table" className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Registration ID</th>
                <th>Patient Name</th>
                <th>Appointment Information</th>
                <th>Arrival Time</th>
                <th>Assigned Department</th>
                <th>Reception Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="cell-title">{r.id}</span>
                      <span className="cell-sub">{r.visitType}</span>
                    </td>
                    <td data-label="Patient Name">
                      <span className="cell-title">{r.patientName}</span>
                      <span className="cell-sub">{r.contact || "Desk Entry"}</span>
                    </td>
                    <td data-label="Appointment Info">{r.appointmentInfo}</td>
                    <td data-label="Arrival Time">{r.arrivalTime}</td>
                    <td data-label="Department">{r.department}</td>
                    <td data-label="Status">
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <StatusBadge status={r.status} />
                        <select
                          className="inline-select"
                          aria-label={`Change reception status for ${r.id}`}
                          value={r.status}
                          onChange={(e) => updateReception(r.id, { status: e.target.value })}
                        >
                          {RECEPTION_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td data-label="Actions">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View registration"
                          aria-label={`View ${r.id}`}
                          onClick={() => openView(r)}
                        >
                          <Eye size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit registration"
                          aria-label={`Edit ${r.id}`}
                          onClick={() => openEdit(r)}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="empty-state">
                    No reception records match your current search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        isOpen={modalMode === "add" || modalMode === "edit"}
        onClose={closeModal}
        title={
          modalMode === "add"
            ? "New Reception Registration"
            : `Edit Registration ${selectedEntry?.id}`
        }
        subtitle="Log patient arrival, department routing, and appointment details."
      >
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="rec-patient">Patient Name *</label>
              <input
                id="rec-patient"
                type="text"
                placeholder="e.g., Zara Ahmed"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                className={errors.patientName ? "is-invalid" : ""}
                required
              />
              {errors.patientName ? <span className="field-error">{errors.patientName}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="rec-contact">Contact Number</label>
              <input
                id="rec-contact"
                type="tel"
                placeholder="+1 (555) 601-1100"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="rec-dept">Assigned Department</label>
              <select
                id="rec-dept"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="rec-arrival">Arrival Time *</label>
              <input
                id="rec-arrival"
                type="text"
                placeholder="e.g., 10:30 AM"
                value={formData.arrivalTime}
                onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
                className={errors.arrivalTime ? "is-invalid" : ""}
                required
              />
              {errors.arrivalTime ? <span className="field-error">{errors.arrivalTime}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="rec-type">Visit Type</label>
              <select
                id="rec-type"
                value={formData.visitType}
                onChange={(e) => setFormData({ ...formData, visitType: e.target.value })}
              >
                <option value="Scheduled Appointment">Scheduled Appointment</option>
                <option value="New Registration">New Registration</option>
                <option value="Walk-in">Walk-in</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="rec-status">Reception Status</label>
              <select
                id="rec-status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                {RECEPTION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="rec-info">Appointment Information *</label>
            <input
              id="rec-info"
              type="text"
              placeholder="e.g., Consultation · Dr. Priya Nair (12:30 PM)"
              value={formData.appointmentInfo}
              onChange={(e) => setFormData({ ...formData, appointmentInfo: e.target.value })}
              className={errors.appointmentInfo ? "is-invalid" : ""}
              required
            />
            {errors.appointmentInfo ? (
              <span className="field-error">{errors.appointmentInfo}</span>
            ) : null}
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {modalMode === "add" ? "Register Arrival" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={modalMode === "view" && Boolean(selectedEntry)}
        onClose={closeModal}
        title={`Registration ${selectedEntry?.id || ""}`}
        subtitle={selectedEntry?.patientName || ""}
      >
        {selectedEntry ? (
          <div>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-item__label">Status</span>
                <span className="detail-item__value">
                  <StatusBadge status={selectedEntry.status} />
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Visit Type</span>
                <span className="detail-item__value">{selectedEntry.visitType}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Department</span>
                <span className="detail-item__value">{selectedEntry.department}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Arrival Time</span>
                <span className="detail-item__value">{selectedEntry.arrivalTime}</span>
              </div>
              <div className="detail-item detail-item--full">
                <span className="detail-item__label">Appointment Info</span>
                <span className="detail-item__value">{selectedEntry.appointmentInfo}</span>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={closeModal}>
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => openEdit(selectedEntry)}
              >
                Edit Entry
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
