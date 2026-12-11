const TONE_MAP = {
  // Green: Active / Available / Completed
  Available: "green",
  "On Duty": "green",
  Completed: "green",
  Discharged: "green",
  Fulfilled: "green",
  Assigned: "green",
  "Checked-in": "teal",

  // Orange: Pending / Processing / Low Stock / Warning
  Pending: "orange",
  Processing: "orange",
  "Low Stock": "orange",
  Waiting: "orange",
  "In Surgery": "orange",
  Admitted: "orange",
  New: "blue",
  Urgent: "orange",

  // Red: Critical / Unavailable / Out of Stock / Off Duty
  Unavailable: "red",
  "Out of Stock": "red",
  "Off Duty": "red",
  Unassigned: "red",
  Cancelled: "red",
};

export default function StatusBadge({ status, tone }) {
  const resolvedTone = tone || TONE_MAP[status] || "neutral";
  return (
    <span className={`status-badge status-badge--${resolvedTone}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
