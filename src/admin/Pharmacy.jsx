import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pill,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ClipboardList,
  Pencil,
  PackagePlus,
} from "lucide-react";
import { useHospital } from "../context/useHospital";
import { getMedicineStockStatus } from "../data/hospitalData";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const MEDICINE_CATEGORIES = [
  "Antibiotic",
  "Cardiovascular",
  "Analgesic",
  "Endocrine",
  "Respiratory",
  "Emergency",
  "Gastrointestinal",
];

const EMPTY_MED = {
  name: "",
  category: MEDICINE_CATEGORIES[0],
  quantity: 100,
  unit: "Tablets",
  expiryDate: "2027-12-31",
  supplier: "",
  reorderLevel: 50,
};

export default function Pharmacy() {
  const {
    medicines,
    pharmacyOrders,
    metrics,
    addMedicine,
    updateMedicine,
    updatePharmacyOrderStatus,
  } = useHospital();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | "stock" | null
  const [selectedMed, setSelectedMed] = useState(null);
  const [formData, setFormData] = useState(EMPTY_MED);
  const [stockQty, setStockQty] = useState(0);
  const [errors, setErrors] = useState({});

  const filteredMedicines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      const status = getMedicineStockStatus(m.quantity, m.reorderLevel);
      const matchesQuery =
        !q ||
        m.id.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      const matchesCat = categoryFilter === "All" || m.category === categoryFilter;
      const matchesStock = stockFilter === "All" || status === stockFilter;
      return matchesQuery && matchesCat && matchesStock;
    });
  }, [medicines, query, categoryFilter, stockFilter]);

  const openAdd = () => {
    setFormData(EMPTY_MED);
    setErrors({});
    setSelectedMed(null);
    setModalMode("add");
  };

  const openEdit = (med) => {
    setFormData({
      name: med.name,
      category: med.category,
      quantity: med.quantity,
      unit: med.unit || "Tablets",
      expiryDate: med.expiryDate,
      supplier: med.supplier || "",
      reorderLevel: med.reorderLevel || 50,
    });
    setErrors({});
    setSelectedMed(med);
    setModalMode("edit");
  };

  const openStockModal = (med) => {
    setSelectedMed(med);
    setStockQty(med.quantity);
    setErrors({});
    setModalMode("stock");
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedMed(null);
    setErrors({});
  };

  const validateMed = () => {
    const next = {};
    if (!formData.name.trim()) next.name = "Medicine name is required.";
    if (Number(formData.quantity) < 0 || Number.isNaN(Number(formData.quantity))) {
      next.quantity = "Quantity must be 0 or greater.";
    }
    if (!formData.expiryDate) next.expiryDate = "Expiry date is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSaveMed = (e) => {
    e.preventDefault();
    if (!validateMed()) return;
    if (modalMode === "add") {
      addMedicine(formData);
    } else if (modalMode === "edit" && selectedMed) {
      updateMedicine(selectedMed.id, formData);
    }
    closeModal();
  };

  const handleUpdateStock = (e) => {
    e.preventDefault();
    if (Number(stockQty) < 0 || Number.isNaN(Number(stockQty))) {
      setErrors({ stockQty: "Quantity must be 0 or greater." });
      return;
    }
    if (selectedMed) {
      updateMedicine(selectedMed.id, { quantity: Number(stockQty) });
    }
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">INVENTORY &amp; DISPENSARY</span>
          <h1>Pharmacy Management</h1>
          <p>Track medicine inventory, expiry dates, stock alerts, and pending restock orders.</p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn-primary" onClick={openAdd}>
            <Plus size={17} aria-hidden="true" />
            Add Medicine
          </button>
        </div>
      </div>

      <div className="summary-grid summary-grid--5">
        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Total Medicines</span>
            <span className="summary-card__icon">
              <Pill size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.pharmacy.total}</div>
          <div className="summary-card__status">Registered formulations</div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Available</span>
            <span className="summary-card__icon">
              <CheckCircle2 size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.pharmacy.available}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            Healthy stock levels
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Low-Stock</span>
            <span className="summary-card__icon">
              <AlertTriangle size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.pharmacy.lowStock}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--orange" aria-hidden="true" />
            Below reorder threshold
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Out-of-Stock</span>
            <span className="summary-card__icon">
              <XCircle size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.pharmacy.outOfStock}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--red" aria-hidden="true" />
            Immediate restock needed
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Pending Orders</span>
            <span className="summary-card__icon">
              <ClipboardList size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{metrics.pharmacy.pendingOrders}</div>
          <div className="summary-card__status">
            <span className="status-dot status-dot--orange" aria-hidden="true" />
            Awaiting fulfillment
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="Pharmacy inventory">
        <div className="panel-toolbar">
          <search className="filter-bar">
            <div className="search-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search medicine ID, name, category..."
                aria-label="Search medicines"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              aria-label="Filter by medicine category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {MEDICINE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              aria-label="Filter by stock status"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
            >
              <option value="All">All Stock Status</option>
              <option value="Available">Available</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </search>
        </div>

        <div tabIndex={0} role="region" aria-label="Medicines inventory table" className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Medicine ID</th>
                <th>Medicine Name</th>
                <th>Category</th>
                <th>Available Quantity</th>
                <th>Expiry Date</th>
                <th>Stock Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.length > 0 ? (
                filteredMedicines.map((med) => {
                  const status = getMedicineStockStatus(med.quantity, med.reorderLevel);
                  return (
                    <tr key={med.id}>
                      <td>
                        <span className="cell-title">{med.id}</span>
                      </td>
                      <td data-label="Medicine Name">
                        <span className="cell-title">{med.name}</span>
                        <span className="cell-sub">{med.supplier || "Hospital Central Supply"}</span>
                      </td>
                      <td data-label="Category">{med.category}</td>
                      <td data-label="Quantity">
                        <strong>{med.quantity}</strong> {med.unit}
                      </td>
                      <td data-label="Expiry Date">{med.expiryDate}</td>
                      <td data-label="Stock Status">
                        <StatusBadge status={status} />
                      </td>
                      <td data-label="Actions">
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ minHeight: 32, padding: "4px 10px", fontSize: 12 }}
                            onClick={() => openStockModal(med)}
                          >
                            <PackagePlus size={14} aria-hidden="true" />
                            Stock
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Edit medicine"
                            aria-label={`Edit ${med.name}`}
                            onClick={() => openEdit(med)}
                          >
                            <Pencil size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="empty-state">
                    No medicines match your search or filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel-card" aria-label="Pending pharmacy orders">
        <div className="panel-toolbar">
          <div>
            <h2 style={{ fontSize: 17, margin: 0 }}>Department Medicine Orders</h2>
            <p style={{ fontSize: 12.5, color: "var(--mc-muted)", marginTop: 2 }}>
              Approve or mark incoming pharmacy supply orders as fulfilled.
            </p>
          </div>
        </div>

        <div tabIndex={0} role="region" aria-label="Pharmacy orders table" className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Medicine</th>
                <th>Requested Qty</th>
                <th>Department</th>
                <th>Requested By</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pharmacyOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span className="cell-title">{order.id}</span>
                    <span className="cell-sub">{order.orderDate}</span>
                  </td>
                  <td data-label="Medicine">{order.medicineName}</td>
                  <td data-label="Requested Qty">{order.requestedQty} units</td>
                  <td data-label="Department">{order.department}</td>
                  <td data-label="Requested By">{order.requestedBy}</td>
                  <td data-label="Status">
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <StatusBadge status={order.status} />
                      <select
                        className="inline-select"
                        aria-label={`Update order status for ${order.id}`}
                        value={order.status}
                        onChange={(e) => updatePharmacyOrderStatus(order.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Fulfilled">Fulfilled</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Medicine Modal */}
      <Modal
        isOpen={modalMode === "add" || modalMode === "edit"}
        onClose={closeModal}
        title={modalMode === "add" ? "Add New Medicine" : `Edit ${selectedMed?.name}`}
        subtitle="Update inventory catalog details and reorder thresholds."
      >
        <form className="admin-form" onSubmit={handleSaveMed} noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="med-name">Medicine Name *</label>
              <input
                id="med-name"
                type="text"
                placeholder="e.g., Amoxicillin 500mg"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={errors.name ? "is-invalid" : ""}
                required
              />
              {errors.name ? <span className="field-error">{errors.name}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="med-cat">Category</label>
              <select
                id="med-cat"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {MEDICINE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="med-qty">Available Quantity *</label>
              <input
                id="med-qty"
                type="number"
                min={0}
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className={errors.quantity ? "is-invalid" : ""}
                required
              />
              {errors.quantity ? <span className="field-error">{errors.quantity}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="med-unit">Unit</label>
              <input
                id="med-unit"
                type="text"
                placeholder="Tablets / Vials / Capsules"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="med-expiry">Expiry Date *</label>
              <input
                id="med-expiry"
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                required
              />
              {errors.expiryDate ? <span className="field-error">{errors.expiryDate}</span> : null}
            </div>

            <div className="form-field">
              <label htmlFor="med-reorder">Low-Stock Threshold</label>
              <input
                id="med-reorder"
                type="number"
                min={1}
                value={formData.reorderLevel}
                onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="med-supplier">Supplier</label>
            <input
              id="med-supplier"
              type="text"
              placeholder="e.g., MedCore Pharma"
              value={formData.supplier}
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {modalMode === "add" ? "Add Medicine" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Stock Modal */}
      <Modal
        isOpen={modalMode === "stock" && Boolean(selectedMed)}
        onClose={closeModal}
        title={`Update Stock — ${selectedMed?.name || ""}`}
        subtitle={`Current stock: ${selectedMed?.quantity ?? 0} ${selectedMed?.unit || "units"}`}
      >
        <form className="admin-form" onSubmit={handleUpdateStock} noValidate>
          <div className="form-field">
            <label htmlFor="stock-qty">New Available Quantity ({selectedMed?.unit})</label>
            <input
              id="stock-qty"
              type="number"
              min={0}
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              className={errors.stockQty ? "is-invalid" : ""}
              required
            />
            {errors.stockQty ? <span className="field-error">{errors.stockQty}</span> : null}
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[10, 50, 100].map((delta) => (
              <button
                key={delta}
                type="button"
                className="btn-secondary"
                onClick={() => setStockQty((prev) => Number(prev || 0) + delta)}
              >
                +{delta} units
              </button>
            ))}
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Update Stock
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
