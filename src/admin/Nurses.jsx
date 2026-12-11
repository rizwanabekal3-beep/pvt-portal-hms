import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  HeartHandshake,
  UserCheck,
  UserX,
  Building2,
  Eye,
  Pencil,
} from "lucide-react";
import { useHospital } from "../context/useHospital";
import { DEPARTMENTS } from "../data/hospitalData";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const NURSE_SHIFTS = [
  "Morning (07:00 – 15:00)",
  "Evening (15:00 – 23:00)",
  "Night (23:00 – 07:00)",
];

const EMPTY_NURSE = {
  name: "",
  department: DEPARTMENTS[0],
  shift: NURSE_SHIFTS[0],
  assignedWard: "",
  dutyStatus: "On Duty",
  phone: "",
  experience: "",
};

export default function Nurses() {
  const { nurses, metrics, addNurse, updateNurse } = useHospital();

  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [dutyFilter, setDutyFilter] = useState("All");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | "view" | null
  const [selectedNurse, setSelectedNurse] = useState(null);
  const [formData, setFormData] = useState(EMPTY_NURSE);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return nurses.filter((n) => {
      const matchesQuery =
        !q ||
        n.id.toLowerCase().includes(q) ||
        n.name.toLowerCase().includes(q) ||
        n.assignedWard.toLowerCase().includes(q);
      const matchesDept = deptFilter === "All" || n.department === deptFilter;
      const matchesDuty = dutyFilter === "All" || n.dutyStatus === dutyFilter;
      return matchesQuery && matchesDept && matchesDuty;
    });
  }, [nurses, query, deptFilter, dutyFilter]);

  const openAdd = () => {
    setFormData(EMPTY_NURSE);
    setErrors({});
    setSelectedNurse(null);
    setModalMode("add");
  };

  const openEdit = (nurse) => {
    setFormData({
      name: nurse.name,
      department: nurse.department,
      shift: nurse.shift,
      assignedWard: nurse.assignedWard,
      dutyStatus: nurse.dutyStatus,
      phone: nurse.phone || "",
      experience: nurse.experience || "",
    });
    setErrors({});
    setSelectedNurse(nurse);
    setModalMode("edit");
  };

  const openView = (nurse) => {
    setSelectedNurse(nurse);
    setModalMode("view");
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedNurse(null);
    setErrors({});
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = "Nurse name is required.";
    if (!formData.assignedWard.trim()) next.assignedWard = "Assigned ward is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (modalMode === "add") {
      addNurse(formData);
    } else if (modalMode === "edit" && selectedNurse) {
      updateNurse(selectedNurse.id, formData);
    }
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">NURSING &amp; WARD OPERATIONS</span>
          <h1>Nurses Management</h1>
          <p>Oversee nursing shift rosters, ward assignments, and active duty status.</p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn-primary" onClick={openAdd}>
            <Plus size={17} aria-hidden="true" />
            Add Nurse
          </button>
        </div>
      </div>

      <div className="summary-grid summary-grid--4">
        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Total Nurses</span>
            <span className="summary-card__icon">
              <HeartHandshake size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.nurses.total}</div>
          <div className="summary-card__status">Registered nursing staff</div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Nurses On Duty</span>
            <span className="summary-card__icon">
              <UserCheck size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.nurses.onDuty}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            Currently active in wards
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Nurses Off Duty</span>
            <span className="summary-card__icon">
              <UserX size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.nurses.offDuty}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--red" aria-hidden="true" />
            Between shifts / rest
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Assigned Nurses</span>
            <span className="summary-card__icon">
              <Building2 size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.nurses.assigned}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            Allocated to dedicated wards
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="Nursing roster">
        <div className="panel-toolbar">
          <search className="filter-bar">
            <div className="search-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search nurse ID, name, ward..."
                aria-label="Search nurses"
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
              aria-label="Filter by duty status"
              value={dutyFilter}
              onChange={(e) => setDutyFilter(e.target.value)}
            >
              <option value="All">All Duty Status</option>
              <option value="On Duty">On Duty</option>
              <option value="Off Duty">Off Duty</option>
            </select>
          </search>
        </div>

        <div tabIndex={0} role="region" aria-label="Nurses table" className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nurse ID</th>
                <th>Nurse Name</th>
                <th>Department</th>
                <th>Shift</th>
                <th>Assigned Ward</th>
                <th>Duty Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <span className="cell-title">{n.id}</span>
                    </td>
                    <td data-label="Nurse Name">
                      <span className="cell-title">{n.name}</span>
                      <span className="cell-sub">{n.phone || "Extension Desk"}</span>
                    </td>
                    <td data-label="Department">{n.department}</td>
                    <td data-label="Shift">{n.shift}</td>
                    <td data-label="Assigned Ward">{n.assignedWard}</td>
                    <td data-label="Duty Status">
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <StatusBadge status={n.dutyStatus} />
                        <select
                          className="inline-select"
                          aria-label={`Change duty status for ${n.name}`}
                          value={n.dutyStatus}
                          onChange={(e) => updateNurse(n.id, { dutyStatus: e.target.value })}
                        >
                          <option value="On Duty">On Duty</option>
                          <option value="Off Duty">Off Duty</option>
                        </select>
                      </div>
                    </td>
                    <td data-label="Actions">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View nurse details"
                          aria-label={`View ${n.name}`}
                          onClick={() => openView(n)}
                        >
                          <Eye size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit nurse"
                          aria-label={`Edit ${n.name}`}
                          onClick={() => openEdit(n)}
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
                    No nurses match your search or filter criteria.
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
        title={modalMode === "add" ? "Add Nurse to Roster" : `Edit ${selectedNurse?.name}`}
        subtitle="Configure shift timing, department, and ward assignment."
      >
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="nur-name">Nurse Name *</label>
              <input
                id="nur-name"
                type="text"
                placeholder="e.g., Nurse Clara Jenkins"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={errors.name ? "is-invalid" : ""}
                required
              />
              {errors.name ? <span className="field-error">{errors.name}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="nur-dept">Department</label>
              <select
                id="nur-dept"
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
              <label htmlFor="nur-shift">Shift</label>
              <select
                id="nur-shift"
                value={formData.shift}
                onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
              >
                {NURSE_SHIFTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="nur-ward">Assigned Ward *</label>
              <input
                id="nur-ward"
                type="text"
                placeholder="e.g., Cardiology ICU"
                value={formData.assignedWard}
                onChange={(e) => setFormData({ ...formData, assignedWard: e.target.value })}
                className={errors.assignedWard ? "is-invalid" : ""}
                required
              />
              {errors.assignedWard ? (
                <span className="field-error">{errors.assignedWard}</span>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="nur-duty">Duty Status</label>
              <select
                id="nur-duty"
                value={formData.dutyStatus}
                onChange={(e) => setFormData({ ...formData, dutyStatus: e.target.value })}
              >
                <option value="On Duty">On Duty</option>
                <option value="Off Duty">Off Duty</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="nur-phone">Phone Number</label>
              <input
                id="nur-phone"
                type="tel"
                placeholder="+1 (555) 702-2200"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="nur-exp">Experience</label>
            <input
              id="nur-exp"
              type="text"
              placeholder="e.g., 7 years"
              value={formData.experience}
              onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {modalMode === "add" ? "Save Nurse" : "Update Nurse"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={modalMode === "view" && Boolean(selectedNurse)}
        onClose={closeModal}
        title={selectedNurse?.name || "Nurse Details"}
        subtitle={`${selectedNurse?.id || ""} · ${selectedNurse?.department || ""}`}
      >
        {selectedNurse ? (
          <div>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-item__label">Duty Status</span>
                <span className="detail-item__value">
                  <StatusBadge status={selectedNurse.dutyStatus} />
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Ward Assignment</span>
                <span className="detail-item__value">{selectedNurse.assignedWard}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Shift</span>
                <span className="detail-item__value">{selectedNurse.shift}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Contact</span>
                <span className="detail-item__value">{selectedNurse.phone || "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Experience</span>
                <span className="detail-item__value">{selectedNurse.experience || "N/A"}</span>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={closeModal}>
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => openEdit(selectedNurse)}
              >
                Edit Nurse
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
