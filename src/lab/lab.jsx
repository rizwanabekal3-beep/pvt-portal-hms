
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./lab.css";

import {
  INITIAL_LAB_ORDERS,
  LAB_EQUIPMENT,
  LAB_ORDERS_KEY,
} from "./labData";

import { useAuth } from "../auth/useAuth";
import { NewTestRequestForm, ResultEntryForm } from "./LabForms";
import LabReportModal from "./LabReportModal";

function loadOrders() {
  try {
    const saved = localStorage.getItem(LAB_ORDERS_KEY);
    return saved ? JSON.parse(saved) : INITIAL_LAB_ORDERS;
  } catch {
    return INITIAL_LAB_ORDERS;
  }
}

export default function Lab() {
  const navigate = useNavigate();
  const { session, logout } = useAuth();

  const [orders, setOrders] = useState(loadOrders);
  const [activeTab, setActiveTab] = useState("queue");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [reportOrderId, setReportOrderId] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(LAB_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === "Pending").length;
    const inProgress = orders.filter((o) => o.status === "In Progress").length;
    const completed = orders.filter((o) => o.status === "Completed").length;
    const critical = orders.filter((o) => o.status === "Critical").length;

    return {
      total: orders.length,
      pending,
      inProgress,
      completed: completed + critical,
      critical,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();

    return orders.filter((o) => {
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.patientName.toLowerCase().includes(q) ||
        o.patientId.toLowerCase().includes(q) ||
        o.testName.toLowerCase().includes(q) ||
        o.doctor.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "All" || o.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || o.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [orders, search, statusFilter, categoryFilter]);

  // Check the shared authentication session.
  if (!session || session.role?.toLowerCase() !== "laboratory") {
    return (
      <div className="lab-page">
        <header className="lab-header">
          <div className="brand">
            <div className="brand-icon">✚</div>
            <div>
              <h2>MediCare</h2>
              <p>Better Care. Healthier Tomorrow.</p>
            </div>
          </div>

          <span className="secure-label">✦ Secure Staff Access</span>
        </header>

        <main
          className="lab-main"
          style={{ display: "grid", placeItems: "center" }}
        >
          <div
            className="lab-form-card"
            style={{
              maxWidth: "460px",
              width: "100%",
              textAlign: "center",
            }}
          >
            <div
              className="selected-icon"
              style={{ margin: "0 auto 18px" }}
            >
              🔬
            </div>

            <div className="welcome-tag">
              LABORATORY PORTAL ACCESS
            </div>

            <h2 style={{ fontSize: "30px", marginTop: "14px" }}>
              Sign In Required
            </h2>

            <p
              className="section-description"
              style={{ marginBottom: "24px" }}
            >
              Please sign in through the MediCare Laboratory Portal login
              form to access patient diagnostics and lab reports.
            </p>

            <button
              type="button"
              className="lab-primary-btn"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => navigate("/")}
            >
              Go to MediCare Login <span>→</span>
            </button>
          </div>
        </main>

        <footer className="login-footer">
          <span>© 2026 MediCare Hospital. All rights reserved.</span>
          <span>Privacy Policy · Terms &amp; Conditions</span>
        </footer>
      </div>
    );
  }

  const staffId = session.userId || "LAB-STAFF";

  const handleSignOut = () => {
    logout();
    navigate("/", { replace: true });
  };

  const handleCreateOrder = (newOrder) => {
    const nextNumber = 101 + orders.length;
    const now = new Date();

    const formattedTime = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const created = {
      id: `LAB-2026-${nextNumber}`,
      ...newOrder,
      status: "Pending",
      orderedAt: `2026-12-11 ${formattedTime}`,
      results: null,
      remarks: "",
      verifiedBy: "",
    };

    setOrders((prev) => [created, ...prev]);
    setActiveTab("queue");
    setToast(`Sample ${created.id} registered for ${created.patientName}.`);
  };

  const handleStartProcessing = (orderId) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: "In Progress" } : o
      )
    );

    setToast(`Sample ${orderId} moved to In Progress.`);
  };

  const handleSaveResults = (orderId, payload) => {
    const now = new Date();

    const formattedTime = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              ...payload,
              completedAt: `2026-12-11 ${formattedTime}`,
            }
          : o
      )
    );

    setEditingOrderId(null);
    setActiveTab("queue");

    setToast(
      `Results verified for ${orderId} (${payload.status}). Diagnostic report is ready.`
    );
  };

  const handleResetDemo = () => {
    setOrders(INITIAL_LAB_ORDERS);
    setToast("Laboratory demo records restored.");
  };

  const editingOrder =
    orders.find((o) => o.id === editingOrderId) || null;

  const reportOrder =
    orders.find((o) => o.id === reportOrderId) || null;

  return (
    <div className="lab-page">
      <header className="lab-header">
        <div className="brand">
          <div className="brand-icon">✚</div>
          <div>
            <h2>MediCare</h2>
            <p>Better Care. Healthier Tomorrow.</p>
          </div>
        </div>

        <div className="lab-header-actions">
          <span className="lab-staff-pill">
            🔬 Lab ID: {staffId}
          </span>

          <button
            type="button"
            className="lab-signout-btn"
            onClick={handleSignOut}
          >
            Sign Out →
          </button>
        </div>
      </header>

      <main className="lab-main">
        <section className="lab-hero">
          <div>
            <div className="welcome-tag">
              MEDICARE LABORATORY PORTAL
            </div>

            <h1>
              Diagnostics &amp; <span>Lab Reports.</span>
            </h1>

            <p className="section-description">
              Manage sample intake, process pathology queues, enter verified
              results, and issue clinical laboratory reports.
            </p>
          </div>

          <div className="lab-hero-actions">
            <button
              type="button"
              className="lab-secondary-btn"
              onClick={handleResetDemo}
            >
              Reset Sample Data
            </button>

            <button
              type="button"
              className="lab-primary-btn"
              onClick={() => {
                setEditingOrderId(null);
                setActiveTab("new-request");
              }}
            >
              + New Test Request
            </button>
          </div>
        </section>

        {toast && (
          <div className="lab-toast" role="status">
            <span>✓ {toast}</span>

            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setToast("")}
            >
              ✕
            </button>
          </div>
        )}

        <section className="lab-kpi-grid" aria-label="Laboratory summary">
          <div className="lab-kpi-card">
            <div className="lab-kpi-icon">🧪</div>
            <div>
              <div className="lab-kpi-value">{stats.total}</div>
              <div className="lab-kpi-label">Total Samples Today</div>
            </div>
          </div>

          <div className="lab-kpi-card">
            <div className="lab-kpi-icon">⏳</div>
            <div>
              <div className="lab-kpi-value">{stats.pending}</div>
              <div className="lab-kpi-label">
                Pending Collection / Intake
              </div>
            </div>
          </div>

          <div className="lab-kpi-card">
            <div className="lab-kpi-icon">🔬</div>
            <div>
              <div className="lab-kpi-value">{stats.inProgress}</div>
              <div className="lab-kpi-label">Tests In Progress</div>
            </div>
          </div>

          <div className="lab-kpi-card">
            <div className="lab-kpi-icon">📄</div>
            <div>
              <div className="lab-kpi-value">{stats.completed}</div>
              <div className="lab-kpi-label">
                Reports Ready ({stats.critical} Critical)
              </div>
            </div>
          </div>
        </section>

        <nav className="lab-tabs" aria-label="Laboratory views">
          <button
            type="button"
            className={`lab-tab ${
              activeTab === "queue" && !editingOrder ? "active" : ""
            }`}
            onClick={() => {
              setEditingOrderId(null);
              setActiveTab("queue");
            }}
          >
            Sample Queue ({orders.length})
          </button>

          <button
            type="button"
            className={`lab-tab ${
              activeTab === "new-request" ? "active" : ""
            }`}
            onClick={() => {
              setEditingOrderId(null);
              setActiveTab("new-request");
            }}
          >
            New Test Request Form
          </button>

          <button
            type="button"
            className={`lab-tab ${
              activeTab === "equipment" ? "active" : ""
            }`}
            onClick={() => {
              setEditingOrderId(null);
              setActiveTab("equipment");
            }}
          >
            Analyzers &amp; QC Status
          </button>
        </nav>

        {editingOrder ? (
          <ResultEntryForm
            order={editingOrder}
            staffId={staffId}
            onSave={handleSaveResults}
            onCancel={() => setEditingOrderId(null)}
          />
        ) : activeTab === "new-request" ? (
          <NewTestRequestForm
            onSubmit={handleCreateOrder}
            onCancel={() => setActiveTab("queue")}
          />
        ) : activeTab === "equipment" ? (
          <section className="lab-equip-grid">
            {LAB_EQUIPMENT.map((item) => (
              <div className="lab-equip-card" key={item.id}>
                <div className="lab-equip-top">
                  <div>
                    <h3>{item.name}</h3>
                    <div className="lab-subtext">
                      {item.id} · {item.department}
                    </div>
                  </div>

                  <span
                    className={`lab-badge ${
                      item.status === "Online" ? "completed" : "pending"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div style={{ fontSize: "13px", color: "#526365" }}>
                  {item.qcStatus}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    marginTop: "14px",
                    fontWeight: 600,
                  }}
                >
                  <span>Reagent Cartridge Level</span>
                  <span>{item.reagentLevel}%</span>
                </div>

                <div className="lab-progress-track">
                  <div
                    className="lab-progress-fill"
                    style={{ width: `${item.reagentLevel}%` }}
                  />
                </div>
              </div>
            ))}
          </section>
        ) : (
          <section className="lab-surface-card">
            <div className="lab-filters">
              <input
                className="lab-input"
                type="search"
                placeholder="Search by Sample ID, Patient Name, MRN, Doctor, or Test..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="lab-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Critical">Critical</option>
              </select>

              <select
                className="lab-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by department"
              >
                <option value="All">All Departments</option>
                <option value="Hematology">Hematology</option>
                <option value="Biochemistry">Biochemistry</option>
                <option value="Immunology">Immunology</option>
                <option value="Microbiology">Microbiology</option>
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="lab-empty">
                No laboratory orders match your current search or filter.
              </div>
            ) : (
              <div className="lab-table-wrap">
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th>Sample ID</th>
                      <th>Patient</th>
                      <th>Test &amp; Specimen</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredOrders.map((order) => {
                      const statusClass = order.status
                        .toLowerCase()
                        .replace(/\s+/g, "-");

                      const priorityClass = order.priority.toLowerCase();

                      const isDone =
                        order.status === "Completed" ||
                        order.status === "Critical";

                      return (
                        <tr key={order.id}>
                          <td>
                            <div className="lab-sample-id">{order.id}</div>
                            <div className="lab-subtext">
                              {order.orderedAt}
                            </div>
                          </td>

                          <td>
                            <strong>{order.patientName}</strong>
                            <div className="lab-subtext">
                              {order.patientId} · {order.age}y {order.gender} ·{" "}
                              {order.doctor}
                            </div>
                          </td>

                          <td>
                            <strong>{order.testName}</strong>
                            <div className="lab-subtext">
                              {order.category} · {order.sampleType}
                            </div>
                          </td>

                          <td>
                            <span className={`lab-badge ${priorityClass}`}>
                              {order.priority}
                            </span>
                          </td>

                          <td>
                            <span className={`lab-badge ${statusClass}`}>
                              {order.status}
                            </span>
                          </td>

                          <td>
                            <div className="lab-row-actions">
                              {order.status === "Pending" && (
                                <button
                                  type="button"
                                  className="lab-mini-btn"
                                  onClick={() =>
                                    handleStartProcessing(order.id)
                                  }
                                >
                                  Start Test
                                </button>
                              )}

                              {!isDone ? (
                                <button
                                  type="button"
                                  className="lab-mini-btn primary"
                                  onClick={() =>
                                    setEditingOrderId(order.id)
                                  }
                                >
                                  Enter Results
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    className="lab-mini-btn primary"
                                    onClick={() =>
                                      setReportOrderId(order.id)
                                    }
                                  >
                                    View Report
                                  </button>

                                  <button
                                    type="button"
                                    className="lab-mini-btn"
                                    onClick={() =>
                                      setEditingOrderId(order.id)
                                    }
                                  >
                                    Edit
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="login-footer">
        <span>© 2026 MediCare Hospital. All rights reserved.</span>
        <span>
          Laboratory Information System · Privacy Policy · Terms &amp;
          Conditions
        </span>
      </footer>

      <LabReportModal
        order={reportOrder}
        onClose={() => setReportOrderId(null)}
      />
    </div>
  );
}
