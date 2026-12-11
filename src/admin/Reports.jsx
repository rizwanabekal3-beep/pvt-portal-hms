import { useMemo, useState } from "react";
import { Download, Printer, BarChart3, Activity, BedDouble, CheckCircle2 } from "lucide-react";
import { useHospital } from "../context/useHospital";
import { DEPARTMENTS } from "../data/hospitalData";
import StatusBadge from "../components/StatusBadge";

function pct(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export default function Reports() {
  const { doctors, patients, nurses, receptions, metrics, settings } = useHospital();
  const [selectedDept, setSelectedDept] = useState("All");

  const departmentReportRows = useMemo(() => {
    const list = selectedDept === "All" ? DEPARTMENTS : [selectedDept];
    return list.map((dept) => {
      const docCount = doctors.filter((d) => d.department === dept).length;
      const docAvail = doctors.filter(
        (d) => d.department === dept && d.availability === "Available"
      ).length;
      const patCount = patients.filter((p) => p.department === dept).length;
      const patAdmitted = patients.filter(
        (p) => p.department === dept && p.admissionStatus === "Admitted"
      ).length;
      const nurseOnDuty = nurses.filter(
        (n) => n.department === dept && n.dutyStatus === "On Duty"
      ).length;
      const recCount = receptions.filter((r) => r.department === dept).length;

      return {
        dept,
        docCount,
        docAvail,
        patCount,
        patAdmitted,
        nurseOnDuty,
        recCount,
        status: docAvail > 0 ? "Available" : docCount > 0 ? "Unavailable" : "Pending",
      };
    });
  }, [selectedDept, doctors, patients, nurses, receptions]);

  const handleExportCsv = () => {
    const header = [
      "Department",
      "Total Doctors",
      "Available Doctors",
      "Total Patients",
      "Admitted Patients",
      "Nurses On Duty",
      "Reception Visits",
    ].join(",");
    const rows = departmentReportRows.map((r) =>
      [r.dept, r.docCount, r.docAvail, r.patCount, r.patAdmitted, r.nurseOnDuty, r.recCount].join(
        ","
      )
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `medicare-hospital-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const bedOccupancyPct = pct(metrics.beds.occupied, metrics.beds.total);
  const labCompletionPct = pct(metrics.lab.completed, metrics.lab.total);
  const pharmacyHealthyPct = pct(metrics.pharmacy.available, metrics.pharmacy.total);
  const doctorAvailPct = pct(metrics.doctors.available, metrics.doctors.total);
  const nurseDutyPct = pct(metrics.nurses.onDuty, metrics.nurses.total);

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">ANALYTICS &amp; COMPLIANCE</span>
          <h1>Hospital Reports</h1>
          <p>
            Operational performance metrics and department-level staffing &amp; patient summaries
            for {settings.hospitalName}.
          </p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" />
            Print Summary
          </button>
          <button type="button" className="btn-primary" onClick={handleExportCsv}>
            <Download size={16} aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="summary-grid summary-grid--4">
        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Bed Occupancy</span>
            <span className="summary-card__icon">
              <BedDouble size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{bedOccupancyPct}%</div>
          <div className="summary-card__status">
            {metrics.beds.occupied} / {metrics.beds.total} beds in use
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Lab Completion Rate</span>
            <span className="summary-card__icon">
              <CheckCircle2 size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{labCompletionPct}%</div>
          <div className="summary-card__status">
            {metrics.lab.completed} of {metrics.lab.total} tests finalized
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Doctor Availability</span>
            <span className="summary-card__icon">
              <Activity size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{doctorAvailPct}%</div>
          <div className="summary-card__status">
            {metrics.doctors.available} of {metrics.doctors.total} doctors available
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__top">
            <span className="summary-card__label">Pharmacy Stock Health</span>
            <span className="summary-card__icon">
              <BarChart3 size={20} aria-hidden="true" />
            </span>
          </div>
          <div className="summary-card__value">{pharmacyHealthyPct}%</div>
          <div className="summary-card__status">
            {metrics.pharmacy.available} of {metrics.pharmacy.total} adequately stocked
          </div>
        </div>
      </div>

      <div className="reports-grid" style={{ marginBottom: 22 }}>
        <section className="settings-card" aria-label="Operational indicators">
          <h2>Key Performance Indicators</h2>
          <p className="settings-card__desc">
            Live utilization ratios derived from active department rosters and queues.
          </p>

          <div className="progress-row">
            <div className="progress-row__head">
              <span>Doctor Availability Rate</span>
              <span>{doctorAvailPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${doctorAvailPct}%` }} />
            </div>
          </div>

          <div className="progress-row">
            <div className="progress-row__head">
              <span>Nursing Active Shift Coverage</span>
              <span>{nurseDutyPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${nurseDutyPct}%` }} />
            </div>
          </div>

          <div className="progress-row">
            <div className="progress-row__head">
              <span>Laboratory Test Completion</span>
              <span>{labCompletionPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${labCompletionPct}%` }} />
            </div>
          </div>

          <div className="progress-row">
            <div className="progress-row__head">
              <span>Hospital Bed Utilization</span>
              <span>{bedOccupancyPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${bedOccupancyPct}%` }} />
            </div>
          </div>
        </section>

        <section className="settings-card" aria-label="Alert highlights">
          <h2>Critical Operational Highlights</h2>
          <p className="settings-card__desc">
            Items requiring administrative review across departments.
          </p>

          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-item__label">Out-of-Stock Medicines</span>
              <span className="detail-item__value">
                <StatusBadge
                  status={`${metrics.pharmacy.outOfStock} Critical`}
                  tone={metrics.pharmacy.outOfStock > 0 ? "red" : "green"}
                />
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Low-Stock Medicines</span>
              <span className="detail-item__value">
                <StatusBadge
                  status={`${metrics.pharmacy.lowStock} Warning`}
                  tone={metrics.pharmacy.lowStock > 0 ? "orange" : "green"}
                />
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Pending Lab Tests</span>
              <span className="detail-item__value">
                <StatusBadge
                  status={`${metrics.lab.pending} Pending`}
                  tone={metrics.lab.pending > 0 ? "orange" : "green"}
                />
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Waiting at Reception</span>
              <span className="detail-item__value">
                <StatusBadge
                  status={`${metrics.reception.waiting} Waiting`}
                  tone={metrics.reception.waiting > 0 ? "orange" : "green"}
                />
              </span>
            </div>
          </div>
        </section>
      </div>

      <section className="panel-card" aria-label="Departmental breakdown report">
        <div className="panel-toolbar">
          <div>
            <h2 style={{ fontSize: 17, margin: 0 }}>Department-wise Operational Report</h2>
          </div>
          <select
            className="filter-select"
            aria-label="Filter report by department"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div tabIndex={0} role="region" aria-label="Department report table" className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Doctors (Avail / Total)</th>
                <th>Patients (Admitted / Total)</th>
                <th>Nurses On Duty</th>
                <th>Reception Visits</th>
                <th>Coverage Status</th>
              </tr>
            </thead>
            <tbody>
              {departmentReportRows.map((row) => (
                <tr key={row.dept}>
                  <td>
                    <span className="cell-title">{row.dept}</span>
                  </td>
                  <td data-label="Doctors">
                    {row.docAvail} / {row.docCount}
                  </td>
                  <td data-label="Patients">
                    {row.patAdmitted} / {row.patCount}
                  </td>
                  <td data-label="Nurses On Duty">{row.nurseOnDuty}</td>
                  <td data-label="Reception Visits">{row.recCount}</td>
                  <td data-label="Coverage Status">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
