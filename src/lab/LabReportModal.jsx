import { TEST_CATALOG, evaluateParameterFlag } from "./labData";

export default function LabReportModal({ order, onClose }) {
  if (!order) return null;

  const catalogEntry = TEST_CATALOG[order.testName];
  const parameters = catalogEntry ? catalogEntry.parameters : [];

  return (
    <div
      className="lab-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Diagnostic report for ${order.patientName}`}
      onClick={onClose}
    >
      <div className="lab-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "12px",
            borderBottom: "1px solid #e6eeee",
            paddingBottom: "16px",
          }}
        >
          <div className="brand">
            <div className="brand-icon">✚</div>
            <div>
              <h2>MediCare Diagnostic Lab</h2>
              <p>Accredited Clinical Pathology &amp; Diagnostics</p>
            </div>
          </div>

          <span
            className={`lab-badge ${
              order.status === "Critical" ? "critical" : "completed"
            }`}
          >
            {order.status === "Critical" ? "⚠ Critical Alert" : "✓ Verified Report"}
          </span>
        </div>

        <div className="lab-report-meta">
          <div>
            <strong>Patient Name:</strong> {order.patientName}
          </div>
          <div>
            <strong>Sample ID:</strong> {order.id}
          </div>
          <div>
            <strong>Patient MRN:</strong> {order.patientId} ({order.age}y / {order.gender})
          </div>
          <div>
            <strong>Referring Doctor:</strong> {order.doctor}
          </div>
          <div>
            <strong>Test Ordered:</strong> {order.testName}
          </div>
          <div>
            <strong>Specimen:</strong> {order.sampleType}
          </div>
          <div>
            <strong>Ordered At:</strong> {order.orderedAt}
          </div>
          <div>
            <strong>Reported At:</strong> {order.completedAt || "Verified"}
          </div>
        </div>

        <div className="lab-table-wrap">
          <table className="lab-table" style={{ minWidth: "100%" }}>
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Observed Value</th>
                <th>Unit</th>
                <th>Reference Range</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {parameters.map((param) => {
                const value = order.results?.[param.key] ?? "-";
                const flag = evaluateParameterFlag(param, value);
                const badgeClass = flag.toLowerCase();
                return (
                  <tr key={param.key}>
                    <td>
                      <strong>{param.label}</strong>
                    </td>
                    <td>
                      <strong>{value}</strong>
                    </td>
                    <td>{param.unit}</td>
                    <td>{param.rangeText}</td>
                    <td>
                      <span className={`lab-badge ${badgeClass}`}>{flag}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="selected-role" style={{ justifyContent: "space-between", textAlign: "left" }}>
          <div>
            <strong>Pathologist / Technician Remarks:</strong>{" "}
            {order.remarks || "No additional clinical remarks."}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "20px",
            fontSize: "12px",
            color: "#718184",
          }}
        >
          <span>
            Verified by Lab ID: <strong>{order.verifiedBy || "LAB-STAFF"}</strong>
          </span>

          <div className="lab-row-actions lab-no-print">
            <button
              type="button"
              className="lab-secondary-btn"
              onClick={() => window.print()}
            >
              🖨 Print Report
            </button>
            <button type="button" className="lab-primary-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
