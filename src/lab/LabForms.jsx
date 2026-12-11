import { useState } from "react";
import { TEST_CATALOG, evaluateParameterFlag } from "./labData";

const TEST_NAMES = Object.keys(TEST_CATALOG);

export function NewTestRequestForm({ onSubmit, onCancel }) {
  const [patientName, setPatientName] = useState("");
  const [patientId, setPatientId] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Female");
  const [doctor, setDoctor] = useState("Dr. Sarah Jenkins");
  const [testName, setTestName] = useState(TEST_NAMES[0]);
  const [priority, setPriority] = useState("Routine");
  const [notes, setNotes] = useState("");

  const selectedTest = TEST_CATALOG[testName];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientName.trim() || !patientId.trim()) return;

    onSubmit({
      patientName: patientName.trim(),
      patientId: patientId.trim().toUpperCase(),
      age: Number(age) || 30,
      gender,
      doctor: doctor.trim() || "Dr. On Duty",
      testName,
      category: selectedTest.category,
      sampleType: selectedTest.sampleType,
      priority,
      notes: notes.trim() || "Routine diagnostic request",
    });

    setPatientName("");
    setPatientId("");
    setAge("");
    setNotes("");
  };

  return (
    <div className="lab-form-wrapper">
      <div className="lab-form-card">
        <div className="lab-form-header">
          <div className="selected-icon">🧪</div>
          <div className="welcome-tag">SPECIMEN &amp; ORDER INTAKE</div>
          <h2>New Laboratory Test Request</h2>
          <p>Register a patient sample and assign it directly to the lab queue.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="lab-form-grid">
            <div className="lab-field">
              <label htmlFor="lab-patient-name">Patient Full Name</label>
              <input
                id="lab-patient-name"
                className="lab-input"
                type="text"
                placeholder="e.g. Rohan Verma"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
              />
            </div>

            <div className="lab-field">
              <label htmlFor="lab-patient-mrn">Patient ID / MRN</label>
              <input
                id="lab-patient-mrn"
                className="lab-input"
                type="text"
                placeholder="e.g. MRN-48290"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                required
              />
            </div>

            <div className="lab-field">
              <label htmlFor="lab-patient-age">Age (Years)</label>
              <input
                id="lab-patient-age"
                className="lab-input"
                type="number"
                min="0"
                max="120"
                placeholder="e.g. 42"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
              />
            </div>

            <div className="lab-field">
              <label htmlFor="lab-patient-gender">Gender</label>
              <select
                id="lab-patient-gender"
                className="lab-select"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="lab-field">
              <label htmlFor="lab-doctor">Referring Doctor</label>
              <input
                id="lab-doctor"
                className="lab-input"
                type="text"
                placeholder="Enter doctor name"
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                required
              />
            </div>

            <div className="lab-field">
              <label htmlFor="lab-priority">Priority Level</label>
              <select
                id="lab-priority"
                className="lab-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="STAT">STAT (Immediate)</option>
              </select>
            </div>

            <div className="lab-field full">
              <label htmlFor="lab-test-name">Diagnostic Test Panel</label>
              <select
                id="lab-test-name"
                className="lab-select"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
              >
                {TEST_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name} — {TEST_CATALOG[name].category} ({TEST_CATALOG[name].sampleType})
                  </option>
                ))}
              </select>
            </div>

            <div className="lab-field full">
              <label htmlFor="lab-notes">Clinical Notes / Indication</label>
              <textarea
                id="lab-notes"
                className="lab-textarea"
                placeholder="Symptoms, fasting confirmation, or specimen collection notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="selected-role" style={{ marginTop: "18px" }}>
            <span>🔬</span>
            Department: <strong>{selectedTest.category}</strong> · Specimen:{" "}
            <strong>{selectedTest.sampleType}</strong>
          </div>

          <div className="lab-form-actions">
            <button type="button" className="lab-secondary-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="lab-primary-btn">
              Register Sample &amp; Queue <span>→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ResultEntryForm({ order, staffId, onSave, onCancel }) {
  const catalogEntry = TEST_CATALOG[order.testName];
  const parameters = catalogEntry ? catalogEntry.parameters : [];

  const [values, setValues] = useState(() => {
    const initial = {};
    for (const p of parameters) {
      initial[p.key] = order.results?.[p.key] ?? "";
    }
    return initial;
  });
  const [remarks, setRemarks] = useState(order.remarks || "");

  const handleSubmit = (e) => {
    e.preventDefault();
    const hasCritical = parameters.some(
      (p) => evaluateParameterFlag(p, values[p.key]) === "Critical"
    );
    onSave(order.id, {
      results: values,
      remarks:
        remarks.trim() ||
        (hasCritical
          ? "Critical value detected. Attending physician notified."
          : "All measured parameters reviewed and verified."),
      status: hasCritical ? "Critical" : "Completed",
      verifiedBy: staffId,
    });
  };

  return (
    <div className="lab-form-wrapper">
      <button type="button" className="back-button" onClick={onCancel}>
        ← Back to sample queue
      </button>

      <div className="lab-form-card">
        <div className="lab-form-header">
          <div className="selected-icon">🔬</div>
          <div className="welcome-tag">RESULT ENTRY &amp; VERIFICATION</div>
          <h2>{order.testName}</h2>
          <p>
            Sample <strong>{order.id}</strong> · {order.patientName} ({order.patientId})
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {parameters.map((param) => {
            const val = values[param.key];
            const flag = evaluateParameterFlag(param, val);
            return (
              <div className="lab-param-row" key={param.key}>
                <div>
                  <div className="lab-param-name">{param.label}</div>
                  <div className="lab-param-range">
                    Normal: {param.rangeText} {param.unit}
                  </div>
                </div>

                <input
                  className="lab-input"
                  type="number"
                  step="any"
                  placeholder={`Value (${param.unit})`}
                  value={val}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [param.key]: e.target.value }))
                  }
                  required
                />

                <div className="lab-param-range">{param.unit}</div>

                <div>
                  <span className={`lab-badge ${flag.toLowerCase()}`}>{flag}</span>
                </div>
              </div>
            );
          })}

          <div className="lab-field full" style={{ marginTop: "18px" }}>
            <label htmlFor="lab-result-remarks">Technician Remarks / Clinical Interpretation</label>
            <textarea
              id="lab-result-remarks"
              className="lab-textarea"
              placeholder="Enter observation summary or critical notification note..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <div className="selected-role" style={{ marginTop: "18px" }}>
            <span>🛡️</span>
            Verifying &amp; signing electronically as <strong>{staffId}</strong>
          </div>

          <div className="lab-form-actions">
            <button type="button" className="lab-secondary-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="lab-primary-btn">
              Verify &amp; Publish Report <span>→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
