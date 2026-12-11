import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Phone,
  Mail,
  Stethoscope,
  UserCheck,
  UserX,
  Clock,
} from "lucide-react";
import { useHospital } from "../context/useHospital";
import { DEPARTMENTS } from "../data/hospitalData";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

function getDoctorAvatarSrc(initials, bgColor = "#0f766e") {
  const safeInitials = encodeURIComponent(initials || "DR");
  const safeBg = encodeURIComponent(bgColor);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="${safeBg}"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="DM Sans, Arial, sans-serif" font-size="28" font-weight="700">${safeInitials}</text></svg>`;
  return `data:image/svg+xml;utf8,${svg}`;
}

const EMPTY_FORM = {
  name: "",
  specialization: "",
  department: DEPARTMENTS[0],
  phone: "",
  email: "",
  availability: "Available",
  dutyStatus: "On Duty",
  experience: "",
  qualification: "",
  room: "",
  schedule: "Mon–Sat, 09:00 AM – 05:00 PM",
};

export default function Doctors() {
  const { doctors, metrics, addDoctor, updateDoctor } = useHospital();

  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | "view" | null
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q) ||
        doc.email.toLowerCase().includes(q);
      const matchesDept = deptFilter === "All" || doc.department === deptFilter;
      const matchesAvail =
        availabilityFilter === "All" || doc.availability === availabilityFilter;
      return matchesQuery && matchesDept && matchesAvail;
    });
  }, [doctors, query, deptFilter, availabilityFilter]);

  const openAddModal = () => {
    setFormData(EMPTY_FORM);
    setErrors({});
    setSelectedDoctor(null);
    setModalMode("add");
  };

  const openEditModal = (doc) => {
    setFormData({
      name: doc.name,
      specialization: doc.specialization,
      department: doc.department,
      phone: doc.phone,
      email: doc.email,
      availability: doc.availability,
      dutyStatus: doc.dutyStatus,
      experience: doc.experience || "",
      qualification: doc.qualification || "",
      room: doc.room || "",
      schedule: doc.schedule || "",
    });
    setErrors({});
    setSelectedDoctor(doc);
    setModalMode("edit");
  };

  const openViewModal = (doc) => {
    setSelectedDoctor(doc);
    setModalMode("view");
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedDoctor(null);
    setErrors({});
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = "Doctor name is required.";
    if (!formData.specialization.trim())
      nextErrors.specialization = "Specialization is required.";
    if (!formData.phone.trim()) nextErrors.phone = "Contact phone is required.";
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = "Enter a valid email address (e.g., name@medicare.org).";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (modalMode === "add") {
      addDoctor(formData);
    } else if (modalMode === "edit" && selectedDoctor) {
      updateDoctor(selectedDoctor.id, formData);
    }
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">MEDICAL STAFF DIRECTORY</span>
          <h1>Doctors Management</h1>
          <p>Manage physician profiles, department assignments, availability, and duty status.</p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn-primary" onClick={openAddModal}>
            <Plus size={17} aria-hidden="true" />
            Add Doctor
          </button>
        </div>
      </div>

      <div className="summary-grid summary-grid--4">
        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Total Doctors</span>
            <span className="summary-card__icon">
              <Stethoscope size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.doctors.total}</div>
          <div className="summary-card__status">Across {DEPARTMENTS.length} hospital departments</div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Available Doctors</span>
            <span className="summary-card__icon">
              <UserCheck size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.doctors.available}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            Ready for consultations
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">On Duty</span>
            <span className="summary-card__icon">
              <Clock size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.doctors.onDuty}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            Active shift coverage
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Unavailable</span>
            <span className="summary-card__icon">
              <UserX size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.doctors.unavailable}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--red" aria-hidden="true" />
            In surgery or off duty
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="Doctors directory">
        <div className="panel-toolbar">
          <search className="filter-bar">
            <div className="search-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search doctor name, specialization, ID..."
                aria-label="Search doctors"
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
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              aria-label="Filter by availability"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
            >
              <option value="All">All Availability</option>
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </search>
        </div>

        <div tabIndex={0} role="region" aria-label="Doctors table" className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Department</th>
                <th>Contact Information</th>
                <th>Availability</th>
                <th>Duty Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <div className="table-cell-primary">
                        <div className="avatar-circle">
                          <img
                            src={getDoctorAvatarSrc(doc.initials, doc.avatarColor)}
                            alt={doc.name}
                          />
                        </div>
                        <div>
                          <span className="cell-title">{doc.name}</span>
                          <span className="cell-sub">{doc.id}</span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Specialization">{doc.specialization}</td>
                    <td data-label="Department">{doc.department}</td>
                    <td data-label="Contact">
                      <span className="cell-sub" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <Phone size={12} aria-hidden="true" /> {doc.phone}
                      </span>
                      <span className="cell-sub" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <Mail size={12} aria-hidden="true" /> {doc.email}
                      </span>
                    </td>
                    <td data-label="Availability">
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <StatusBadge status={doc.availability} />
                        <select
                          className="inline-select"
                          aria-label={`Change availability for ${doc.name}`}
                          value={doc.availability}
                          onChange={(e) =>
                            updateDoctor(doc.id, { availability: e.target.value })
                          }
                        >
                          <option value="Available">Available</option>
                          <option value="Unavailable">Unavailable</option>
                        </select>
                      </div>
                    </td>
                    <td data-label="Duty Status">
                      <StatusBadge status={doc.dutyStatus} />
                    </td>
                    <td data-label="Actions">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View doctor details"
                          aria-label={`View details for ${doc.name}`}
                          onClick={() => openViewModal(doc)}
                        >
                          <Eye size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit doctor"
                          aria-label={`Edit ${doc.name}`}
                          onClick={() => openEditModal(doc)}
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
                    No doctors match your current search or filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Doctor Modal */}
      <Modal
        isOpen={modalMode === "add" || modalMode === "edit"}
        onClose={closeModal}
        title={modalMode === "add" ? "Add New Doctor" : `Edit ${selectedDoctor?.name}`}
        subtitle="Enter physician credentials, department assignment, and shift status."
        size="lg"
      >
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="doc-name">Doctor Name *</label>
              <input
                id="doc-name"
                type="text"
                placeholder="e.g., Dr. Elena Rostova"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={errors.name ? "is-invalid" : ""}
                required
              />
              {errors.name ? <span className="field-error">{errors.name}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="doc-spec">Specialization *</label>
              <input
                id="doc-spec"
                type="text"
                placeholder="e.g., Senior Cardiologist"
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                className={errors.specialization ? "is-invalid" : ""}
                required
              />
              {errors.specialization ? (
                <span className="field-error">{errors.specialization}</span>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="doc-dept">Department</label>
              <select
                id="doc-dept"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="doc-phone">Contact Phone *</label>
              <input
                id="doc-phone"
                type="tel"
                placeholder="+1 (555) 234-8800"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={errors.phone ? "is-invalid" : ""}
                required
              />
              {errors.phone ? <span className="field-error">{errors.phone}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="doc-email">Email Address *</label>
              <input
                id="doc-email"
                type="email"
                placeholder="doctor@medicare.org"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={errors.email ? "is-invalid" : ""}
                required
              />
              {errors.email ? <span className="field-error">{errors.email}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="doc-qual">Qualification</label>
              <input
                id="doc-qual"
                type="text"
                placeholder="e.g., MD, DM"
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="doc-avail">Availability Status</label>
              <select
                id="doc-avail"
                value={formData.availability}
                onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="doc-duty">Duty Status</label>
              <select
                id="doc-duty"
                value={formData.dutyStatus}
                onChange={(e) => setFormData({ ...formData, dutyStatus: e.target.value })}
              >
                <option value="On Duty">On Duty</option>
                <option value="Off Duty">Off Duty</option>
                <option value="In Surgery">In Surgery</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="doc-room">Consultation Room</label>
              <input
                id="doc-room"
                type="text"
                placeholder="e.g., Block A - 204"
                value={formData.room}
                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="doc-exp">Experience</label>
              <input
                id="doc-exp"
                type="text"
                placeholder="e.g., 10 years"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="doc-schedule">Duty Schedule</label>
            <input
              id="doc-schedule"
              type="text"
              value={formData.schedule}
              onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {modalMode === "add" ? "Save Doctor" : "Update Doctor"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Doctor Details Modal */}
      <Modal
        isOpen={modalMode === "view" && Boolean(selectedDoctor)}
        onClose={closeModal}
        title={selectedDoctor?.name || "Doctor Profile"}
        subtitle={`${selectedDoctor?.id} · ${selectedDoctor?.department}`}
      >
        {selectedDoctor ? (
          <div>
            <div className="table-cell-primary" style={{ marginBottom: 18 }}>
              <div className="avatar-circle" style={{ width: 56, height: 56 }}>
                <img
                  src={getDoctorAvatarSrc(selectedDoctor.initials, selectedDoctor.avatarColor)}
                  alt={selectedDoctor.name}
                />
              </div>
              <div>
                <span className="cell-title" style={{ fontSize: 17 }}>
                  {selectedDoctor.name}
                </span>
                <span className="cell-sub">{selectedDoctor.specialization}</span>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-item__label">Availability</span>
                <span className="detail-item__value">
                  <StatusBadge status={selectedDoctor.availability} />
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Duty Status</span>
                <span className="detail-item__value">
                  <StatusBadge status={selectedDoctor.dutyStatus} />
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Phone</span>
                <span className="detail-item__value">{selectedDoctor.phone}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Email</span>
                <span className="detail-item__value">{selectedDoctor.email}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Qualification</span>
                <span className="detail-item__value">
                  {selectedDoctor.qualification || "MD"}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Experience</span>
                <span className="detail-item__value">
                  {selectedDoctor.experience || "N/A"}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Room</span>
                <span className="detail-item__value">{selectedDoctor.room || "TBD"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Schedule</span>
                <span className="detail-item__value">
                  {selectedDoctor.schedule || "Standard Shift"}
                </span>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={closeModal}>
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => openEditModal(selectedDoctor)}
              >
                Edit Profile
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
