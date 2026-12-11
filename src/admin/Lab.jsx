import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  FlaskConical,
  Clock,
  Activity,
  CheckCircle2,
  Eye,
  Pencil,
} from "lucide-react";
import { useHospital } from "../context/useHospital";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const LAB_STATUSES = ["Pending", "Processing", "Completed"];
const LAB_CATEGORIES = ["Hematology", "Biochemistry", "Radiology", "Microbiology", "Endocrinology"];

const EMPTY_TEST = {
  patientName: "",
  testName: "",
  category: LAB_CATEGORIES[0],
  technician: "",
  date: new Date().toISOString().slice(0, 10),
  status: "Pending",
  priority: "Normal",
  notes: "",
};

export default function Lab() {
  const { labTests, metrics, addLabTest, updateLabTest } = useHospital();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | "view" | null
  const [selectedTest, setSelectedTest] = useState(null);
  const [formData, setFormData] = useState(EMPTY_TEST);
  const [errors, setErrors] = useState({});

  const filteredTests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return labTests.filter((t) => {
      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.patientName.toLowerCase().includes(q) ||
        t.testName.toLowerCase().includes(q) ||
        t.technician.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || t.status === statusFilter;
      const matchesCategory = categoryFilter === "All" || t.category === categoryFilter;
      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [labTests, query, statusFilter, categoryFilter]);

  const openAdd = () => {
    setFormData(EMPTY_TEST);
    setErrors({});
    setSelectedTest(null);
    setModalMode("add");
  };

  const openEdit = (test) => {
    setFormData({
      patientName: test.patientName,
      testName: test.testName,
      category: test.category || LAB_CATEGORIES[0],
      technician: test.technician,
      date: test.date,
      status: test.status,
      priority: test.priority || "Normal",
      notes: test.notes || "",
    });
    setErrors({});
    setSelectedTest(test);
    setModalMode("edit");
  };

  const openView = (test) => {
    setSelectedTest(test);
    setModalMode("view");
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedTest(null);
    setErrors({});
  };

  const validate = () => {
    const next = {};
    if (!formData.patientName.trim()) next.patientName = "Patient name is required.";
    if (!formData.testName.trim()) next.testName = "Test name is required.";
    if (!formData.technician.trim()) next.technician = "Assigned technician is required.";
    if (!formData.date) next.date = "Test date is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (modalMode === "add") {
      addLabTest(formData);
    } else if (modalMode === "edit" && selectedTest) {
      updateLabTest(selectedTest.id, formData);
    }
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">DIAGNOSTICS &amp; PATHOLOGY</span>
          <h1>Laboratory Management</h1>
          <p>Monitor diagnostic test requests, technician assignments, and processing status.</p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn-primary" onClick={openAdd}>
            <Plus size={17} aria-hidden="true" />
            Order Lab Test
          </button>
        </div>
      </div>

      <div className="summary-grid summary-grid--4">
        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Total Tests</span>
            <span className="summary-card__icon">
              <FlaskConical size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.lab.total}</div>
          <div className="summary-card__status">All diagnostic orders</div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Pending Tests</span>
            <span className="summary-card__icon">
              <Clock size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.lab.pending}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--orange" aria-hidden="true" />
            Awaiting sample/scan
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Processing Tests</span>
            <span className="summary-card__icon">
              <Activity size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.lab.processing}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--orange" aria-hidden="true" />
            In laboratory analysis
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Completed Tests</span>
            <span className="summary-card__icon">
              <CheckCircle2 size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.lab.completed}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            Reports verified
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="Laboratory tests queue">
        <div className="panel-toolbar">
          <search className="filter-bar">
            <div className="search-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search test ID, patient, test name, technician..."
                aria-label="Search laboratory tests"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              aria-label="Filter by test status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {LAB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              aria-label="Filter by test category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {LAB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </search>
        </div>

        <div tabIndex={0} role="region" aria-label="Laboratory tests table" className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Test ID</th>
                <th>Patient Name</th>
                <th>Test Name</th>
                <th>Assigned Technician</th>
                <th>Test Date</th>
                <th>Test Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTests.length > 0 ? (
                filteredTests.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span className="cell-title">{t.id}</span>
                      {t.priority === "Urgent" ? (
                        <span className="cell-sub" style={{ color: "#b45309", fontWeight: 700 }}>
                          STAT / Urgent
                        </span>
                      ) : null}
                    </td>
                    <td data-label="Patient Name">{t.patientName}</td>
                    <td data-label="Test Name">
                      <span className="cell-title">{t.testName}</span>
                      <span className="cell-sub">{t.category}</span>
                    </td>
                    <td data-label="Technician">{t.technician}</td>
                    <td data-label="Test Date">{t.date}</td>
                    <td data-label="Test Status">
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <StatusBadge status={t.status} />
                        <select
                          className="inline-select"
                          aria-label={`Update status for ${t.id}`}
                          value={t.status}
                          onChange={(e) => updateLabTest(t.id, { status: e.target.value })}
                        >
                          {LAB_STATUSES.map((s) => (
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
                          title="View test details"
                          aria-label={`View ${t.id}`}
                          onClick={() => openView(t)}
                        >
                          <Eye size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit test"
                          aria-label={`Edit ${t.id}`}
                          onClick={() => openEdit(t)}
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
                    No laboratory tests match your search or filter.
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
        title={modalMode === "add" ? "Order Laboratory Test" : `Edit Test ${selectedTest?.id}`}
        subtitle="Assign laboratory technician and manage test status."
      >
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="lab-patient">Patient Name *</label>
              <input
                id="lab-patient"
                type="text"
                placeholder="e.g., Maya Lin"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                className={errors.patientName ? "is-invalid" : ""}
                required
              />
              {errors.patientName ? <span className="field-error">{errors.patientName}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="lab-test">Test Name *</label>
              <input
                id="lab-test"
                type="text"
                placeholder="e.g., Complete Blood Count"
                value={formData.testName}
                onChange={(e) => setFormData({ ...formData, testName: e.target.value })}
                className={errors.testName ? "is-invalid" : ""}
                required
              />
              {errors.testName ? <span className="field-error">{errors.testName}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="lab-cat">Category</label>
              <select
                id="lab-cat"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {LAB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="lab-tech">Assigned Lab Technician *</label>
              <input
                id="lab-tech"
                type="text"
                placeholder="e.g., Tech. Riya Sharma"
                value={formData.technician}
                onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
                className={errors.technician ? "is-invalid" : ""}
                required
              />
              {errors.technician ? <span className="field-error">{errors.technician}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="lab-date">Test Date *</label>
              <input
                id="lab-date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="lab-status">Test Status</label>
              <select
                id="lab-status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                {LAB_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="lab-priority">Priority</label>
              <select
                id="lab-priority"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="lab-notes">Clinical Notes</label>
            <textarea
              id="lab-notes"
              placeholder="Sample collection or diagnostic notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {modalMode === "add" ? "Create Test Order" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={modalMode === "view" && Boolean(selectedTest)}
        onClose={closeModal}
        title={`${selectedTest?.id || ""} — ${selectedTest?.testName || ""}`}
        subtitle={`Patient: ${selectedTest?.patientName || ""}`}
      >
        {selectedTest ? (
          <div>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-item__label">Status</span>
                <span className="detail-item__value">
                  <StatusBadge status={selectedTest.status} />
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Priority</span>
                <span className="detail-item__value">{selectedTest.priority}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Category</span>
                <span className="detail-item__value">{selectedTest.category}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Technician</span>
                <span className="detail-item__value">{selectedTest.technician}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Test Date</span>
                <span className="detail-item__value">{selectedTest.date}</span>
              </div>
              <div className="detail-item detail-item--full">
                <span className="detail-item__label">Notes</span>
                <span className="detail-item__value">
                  {selectedTest.notes || "No remarks recorded."}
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
                onClick={() => openEdit(selectedTest)}
              >
                Update Test
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
