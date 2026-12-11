export const LAB_SESSION_KEY = "medicare_lab_session";
export const LAB_ORDERS_KEY = "medicare_lab_orders_v1";

export function getLabSession() {
  try {
    const raw =
      sessionStorage.getItem(LAB_SESSION_KEY) ||
      localStorage.getItem(LAB_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLabSession(session, remember = false) {
  const payload = JSON.stringify(session);
  sessionStorage.setItem(LAB_SESSION_KEY, payload);
  if (remember) {
    localStorage.setItem(LAB_SESSION_KEY, payload);
  } else {
    localStorage.removeItem(LAB_SESSION_KEY);
  }
}

export function clearLabSession() {
  sessionStorage.removeItem(LAB_SESSION_KEY);
  localStorage.removeItem(LAB_SESSION_KEY);
}

export const TEST_CATALOG = {
  "Complete Blood Count (CBC)": {
    category: "Hematology",
    sampleType: "Whole Blood (EDTA)",
    parameters: [
      { key: "hb", label: "Hemoglobin (Hb)", unit: "g/dL", min: 12.0, max: 17.5, rangeText: "12.0 - 17.5" },
      { key: "wbc", label: "WBC Count", unit: "×10³/µL", min: 4.0, max: 11.0, rangeText: "4.0 - 11.0" },
      { key: "rbc", label: "RBC Count", unit: "×10⁶/µL", min: 4.2, max: 5.9, rangeText: "4.2 - 5.9" },
      { key: "plt", label: "Platelet Count", unit: "×10³/µL", min: 150, max: 450, rangeText: "150 - 450" },
    ],
  },
  "Lipid Profile": {
    category: "Biochemistry",
    sampleType: "Serum (Fasting)",
    parameters: [
      { key: "chol", label: "Total Cholesterol", unit: "mg/dL", min: 0, max: 200, rangeText: "< 200" },
      { key: "ldl", label: "LDL Cholesterol", unit: "mg/dL", min: 0, max: 100, rangeText: "< 100" },
      { key: "hdl", label: "HDL Cholesterol", unit: "mg/dL", min: 40, max: 120, rangeText: ">= 40" },
      { key: "tg", label: "Triglycerides", unit: "mg/dL", min: 0, max: 150, rangeText: "< 150" },
    ],
  },
  "Liver Function Test (LFT)": {
    category: "Biochemistry",
    sampleType: "Serum",
    parameters: [
      { key: "bili", label: "Total Bilirubin", unit: "mg/dL", min: 0.2, max: 1.2, rangeText: "0.2 - 1.2" },
      { key: "alt", label: "ALT (SGPT)", unit: "U/L", min: 7, max: 56, rangeText: "7 - 56" },
      { key: "ast", label: "AST (SGOT)", unit: "U/L", min: 10, max: 40, rangeText: "10 - 40" },
      { key: "alp", label: "Alkaline Phosphatase", unit: "U/L", min: 44, max: 147, rangeText: "44 - 147" },
    ],
  },
  "Thyroid Panel (TSH / T3 / T4)": {
    category: "Immunology",
    sampleType: "Serum",
    parameters: [
      { key: "tsh", label: "TSH", unit: "mIU/L", min: 0.4, max: 4.5, rangeText: "0.40 - 4.50" },
      { key: "ft3", label: "Free T3", unit: "pg/mL", min: 2.3, max: 4.2, rangeText: "2.3 - 4.2" },
      { key: "ft4", label: "Free T4", unit: "ng/dL", min: 0.8, max: 1.8, rangeText: "0.8 - 1.8" },
    ],
  },
  "HbA1c & Fasting Glucose": {
    category: "Biochemistry",
    sampleType: "Whole Blood / Fluoride",
    parameters: [
      { key: "hba1c", label: "HbA1c", unit: "%", min: 4.0, max: 5.6, rangeText: "4.0 - 5.6" },
      { key: "fpg", label: "Fasting Plasma Glucose", unit: "mg/dL", min: 70, max: 99, rangeText: "70 - 99" },
    ],
  },
  "Urine Routine & Culture": {
    category: "Microbiology",
    sampleType: "Urine (Midstream)",
    parameters: [
      { key: "ph", label: "Urine pH", unit: "pH", min: 4.5, max: 8.0, rangeText: "4.5 - 8.0" },
      { key: "sg", label: "Specific Gravity", unit: "ratio", min: 1.005, max: 1.03, rangeText: "1.005 - 1.030" },
      { key: "pus", label: "Pus Cells", unit: "/HPF", min: 0, max: 5, rangeText: "0 - 5" },
    ],
  },
};

export const INITIAL_LAB_ORDERS = [
  {
    id: "LAB-2026-101",
    patientName: "Aarav Sharma",
    patientId: "MRN-48210",
    age: 34,
    gender: "Male",
    doctor: "Dr. Sarah Jenkins",
    testName: "Complete Blood Count (CBC)",
    category: "Hematology",
    sampleType: "Whole Blood (EDTA)",
    priority: "STAT",
    status: "Pending",
    orderedAt: "2026-12-11 09:15 AM",
    notes: "Pre-operative evaluation for appendectomy",
    results: null,
    remarks: "",
    verifiedBy: "",
  },
  {
    id: "LAB-2026-102",
    patientName: "Priya Nair",
    patientId: "MRN-48219",
    age: 52,
    gender: "Female",
    doctor: "Dr. Arun Mehta",
    testName: "Lipid Profile",
    category: "Biochemistry",
    sampleType: "Serum (Fasting)",
    priority: "Routine",
    status: "In Progress",
    orderedAt: "2026-12-11 09:42 AM",
    notes: "Annual cardiac risk follow-up",
    results: null,
    remarks: "",
    verifiedBy: "",
  },
  {
    id: "LAB-2026-103",
    patientName: "Marcus Vance",
    patientId: "MRN-48195",
    age: 61,
    gender: "Male",
    doctor: "Dr. Elena Rostova",
    testName: "HbA1c & Fasting Glucose",
    category: "Biochemistry",
    sampleType: "Whole Blood / Fluoride",
    priority: "Urgent",
    status: "Critical",
    orderedAt: "2026-12-11 08:20 AM",
    notes: "Uncontrolled hyperglycemia check",
    results: {
      hba1c: "9.4",
      fpg: "242",
    },
    remarks: "Critically elevated fasting glucose and HbA1c. Notified attending physician immediately.",
    verifiedBy: "LAB-101",
    completedAt: "2026-12-11 10:05 AM",
  },
  {
    id: "LAB-2026-104",
    patientName: "Meera Krishnan",
    patientId: "MRN-48234",
    age: 28,
    gender: "Female",
    doctor: "Dr. Kabir Rao",
    testName: "Thyroid Panel (TSH / T3 / T4)",
    category: "Immunology",
    sampleType: "Serum",
    priority: "Routine",
    status: "Completed",
    orderedAt: "2026-12-11 08:50 AM",
    notes: "Fatigue & weight fluctuation workup",
    results: {
      tsh: "2.15",
      ft3: "3.1",
      ft4: "1.2",
    },
    remarks: "All thyroid parameters within normal euthyroid reference limits.",
    verifiedBy: "LAB-104",
    completedAt: "2026-12-11 11:10 AM",
  },
  {
    id: "LAB-2026-105",
    patientName: "Daniel Brooks",
    patientId: "MRN-48241",
    age: 45,
    gender: "Male",
    doctor: "Dr. Sarah Jenkins",
    testName: "Liver Function Test (LFT)",
    category: "Biochemistry",
    sampleType: "Serum",
    priority: "Urgent",
    status: "Pending",
    orderedAt: "2026-12-11 11:30 AM",
    notes: "Right upper quadrant discomfort",
    results: null,
    remarks: "",
    verifiedBy: "",
  },
  {
    id: "LAB-2026-106",
    patientName: "Fatima Al-Zahra",
    patientId: "MRN-48255",
    age: 39,
    gender: "Female",
    doctor: "Dr. Elena Rostova",
    testName: "Urine Routine & Culture",
    category: "Microbiology",
    sampleType: "Urine (Midstream)",
    priority: "Routine",
    status: "In Progress",
    orderedAt: "2026-12-11 12:05 PM",
    notes: "Suspected UTI",
    results: null,
    remarks: "",
    verifiedBy: "",
  },
];

export const LAB_EQUIPMENT = [
  {
    id: "EQ-01",
    name: "Sysmex XN-1000 Hematology Analyzer",
    department: "Hematology",
    status: "Online",
    qcStatus: "QC Passed (07:30 AM)",
    reagentLevel: 86,
  },
  {
    id: "EQ-02",
    name: "Cobas c501 Biochemistry Analyzer",
    department: "Biochemistry",
    status: "Online",
    qcStatus: "QC Passed (07:45 AM)",
    reagentLevel: 72,
  },
  {
    id: "EQ-03",
    name: "ARCHITECT i1000SR Immunoassay",
    department: "Immunology",
    status: "Calibrating",
    qcStatus: "Calibration Due 04:00 PM",
    reagentLevel: 44,
  },
  {
    id: "EQ-04",
    name: "VITEK 2 Compact Microbiology",
    department: "Microbiology",
    status: "Online",
    qcStatus: "QC Passed (08:00 AM)",
    reagentLevel: 91,
  },
];

export function evaluateParameterFlag(param, rawValue) {
  if (rawValue === "" || rawValue === null || rawValue === undefined) {
    return "Pending";
  }
  const num = Number(rawValue);
  if (Number.isNaN(num)) return "Normal";
  if (num < param.min) return "Low";
  if (num > param.max) {
    if (param.max > 0 && num > param.max * 1.35) return "Critical";
    return "High";
  }
  return "Normal";
}
