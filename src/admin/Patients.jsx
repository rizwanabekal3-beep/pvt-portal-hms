import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Users,
  UserPlus,
  BedDouble,
  CheckCircle2,
  Eye,
  Pencil,
} from "lucide-react";
import { useHospital } from "../context/useHospital";
import { DEPARTMENTS } from "../data/hospitalData";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const ADMISSION_STATUSES = ["New", "Admitted", "Discharged"];

const EMPTY_PATIENT = {
  name: "",
  age: "",
  gender: "Female",
  contact: "",
  assignedDoctor: "",
  department: DEPARTMENTS[0],
  admissionStatus: "New",
  bloodGroup: "O+",
  ward: "",
  notes: "",
};

export default function Patients() {
  const { patients, doctors, metrics, addPatient, updatePatient } = useHospital();

  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | "view" | null
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [formData, setFormData] = useState(EMPTY_PATIENT);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.assignedDoctor.toLowerCase().includes(q) ||
        p.contact.toLowerCase().includes(q);
      const matchesDept = deptFilter === "All" || p.department === deptFilter;
      const matchesStatus = statusFilter === "All" || p.admissionStatus === statusFilter;
      return matchesQuery && matchesDept && matchesStatus;
    });
  }, [patients, query, deptFilter, statusFilter]);

  const openAdd = () => {
    setFormData({
      ...EMPTY_PATIENT,
      assignedDoctor: doctors[0]?.name || "Dr. Aarav Mehta",
    });
    setErrors({});
    setSelectedPatient(null);
    setModalMode("add");
  };

  const openEdit = (patient) => {
    setFormData({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      contact: patient.contact,
      assignedDoctor: patient.assignedDoctor,
      department: patient.department,
      admissionStatus: patient.admissionStatus,
      bloodGroup: patient.bloodGroup || "O+",
      ward: patient.ward || "",
      notes: patient.notes || "",
    });
    setErrors({});
    setSelectedPatient(patient);
    setModalMode("edit");
  };

  const openView = (patient) => {
    setSelectedPatient(patient);
    setModalMode("view");
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedPatient(null);
    setErrors({});
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = "Patient name is required.";
    const ageNum = Number(formData.age);
    if (!formData.age || Number.isNaN(ageNum) || ageNum <= 0 || ageNum > 130) {
      next.age = "Enter a valid age between 1 and 130.";
    }
    if (!formData.contact.trim()) next.contact = "Contact number is required.";
    if (!formData.assignedDoctor.trim()) next.assignedDoctor = "Assigned doctor is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (modalMode === "add") {
      addPatient(formData);
    } else if (modalMode === "edit" && selectedPatient) {
      updatePatient(selectedPatient.id, { ...formData, age: Number(formData.age) });
    }
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">PATIENT RECORDS &amp; ADMISSIONS</span>
          <h1>Patients Management</h1>
          <p>Register patients, view medical profiles, assign physicians, and manage admissions.</p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn-primary" onClick={openAdd}>
            <Plus size={17} aria-hidden="true" />
            Register Patient
          </button>
        </div>
      </div>

      <div className="summary-grid summary-grid--4">
        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Registered Patients</span>
            <span className="summary-card__icon">
              <Users size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.patients.total}</div>
          <div className="summary-card__status">Active hospital registry</div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">New Patients</span>
            <span className="summary-card__icon">
              <UserPlus size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.patients.newPatients}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--teal" aria-hidden="true" />
            Awaiting triage/consultation
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Currently Admitted</span>
            <span className="summary-card__icon">
              <BedDouble size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.patients.admitted}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--orange" aria-hidden="true" />
            Inpatient ward care
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Discharged Patients</span>
            <span className="summary-card__icon">
              <CheckCircle2 size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.patients.discharged}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            Cleared for outpatient follow-up
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="Patients list">
        <div className="panel-toolbar">
          <search className="filter-bar">
            <div className="search-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search patient ID, name, doctor, phone..."
                aria-label="Search patients"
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
              aria-label="Filter by admission status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {ADMISSION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </search>
        </div>

        <div tabIndex={0} role="region" aria-label="Patients directory table" className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Patient Name</th>
                <th>Age / Gender</th>
                <th>Contact Number</th>
                <th>Assigned Doctor</th>
                <th>Department</th>
                <th>Admission Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="cell-title">{p.id}</span>
                    </td>
                    <td data-label="Patient Name">
                      <span className="cell-title">{p.name}</span>
                      <span className="cell-sub">{p.ward || "OPD"}</span>
                    </td>
                    <td data-label="Age / Gender">
                      {p.age} yrs · {p.gender}
                    </td>
                    <td data-label="Contact">{p.contact}</td>
                    <td data-label="Assigned Doctor">{p.assignedDoctor}</td>
                    <td data-label="Department">{p.department}</td>
                    <td data-label="Admission Status">
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <StatusBadge status={p.admissionStatus} />
                        <select
                          className="inline-select"
                          aria-label={`Change admission status for ${p.name}`}
                          value={p.admissionStatus}
                          onChange={(e) =>
                            updatePatient(p.id, { admissionStatus: e.target.value })
                          }
                        >
                          {ADMISSION_STATUSES.map((s) => (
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
                          title="View patient profile"
                          aria-label={`View profile for ${p.name}`}
                          onClick={() => openView(p)}
                        >
                          <Eye size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit patient"
                          aria-label={`Edit ${p.name}`}
                          onClick={() => openEdit(p)}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="empty-state">
                    No patients match your search or filter criteria.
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
        title={modalMode === "add" ? "Register New Patient" : `Edit ${selectedPatient?.name}`}
        subtitle="Capture patient demographics, attending doctor, and admission state."
        size="lg"
      >
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="pat-name">Patient Name *</label>
              <input
                id="pat-name"
                type="text"
                placeholder="e.g., Maya Lin"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={errors.name ? "is-invalid" : ""}
                required
              />
              {errors.name ? <span className="field-error">{errors.name}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="pat-age">Age *</label>
              <input
                id="pat-age"
                type="number"
                min={1}
                max={130}
                placeholder="e.g., 42"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className={errors.age ? "is-invalid" : ""}
                required
              />
              {errors.age ? <span className="field-error">{errors.age}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="pat-gender">Gender</label>
              <select
                id="pat-gender"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="pat-contact">Contact Number *</label>
              <input
                id="pat-contact"
                type="tel"
                placeholder="+1 (555) 601-1100"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                className={errors.contact ? "is-invalid" : ""}
                required
              />
              {errors.contact ? <span className="field-error">{errors.contact}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="pat-dept">Department</label>
              <select
                id="pat-dept"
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
              <label htmlFor="pat-doc">Assigned Doctor *</label>
              <select
                id="pat-doc"
                value={formData.assignedDoctor}
                onChange={(e) => setFormData({ ...formData, assignedDoctor: e.target.value })}
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="pat-status">Admission Status</label>
              <select
                id="pat-status"
                value={formData.admissionStatus}
                onChange={(e) => setFormData({ ...formData, admissionStatus: e.target.value })}
              >
                {ADMISSION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="pat-blood">Blood Group</label>
              <select
                id="pat-blood"
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
              >
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="pat-ward">Assigned Ward / Bed</label>
            <input
              id="pat-ward"
              type="text"
              placeholder="e.g., ICU Bed 4 or Outpatient"
              value={formData.ward}
              onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="pat-notes">Medical Notes</label>
            <textarea
              id="pat-notes"
              placeholder="Primary diagnosis, allergies, or care notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {modalMode === "add" ? "Register Patient" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={modalMode === "view" && Boolean(selectedPatient)}
        onClose={closeModal}
        title={selectedPatient?.name || "Patient Profile"}
        subtitle={`${selectedPatient?.id || ""} · ${selectedPatient?.department || ""}`}
      >
        {selectedPatient ? (
          <div>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-item__label">Admission Status</span>
                <span className="detail-item__value">
                  <StatusBadge status={selectedPatient.admissionStatus} />
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Age / Gender</span>
                <span className="detail-item__value">
                  {selectedPatient.age} years · {selectedPatient.gender}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Contact Number</span>
                <span className="detail-item__value">{selectedPatient.contact}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Blood Group</span>
                <span className="detail-item__value">{selectedPatient.bloodGroup || "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Assigned Doctor</span>
                <span className="detail-item__value">{selectedPatient.assignedDoctor}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Ward / Bed</span>
                <span className="detail-item__value">{selectedPatient.ward || "OPD"}</span>
              </div>
              <div className="detail-item detail-item--full">
                <span className="detail-item__label">Clinical Notes</span>
                <span className="detail-item__value">
                  {selectedPatient.notes || "No clinical remarks recorded."}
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
                onClick={() => openEdit(selectedPatient)}
              >
                Edit Patient
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
