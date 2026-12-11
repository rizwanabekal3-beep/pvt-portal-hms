import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./pharm.css";

const INITIAL_INVENTORY = [
  {
    id: "MED-101",
    name: "Amoxicillin 500mg",
    form: "Capsules",
    category: "Antibiotic",
    batch: "AMX-2604",
    expiry: "2027-08",
    stock: 140,
    reorderLevel: 40,
    price: 12.5,
  },
  {
    id: "MED-102",
    name: "Paracetamol 650mg",
    form: "Tablets",
    category: "Analgesic",
    batch: "PCM-2611",
    expiry: "2028-01",
    stock: 28,
    reorderLevel: 35,
    price: 4.0,
  },
  {
    id: "MED-103",
    name: "Metformin 500mg",
    form: "Tablets",
    category: "Endocrinology",
    batch: "MET-2602",
    expiry: "2027-05",
    stock: 95,
    reorderLevel: 30,
    price: 8.75,
  },
  {
    id: "MED-104",
    name: "Atorvastatin 20mg",
    form: "Tablets",
    category: "Cardiology",
    batch: "ATV-2607",
    expiry: "2027-11",
    stock: 18,
    reorderLevel: 25,
    price: 15.0,
  },
  {
    id: "MED-105",
    name: "Omeprazole 20mg",
    form: "Capsules",
    category: "Gastroenterology",
    batch: "OMP-2609",
    expiry: "2027-09",
    stock: 0,
    reorderLevel: 25,
    price: 9.5,
  },
  {
    id: "MED-106",
    name: "Azithromycin 250mg",
    form: "Tablets",
    category: "Antibiotic",
    batch: "AZM-2605",
    expiry: "2027-06",
    stock: 64,
    reorderLevel: 20,
    price: 18.0,
  },
];

const INITIAL_PRESCRIPTIONS = [
  {
    id: "RX-4081",
    patient: "Aarav Nair",
    patientMeta: "Outpatient · Age 34",
    doctor: "Dr. Meera Menon",
    department: "General Medicine",
    time: "10:25 AM",
    status: "Pending",
    items: [
      { medId: "MED-101", name: "Amoxicillin 500mg", qty: 10, dosage: "1 cap twice daily" },
      { medId: "MED-102", name: "Paracetamol 650mg", qty: 6, dosage: "1 tab after food" },
    ],
  },
  {
    id: "RX-4082",
    patient: "Fatima Zahra",
    patientMeta: "Ward 3B · Age 52",
    doctor: "Dr. Arjun Rao",
    department: "Cardiology",
    time: "11:10 AM",
    status: "Pending",
    items: [
      { medId: "MED-104", name: "Atorvastatin 20mg", qty: 14, dosage: "1 tab nightly" },
    ],
  },
  {
    id: "RX-4083",
    patient: "Rohan Kulkarni",
    patientMeta: "Outpatient · Age 46",
    doctor: "Dr. Kavita Iyer",
    department: "Gastroenterology",
    time: "11:45 AM",
    status: "Pending",
    items: [
      { medId: "MED-105", name: "Omeprazole 20mg", qty: 10, dosage: "1 cap before breakfast" },
    ],
  },
  {
    id: "RX-4080",
    patient: "Sneha Thomas",
    patientMeta: "Outpatient · Age 29",
    doctor: "Dr. Meera Menon",
    department: "General Medicine",
    time: "09:40 AM",
    status: "Dispensed",
    items: [
      { medId: "MED-106", name: "Azithromycin 250mg", qty: 5, dosage: "1 tab daily" },
    ],
  },
];

const INITIAL_INVOICES = [
  {
    id: "INV-2041",
    rxId: "RX-4080",
    patient: "Sneha Thomas",
    patientMeta: "Outpatient · Age 29",
    issuedAt: "Today, 09:45 AM",
    paymentMethod: "Card",
    status: "Paid",
    discountRate: 0,
    taxRate: 5,
    items: [
      { medId: "MED-106", name: "Azithromycin 250mg", qty: 5, unitPrice: 18.0 },
    ],
  },
];

const EMPTY_MEDICINE_FORM = {
  name: "",
  form: "Tablets",
  category: "General",
  batch: "",
  expiry: "2027-12",
  stock: "",
  reorderLevel: "25",
  price: "",
};

const EMPTY_BILL_FORM = {
  patient: "",
  patientMeta: "Walk-in Customer",
  paymentMethod: "Cash",
  status: "Paid",
  discountRate: 0,
  taxRate: 5,
  items: [],
};

const PAYMENT_METHODS = ["Cash", "Card", "UPI", "Insurance"];

function formatCurrency(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function getStockStatus(item) {
  if (item.stock <= 0) {
    return { label: "Out of Stock", className: "out-of-stock" };
  }
  if (item.stock <= item.reorderLevel) {
    return { label: "Low Stock", className: "low-stock" };
  }
  return { label: "In Stock", className: "in-stock" };
}

function calculateInvoiceTotals(items, discountRate = 0, taxRate = 0) {
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const clampedDiscount = Math.min(100, Math.max(0, Number(discountRate) || 0));
  const clampedTax = Math.max(0, Number(taxRate) || 0);
  const discountAmount = subtotal * (clampedDiscount / 100);
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableAmount * (clampedTax / 100);
  const total = taxableAmount + taxAmount;

  return { subtotal, discountAmount, taxAmount, total };
}

function aggregateRequestedQuantities(items) {
  const totals = new Map();
  for (const item of items) {
    totals.set(item.medId, (totals.get(item.medId) || 0) + item.qty);
  }
  return totals;
}

function findStockShortages(inventory, items) {
  const requested = aggregateRequestedQuantities(items);
  const shortages = [];

  for (const [medId, qty] of requested.entries()) {
    const med = inventory.find((m) => m.id === medId);
    if (!med || med.stock < qty) {
      const sample = items.find((i) => i.medId === medId);
      shortages.push({
        medId,
        name: med ? med.name : sample?.name || medId,
        available: med ? med.stock : 0,
        requested: qty,
      });
    }
  }

  return shortages;
}

function deductInventoryStock(inventory, items) {
  const requested = aggregateRequestedQuantities(items);
  return inventory.map((med) => {
    const used = requested.get(med.id) || 0;
    return used > 0 ? { ...med, stock: Math.max(0, med.stock - used) } : med;
  });
}

function formatCurrentTimeLabel() {
  return `Today, ${new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

function Pharmacy() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("prescriptions");
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [prescriptions, setPrescriptions] = useState(INITIAL_PRESCRIPTIONS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [toast, setToast] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newMedicine, setNewMedicine] = useState(EMPTY_MEDICINE_FORM);

  const [showBillModal, setShowBillModal] = useState(false);
  const [billForm, setBillForm] = useState(EMPTY_BILL_FORM);
  const [draftMedId, setDraftMedId] = useState(INITIAL_INVENTORY[0].id);
  const [draftQty, setDraftQty] = useState(1);

  const [activeInvoiceId, setActiveInvoiceId] = useState(null);

  const pendingCount = prescriptions.filter((rx) => rx.status === "Pending").length;
  const dispensedCount = prescriptions.filter((rx) => rx.status === "Dispensed").length;
  const lowStockCount = inventory.filter((item) => item.stock <= item.reorderLevel).length;
  const totalUnits = inventory.reduce((sum, item) => sum + item.stock, 0);

  const paidRevenue = invoices
    .filter((inv) => inv.status === "Paid")
    .reduce(
      (sum, inv) => sum + calculateInvoiceTotals(inv.items, inv.discountRate, inv.taxRate).total,
      0
    );
  const unpaidCount = invoices.filter((inv) => inv.status === "Unpaid").length;

  const activeInvoice = invoices.find((inv) => inv.id === activeInvoiceId) || null;

  const showNotice = (message, tone = "info") => {
    setToast({ message, tone });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchQuery("");
    setStatusFilter("All");
  };

  const handleDispense = (rx) => {
    const shortages = findStockShortages(inventory, rx.items);

    if (shortages.length > 0) {
      const names = shortages.map((s) => `${s.name} (need ${s.requested}, have ${s.available})`).join(", ");
      showNotice(`Insufficient stock to dispense ${rx.id}: ${names}. Restock inventory first.`, "warning");
      return;
    }

    const billedItems = rx.items.map((item) => {
      const med = inventory.find((m) => m.id === item.medId);
      return {
        medId: item.medId,
        name: item.name,
        qty: item.qty,
        unitPrice: med ? med.price : 0,
      };
    });

    const newInvoice = {
      id: `INV-${2041 + invoices.length}`,
      rxId: rx.id,
      patient: rx.patient,
      patientMeta: rx.patientMeta,
      issuedAt: formatCurrentTimeLabel(),
      paymentMethod: "Pending",
      status: "Unpaid",
      discountRate: 0,
      taxRate: 5,
      items: billedItems,
    };

    setInventory((prev) => deductInventoryStock(prev, rx.items));
    setPrescriptions((prev) =>
      prev.map((item) => (item.id === rx.id ? { ...item, status: "Dispensed" } : item))
    );
    setInvoices((prev) => [newInvoice, ...prev]);

    showNotice(
      `Dispensed ${rx.id} for ${rx.patient} and generated ${newInvoice.id} (${formatCurrency(
        calculateInvoiceTotals(newInvoice.items, newInvoice.discountRate, newInvoice.taxRate).total
      )}).`
    );
  };

  const adjustStock = (medId, delta) => {
    setInventory((prev) =>
      prev.map((med) =>
        med.id === medId ? { ...med, stock: Math.max(0, med.stock + delta) } : med
      )
    );
  };

  const handleAddMedicine = (e) => {
    e.preventDefault();
    const stockValue = Math.max(0, Number(newMedicine.stock) || 0);
    const reorderValue = Math.max(0, Number(newMedicine.reorderLevel) || 0);
    const priceValue = Math.max(0, Number(newMedicine.price) || 0);

    const created = {
      id: `MED-${101 + inventory.length}`,
      name: newMedicine.name.trim(),
      form: newMedicine.form,
      category: newMedicine.category.trim() || "General",
      batch: newMedicine.batch.trim().toUpperCase(),
      expiry: newMedicine.expiry,
      stock: stockValue,
      reorderLevel: reorderValue,
      price: priceValue,
    };

    setInventory((prev) => [created, ...prev]);
    setNewMedicine(EMPTY_MEDICINE_FORM);
    setShowAddModal(false);
    handleTabChange("inventory");
    showNotice(`Added ${created.name} (${created.stock} units) to pharmacy inventory.`);
  };

  const openNewBillModal = () => {
    const firstInStock = inventory.find((m) => m.stock > 0) || inventory[0];
    setBillForm(EMPTY_BILL_FORM);
    setDraftMedId(firstInStock ? firstInStock.id : "");
    setDraftQty(1);
    setShowBillModal(true);
  };

  const handleAddBillItem = () => {
    const selectedMed = inventory.find((m) => m.id === draftMedId);
    const qtyToAdd = Math.max(1, Number(draftQty) || 1);

    if (!selectedMed) {
      return;
    }

    const existingItem = billForm.items.find((item) => item.medId === selectedMed.id);
    const nextTotalQty = (existingItem ? existingItem.qty : 0) + qtyToAdd;

    if (nextTotalQty > selectedMed.stock) {
      showNotice(
        `Only ${selectedMed.stock} unit(s) of ${selectedMed.name} available in stock.`,
        "warning"
      );
      return;
    }

    setBillForm((prev) => ({
      ...prev,
      items: existingItem
        ? prev.items.map((item) =>
            item.medId === selectedMed.id ? { ...item, qty: nextTotalQty } : item
          )
        : [
            ...prev.items,
            {
              medId: selectedMed.id,
              name: selectedMed.name,
              qty: qtyToAdd,
              unitPrice: selectedMed.price,
            },
          ],
    }));
    setDraftQty(1);
  };

  const handleRemoveBillItem = (medId) => {
    setBillForm((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.medId !== medId),
    }));
  };

  const handleCreateBill = (e) => {
    e.preventDefault();
    if (billForm.items.length === 0) {
      showNotice("Add at least one medicine item before creating a bill.", "warning");
      return;
    }

    const shortages = findStockShortages(inventory, billForm.items);
    if (shortages.length > 0) {
      const names = shortages.map((s) => s.name).join(", ");
      showNotice(`Insufficient stock for: ${names}.`, "warning");
      return;
    }

    const createdInvoice = {
      id: `INV-${2041 + invoices.length}`,
      rxId: "Counter Sale",
      patient: billForm.patient.trim(),
      patientMeta: billForm.patientMeta.trim() || "Walk-in Customer",
      issuedAt: formatCurrentTimeLabel(),
      paymentMethod: billForm.status === "Paid" ? billForm.paymentMethod : "Pending",
      status: billForm.status,
      discountRate: Math.min(100, Math.max(0, Number(billForm.discountRate) || 0)),
      taxRate: Math.max(0, Number(billForm.taxRate) || 0),
      items: billForm.items,
    };

    setInventory((prev) => deductInventoryStock(prev, billForm.items));
    setInvoices((prev) => [createdInvoice, ...prev]);
    setShowBillModal(false);
    setBillForm(EMPTY_BILL_FORM);
    handleTabChange("billing");
    setActiveInvoiceId(createdInvoice.id);

    const totals = calculateInvoiceTotals(
      createdInvoice.items,
      createdInvoice.discountRate,
      createdInvoice.taxRate
    );
    showNotice(
      `Created invoice ${createdInvoice.id} for ${createdInvoice.patient} (${formatCurrency(totals.total)}).`
    );
  };

  const handleMarkInvoicePaid = (invoiceId, method = "Card") => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: "Paid",
              paymentMethod: inv.paymentMethod === "Pending" ? method : inv.paymentMethod,
            }
          : inv
      )
    );
    showNotice(`Payment recorded for ${invoiceId} via ${method}.`);
  };

  const handleOpenRxInvoice = (rxId) => {
    const linked = invoices.find((inv) => inv.rxId === rxId);
    if (linked) {
      setActiveInvoiceId(linked.id);
    } else {
      handleTabChange("billing");
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPrescriptions = prescriptions.filter((rx) => {
    const matchesStatus = statusFilter === "All" || rx.status === statusFilter;
    const matchesQuery =
      !normalizedQuery ||
      rx.id.toLowerCase().includes(normalizedQuery) ||
      rx.patient.toLowerCase().includes(normalizedQuery) ||
      rx.doctor.toLowerCase().includes(normalizedQuery) ||
      rx.items.some((i) => i.name.toLowerCase().includes(normalizedQuery));
    return matchesStatus && matchesQuery;
  });

  const filteredInventory = inventory.filter((med) => {
    const status = getStockStatus(med).label;
    const matchesStatus = statusFilter === "All" || status === statusFilter;
    const matchesQuery =
      !normalizedQuery ||
      med.name.toLowerCase().includes(normalizedQuery) ||
      med.category.toLowerCase().includes(normalizedQuery) ||
      med.batch.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  const filteredInvoices = invoices.filter((inv) => {
    const matchesStatus = statusFilter === "All" || inv.status === statusFilter;
    const matchesQuery =
      !normalizedQuery ||
      inv.id.toLowerCase().includes(normalizedQuery) ||
      inv.patient.toLowerCase().includes(normalizedQuery) ||
      inv.rxId.toLowerCase().includes(normalizedQuery) ||
      inv.paymentMethod.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  const draftBillTotals = calculateInvoiceTotals(
    billForm.items,
    billForm.discountRate,
    billForm.taxRate
  );

  return (
    <div className="pharm-page">
      <header className="pharm-header">
        <div className="pharm-brand">
          <div className="pharm-brand-icon">✚</div>
          <div>
            <h2>MediCare</h2>
            <p>Better Care. Healthier Tomorrow.</p>
          </div>
        </div>

        <div className="pharm-header-actions">
          <span className="pharm-role-badge">💊 Pharmacy Portal</span>
          <button
            type="button"
            className="pharm-signout-btn"
            onClick={() => navigate("/")}
          >
            ← Switch Portal
          </button>
        </div>
      </header>

      <main className="pharm-main">
        <section className="pharm-hero">
          <div>
            <div className="pharm-tag">MEDICARE PHARMACY WORKSPACE</div>
            <h1>
              Prescriptions, Billing &amp; <span>Inventory</span>
            </h1>
            <p className="pharm-subtitle">
              Dispense prescriptions, generate patient invoices, and monitor hospital pharmacy stock levels.
            </p>
          </div>

          <div className="pharm-hero-actions">
            <button
              type="button"
              className="pharm-secondary-btn"
              onClick={openNewBillModal}
            >
              🧾 New Counter Bill
            </button>
            <button
              type="button"
              className="pharm-primary-btn"
              onClick={() => setShowAddModal(true)}
            >
              + Add Medicine
            </button>
          </div>
        </section>

        {toast && (
          <div className={`pharm-toast ${toast.tone === "warning" ? "warning" : ""}`} role="status">
            <span>{toast.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              ×
            </button>
          </div>
        )}

        <section className="pharm-stats-grid" aria-label="Pharmacy summary">
          <div className="pharm-stat-card">
            <div>
              <div className="pharm-stat-label">Pending Prescriptions</div>
              <div className="pharm-stat-value">{pendingCount}</div>
              <div className="pharm-stat-meta">{dispensedCount} dispensed today</div>
            </div>
            <div className="pharm-stat-icon">📋</div>
          </div>

          <div className="pharm-stat-card">
            <div>
              <div className="pharm-stat-label">Collected Revenue</div>
              <div className="pharm-stat-value">{formatCurrency(paidRevenue)}</div>
              <div className={`pharm-stat-meta ${unpaidCount > 0 ? "alert" : ""}`}>
                {unpaidCount > 0 ? `${unpaidCount} unpaid invoice(s)` : "All invoices settled"}
              </div>
            </div>
            <div className="pharm-stat-icon">🧾</div>
          </div>

          <div className="pharm-stat-card">
            <div>
              <div className="pharm-stat-label">Low / Out of Stock</div>
              <div className="pharm-stat-value">{lowStockCount}</div>
              <div className={`pharm-stat-meta ${lowStockCount > 0 ? "alert" : ""}`}>
                {lowStockCount > 0 ? "Reorder attention needed" : "All stock healthy"}
              </div>
            </div>
            <div className={`pharm-stat-icon ${lowStockCount > 0 ? "alert" : ""}`}>⚠️</div>
          </div>

          <div className="pharm-stat-card">
            <div>
              <div className="pharm-stat-label">Catalog Medicines</div>
              <div className="pharm-stat-value">{inventory.length}</div>
              <div className="pharm-stat-meta">{totalUnits} total units</div>
            </div>
            <div className="pharm-stat-icon">💊</div>
          </div>
        </section>

        <section className="pharm-panel">
          <div className="pharm-toolbar">
            <div className="pharm-tabs" role="tablist" aria-label="Pharmacy views">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "prescriptions"}
                className={`pharm-tab-btn ${activeTab === "prescriptions" ? "active" : ""}`}
                onClick={() => handleTabChange("prescriptions")}
              >
                Prescription Queue ({prescriptions.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "billing"}
                className={`pharm-tab-btn ${activeTab === "billing" ? "active" : ""}`}
                onClick={() => handleTabChange("billing")}
              >
                Billing &amp; Invoices ({invoices.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "inventory"}
                className={`pharm-tab-btn ${activeTab === "inventory" ? "active" : ""}`}
                onClick={() => handleTabChange("inventory")}
              >
                Medicine Inventory ({inventory.length})
              </button>
            </div>

            <div className="pharm-controls">
              <input
                type="search"
                className="pharm-search"
                aria-label={
                  activeTab === "prescriptions"
                    ? "Search prescriptions"
                    : activeTab === "billing"
                      ? "Search invoices"
                      : "Search medicines"
                }
                placeholder={
                  activeTab === "prescriptions"
                    ? "Search Rx ID, patient, doctor..."
                    : activeTab === "billing"
                      ? "Search invoice ID, patient, Rx..."
                      : "Search medicine, category, batch..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <select
                className="pharm-select"
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                {activeTab === "prescriptions" && (
                  <>
                    <option value="Pending">Pending</option>
                    <option value="Dispensed">Dispensed</option>
                  </>
                )}
                {activeTab === "billing" && (
                  <>
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                  </>
                )}
                {activeTab === "inventory" && (
                  <>
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </>
                )}
              </select>
            </div>
          </div>

          {activeTab === "prescriptions" && (
            <div className="pharm-table-wrap">
              {filteredPrescriptions.length === 0 ? (
                <div className="pharm-empty">No prescriptions match your current filter.</div>
              ) : (
                <table className="pharm-table">
                  <thead>
                    <tr>
                      <th>Rx ID</th>
                      <th>Patient</th>
                      <th>Prescribed By</th>
                      <th>Medications</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPrescriptions.map((rx) => {
                      const linkedInvoice = invoices.find((inv) => inv.rxId === rx.id);
                      return (
                        <tr key={rx.id}>
                          <td>
                            <div className="pharm-cell-title">{rx.id}</div>
                            <div className="pharm-cell-sub">{rx.time}</div>
                          </td>
                          <td>
                            <div className="pharm-cell-title">{rx.patient}</div>
                            <div className="pharm-cell-sub">{rx.patientMeta}</div>
                          </td>
                          <td>
                            <div className="pharm-cell-title">{rx.doctor}</div>
                            <div className="pharm-cell-sub">{rx.department}</div>
                          </td>
                          <td>
                            <div className="pharm-rx-items">
                              {rx.items.map((item) => (
                                <span key={item.medId} className="pharm-rx-chip">
                                  <strong>{item.qty}×</strong> {item.name} — {item.dosage}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`pharm-badge ${
                                rx.status === "Dispensed" ? "dispensed" : "pending"
                              }`}
                            >
                              {rx.status}
                            </span>
                          </td>
                          <td>
                            {rx.status === "Pending" ? (
                              <button
                                type="button"
                                className="pharm-dispense-btn"
                                onClick={() => handleDispense(rx)}
                              >
                                Dispense &amp; Bill
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="pharm-restock-btn"
                                onClick={() => handleOpenRxInvoice(rx.id)}
                              >
                                {linkedInvoice
                                  ? `${linkedInvoice.id} (${linkedInvoice.status})`
                                  : "View Bill"}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === "billing" && (
            <div className="pharm-table-wrap">
              {filteredInvoices.length === 0 ? (
                <div className="pharm-empty">No invoices match your current filter.</div>
              ) : (
                <table className="pharm-table">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Patient</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Method</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map((inv) => {
                      const totals = calculateInvoiceTotals(
                        inv.items,
                        inv.discountRate,
                        inv.taxRate
                      );
                      return (
                        <tr key={inv.id}>
                          <td>
                            <div className="pharm-cell-title">{inv.id}</div>
                            <div className="pharm-cell-sub">
                              {inv.rxId} · {inv.issuedAt}
                            </div>
                          </td>
                          <td>
                            <div className="pharm-cell-title">{inv.patient}</div>
                            <div className="pharm-cell-sub">{inv.patientMeta}</div>
                          </td>
                          <td>
                            <div className="pharm-rx-items">
                              {inv.items.map((item) => (
                                <span key={item.medId} className="pharm-rx-chip">
                                  <strong>{item.qty}×</strong> {item.name} (
                                  {formatCurrency(item.qty * item.unitPrice)})
                                </span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <div className="pharm-cell-title">{formatCurrency(totals.total)}</div>
                            <div className="pharm-cell-sub">
                              Sub {formatCurrency(totals.subtotal)}
                              {inv.discountRate > 0 ? ` · -${inv.discountRate}%` : ""} · Tax{" "}
                              {inv.taxRate}%
                            </div>
                          </td>
                          <td>{inv.paymentMethod}</td>
                          <td>
                            <span
                              className={`pharm-badge ${
                                inv.status === "Paid" ? "dispensed" : "pending"
                              }`}
                            >
                              {inv.status}
                            </span>
                          </td>
                          <td>
                            <div className="pharm-bill-actions">
                              {inv.status === "Unpaid" && (
                                <button
                                  type="button"
                                  className="pharm-dispense-btn"
                                  onClick={() => handleMarkInvoicePaid(inv.id, "Card")}
                                >
                                  Collect Pay
                                </button>
                              )}
                              <button
                                type="button"
                                className="pharm-restock-btn"
                                onClick={() => setActiveInvoiceId(inv.id)}
                              >
                                Receipt
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === "inventory" && (
            <div className="pharm-table-wrap">
              {filteredInventory.length === 0 ? (
                <div className="pharm-empty">No medicines match your current filter.</div>
              ) : (
                <table className="pharm-table">
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Category</th>
                      <th>Batch &amp; Expiry</th>
                      <th>Stock</th>
                      <th>Unit Price</th>
                      <th>Status</th>
                      <th>Adjust</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInventory.map((med) => {
                      const status = getStockStatus(med);
                      return (
                        <tr key={med.id}>
                          <td>
                            <div className="pharm-cell-title">{med.name}</div>
                            <div className="pharm-cell-sub">
                              {med.id} · {med.form}
                            </div>
                          </td>
                          <td>{med.category}</td>
                          <td>
                            <div className="pharm-cell-title">{med.batch}</div>
                            <div className="pharm-cell-sub">Exp {med.expiry}</div>
                          </td>
                          <td>
                            <div className="pharm-cell-title">{med.stock} units</div>
                            <div className="pharm-cell-sub">Min {med.reorderLevel}</div>
                          </td>
                          <td>{formatCurrency(med.price)}</td>
                          <td>
                            <span className={`pharm-badge ${status.className}`}>
                              {status.label}
                            </span>
                          </td>
                          <td>
                            <div className="pharm-stock-actions">
                              <button
                                type="button"
                                className="pharm-qty-btn"
                                aria-label={`Decrease stock for ${med.name}`}
                                disabled={med.stock === 0}
                                onClick={() => adjustStock(med.id, -1)}
                              >
                                −
                              </button>
                              <button
                                type="button"
                                className="pharm-qty-btn"
                                aria-label={`Increase stock for ${med.name}`}
                                onClick={() => adjustStock(med.id, 1)}
                              >
                                +
                              </button>
                              <button
                                type="button"
                                className="pharm-restock-btn"
                                onClick={() => adjustStock(med.id, 20)}
                              >
                                +20
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </main>

      {showAddModal && (
        <div
          className="pharm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-med-title"
        >
          <div className="pharm-modal">
            <div className="pharm-modal-header">
              <h3 id="add-med-title">Add Medicine to Inventory</h3>
              <button
                type="button"
                className="pharm-modal-close"
                aria-label="Close modal"
                onClick={() => setShowAddModal(false)}
              >
                ×
              </button>
            </div>

            <form className="pharm-modal-form" onSubmit={handleAddMedicine}>
              <div className="pharm-field">
                <label htmlFor="med-name">Medicine Name &amp; Strength</label>
                <input
                  id="med-name"
                  type="text"
                  placeholder="e.g. Ibuprofen 400mg"
                  value={newMedicine.name}
                  onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })}
                  required
                />
              </div>

              <div className="pharm-form-row">
                <div className="pharm-field">
                  <label htmlFor="med-form">Dosage Form</label>
                  <select
                    id="med-form"
                    value={newMedicine.form}
                    onChange={(e) => setNewMedicine({ ...newMedicine, form: e.target.value })}
                  >
                    <option value="Tablets">Tablets</option>
                    <option value="Capsules">Capsules</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Injection">Injection</option>
                    <option value="Inhaler">Inhaler</option>
                  </select>
                </div>

                <div className="pharm-field">
                  <label htmlFor="med-category">Category</label>
                  <input
                    id="med-category"
                    type="text"
                    placeholder="e.g. Analgesic"
                    value={newMedicine.category}
                    onChange={(e) => setNewMedicine({ ...newMedicine, category: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="pharm-form-row">
                <div className="pharm-field">
                  <label htmlFor="med-batch">Batch Code</label>
                  <input
                    id="med-batch"
                    type="text"
                    placeholder="e.g. IBU-2612"
                    value={newMedicine.batch}
                    onChange={(e) => setNewMedicine({ ...newMedicine, batch: e.target.value })}
                    required
                  />
                </div>

                <div className="pharm-field">
                  <label htmlFor="med-expiry">Expiry (YYYY-MM)</label>
                  <input
                    id="med-expiry"
                    type="month"
                    value={newMedicine.expiry}
                    onChange={(e) => setNewMedicine({ ...newMedicine, expiry: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="pharm-form-row">
                <div className="pharm-field">
                  <label htmlFor="med-stock">Opening Stock (units)</label>
                  <input
                    id="med-stock"
                    type="number"
                    min="0"
                    placeholder="50"
                    value={newMedicine.stock}
                    onChange={(e) => setNewMedicine({ ...newMedicine, stock: e.target.value })}
                    required
                  />
                </div>

                <div className="pharm-field">
                  <label htmlFor="med-price">Unit Price ($)</label>
                  <input
                    id="med-price"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="6.50"
                    value={newMedicine.price}
                    onChange={(e) => setNewMedicine({ ...newMedicine, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="pharm-modal-actions">
                <button
                  type="button"
                  className="pharm-signout-btn"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="pharm-primary-btn">
                  Save Medicine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBillModal && (
        <div
          className="pharm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-bill-title"
        >
          <div className="pharm-modal pharm-modal-wide">
            <div className="pharm-modal-header">
              <h3 id="create-bill-title">New Pharmacy Counter Bill</h3>
              <button
                type="button"
                className="pharm-modal-close"
                aria-label="Close modal"
                onClick={() => setShowBillModal(false)}
              >
                ×
              </button>
            </div>

            <form className="pharm-modal-form" onSubmit={handleCreateBill}>
              <div className="pharm-form-row">
                <div className="pharm-field">
                  <label htmlFor="bill-patient">Patient Name</label>
                  <input
                    id="bill-patient"
                    type="text"
                    placeholder="e.g. Ananya Verma"
                    value={billForm.patient}
                    onChange={(e) => setBillForm({ ...billForm, patient: e.target.value })}
                    required
                  />
                </div>

                <div className="pharm-field">
                  <label htmlFor="bill-meta">Patient Type / Reference</label>
                  <input
                    id="bill-meta"
                    type="text"
                    placeholder="e.g. Outpatient · Ward 2A"
                    value={billForm.patientMeta}
                    onChange={(e) => setBillForm({ ...billForm, patientMeta: e.target.value })}
                  />
                </div>
              </div>

              <div className="pharm-bill-picker">
                <div className="pharm-field pharm-picker-med">
                  <label htmlFor="bill-med-select">Select Medicine</label>
                  <select
                    id="bill-med-select"
                    value={draftMedId}
                    onChange={(e) => setDraftMedId(e.target.value)}
                  >
                    {inventory.map((med) => (
                      <option key={med.id} value={med.id} disabled={med.stock === 0}>
                        {med.name} — {formatCurrency(med.price)} ({med.stock} in stock)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pharm-field pharm-picker-qty">
                  <label htmlFor="bill-med-qty">Qty</label>
                  <input
                    id="bill-med-qty"
                    type="number"
                    min="1"
                    value={draftQty}
                    onChange={(e) => setDraftQty(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  className="pharm-secondary-btn pharm-add-item-btn"
                  onClick={handleAddBillItem}
                >
                  + Add Item
                </button>
              </div>

              <div className="pharm-draft-list">
                {billForm.items.length === 0 ? (
                  <div className="pharm-draft-empty">
                    No medicines added yet. Select a medicine above to build the invoice.
                  </div>
                ) : (
                  billForm.items.map((item) => (
                    <div key={item.medId} className="pharm-draft-row">
                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          {" "}
                          · {item.qty} × {formatCurrency(item.unitPrice)}
                        </span>
                      </div>
                      <div className="pharm-draft-row-right">
                        <strong>{formatCurrency(item.qty * item.unitPrice)}</strong>
                        <button
                          type="button"
                          className="pharm-remove-item-btn"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => handleRemoveBillItem(item.medId)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="pharm-form-row">
                <div className="pharm-field">
                  <label htmlFor="bill-discount">Discount (%)</label>
                  <input
                    id="bill-discount"
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={billForm.discountRate}
                    onChange={(e) => setBillForm({ ...billForm, discountRate: e.target.value })}
                  />
                </div>

                <div className="pharm-field">
                  <label htmlFor="bill-tax">Tax / GST (%)</label>
                  <input
                    id="bill-tax"
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    value={billForm.taxRate}
                    onChange={(e) => setBillForm({ ...billForm, taxRate: e.target.value })}
                  />
                </div>
              </div>

              <div className="pharm-form-row">
                <div className="pharm-field">
                  <label htmlFor="bill-status">Payment Status</label>
                  <select
                    id="bill-status"
                    value={billForm.status}
                    onChange={(e) => setBillForm({ ...billForm, status: e.target.value })}
                  >
                    <option value="Paid">Paid Now</option>
                    <option value="Unpaid">Unpaid / Pending</option>
                  </select>
                </div>

                <div className="pharm-field">
                  <label htmlFor="bill-method">Payment Method</label>
                  <select
                    id="bill-method"
                    value={billForm.paymentMethod}
                    disabled={billForm.status === "Unpaid"}
                    onChange={(e) => setBillForm({ ...billForm, paymentMethod: e.target.value })}
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pharm-bill-summary">
                <div>
                  <span>Subtotal</span>
                  <span>{formatCurrency(draftBillTotals.subtotal)}</span>
                </div>
                <div>
                  <span>Discount ({billForm.discountRate || 0}%)</span>
                  <span>-{formatCurrency(draftBillTotals.discountAmount)}</span>
                </div>
                <div>
                  <span>Tax ({billForm.taxRate || 0}%)</span>
                  <span>{formatCurrency(draftBillTotals.taxAmount)}</span>
                </div>
                <div className="pharm-bill-summary-total">
                  <span>Grand Total</span>
                  <span>{formatCurrency(draftBillTotals.total)}</span>
                </div>
              </div>

              <div className="pharm-modal-actions">
                <button
                  type="button"
                  className="pharm-signout-btn"
                  onClick={() => setShowBillModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="pharm-primary-btn">
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeInvoice && (
        <div
          className="pharm-modal-backdrop pharm-print-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-title"
        >
          <div className="pharm-modal pharm-modal-wide pharm-receipt-modal">
            <div className="pharm-modal-header">
              <div>
                <div className="pharm-receipt-brand">✚ MediCare Hospital Pharmacy</div>
                <h3 id="receipt-title">Invoice {activeInvoice.id}</h3>
              </div>
              <button
                type="button"
                className="pharm-modal-close pharm-no-print"
                aria-label="Close receipt"
                onClick={() => setActiveInvoiceId(null)}
              >
                ×
              </button>
            </div>

            <div className="pharm-receipt-meta">
              <div>
                <div className="pharm-cell-sub">Patient</div>
                <div className="pharm-cell-title">{activeInvoice.patient}</div>
                <div className="pharm-cell-sub">{activeInvoice.patientMeta}</div>
              </div>
              <div>
                <div className="pharm-cell-sub">Reference</div>
                <div className="pharm-cell-title">{activeInvoice.rxId}</div>
                <div className="pharm-cell-sub">{activeInvoice.issuedAt}</div>
              </div>
              <div>
                <div className="pharm-cell-sub">Payment</div>
                <span
                  className={`pharm-badge ${
                    activeInvoice.status === "Paid" ? "dispensed" : "pending"
                  }`}
                >
                  {activeInvoice.status} · {activeInvoice.paymentMethod}
                </span>
              </div>
            </div>

            <table className="pharm-receipt-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {activeInvoice.items.map((item) => (
                  <tr key={item.medId}>
                    <td>{item.name}</td>
                    <td>{item.qty}</td>
                    <td>{formatCurrency(item.unitPrice)}</td>
                    <td>{formatCurrency(item.qty * item.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {(() => {
              const totals = calculateInvoiceTotals(
                activeInvoice.items,
                activeInvoice.discountRate,
                activeInvoice.taxRate
              );
              return (
                <div className="pharm-bill-summary">
                  <div>
                    <span>Subtotal</span>
                    <span>{formatCurrency(totals.subtotal)}</span>
                  </div>
                  <div>
                    <span>Discount ({activeInvoice.discountRate}%)</span>
                    <span>-{formatCurrency(totals.discountAmount)}</span>
                  </div>
                  <div>
                    <span>Tax ({activeInvoice.taxRate}%)</span>
                    <span>{formatCurrency(totals.taxAmount)}</span>
                  </div>
                  <div className="pharm-bill-summary-total">
                    <span>Total {activeInvoice.status === "Paid" ? "Paid" : "Due"}</span>
                    <span>{formatCurrency(totals.total)}</span>
                  </div>
                </div>
              );
            })()}

            {activeInvoice.status === "Unpaid" && (
              <div className="pharm-pay-bar pharm-no-print">
                <span>Collect Payment:</span>
                <div className="pharm-pay-methods">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      key={method}
                      type="button"
                      className="pharm-restock-btn"
                      onClick={() => handleMarkInvoicePaid(activeInvoice.id, method)}
                    >
                      Pay via {method}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pharm-modal-actions pharm-no-print">
              <button
                type="button"
                className="pharm-signout-btn"
                onClick={() => setActiveInvoiceId(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="pharm-primary-btn"
                onClick={() => window.print()}
              >
                🖨️ Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="pharm-footer">
        <span>© 2026 MediCare Hospital · Pharmacy Portal</span>
        <span>Authorized Hospital Personnel Only</span>
      </footer>
    </div>
  );
}

export default Pharmacy;
