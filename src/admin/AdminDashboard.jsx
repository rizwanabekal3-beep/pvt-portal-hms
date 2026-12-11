import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Stethoscope,
  Users,
  HeartHandshake,
  CalendarCheck,
  FlaskConical,
  Pill,
  ClipboardList,
  BedDouble,
  ArrowRight,
} from "lucide-react";
import { useHospital } from "../context/useHospital";

export default function AdminDashboard() {
  const { doctors, receptions, pharmacyOrders, metrics, settings } = useHospital();

  const departmentDoctorBreakdown = useMemo(() => {
    const counts = {};
    doctors.forEach((doc) => {
      counts[doc.department] = (counts[doc.department] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [doctors]);

  const todayAppointmentsCount = useMemo(() => {
    return receptions.filter(
      (r) =>
        r.visitType === "Scheduled Appointment" ||
        r.appointmentInfo?.toLowerCase().includes("appointment") ||
        r.status !== "Cancelled"
    ).length;
  }, [receptions]);

  const summaryCards = [
    {
      label: "Total Doctors",
      value: metrics.doctors.total,
      status: `${metrics.doctors.available} available · ${metrics.doctors.onDuty} on duty`,
      dot: "green",
      icon: Stethoscope,
      to: "/admin/doctors",
    },
    {
      label: "Total Patients",
      value: metrics.patients.total,
      status: `${metrics.patients.admitted} admitted · ${metrics.patients.newPatients} new`,
      dot: "orange",
      icon: Users,
      to: "/admin/patients",
    },
    {
      label: "Total Nurses",
      value: metrics.nurses.total,
      status: `${metrics.nurses.onDuty} on duty · ${metrics.nurses.assigned} assigned`,
      dot: "green",
      icon: HeartHandshake,
      to: "/admin/nurses",
    },
    {
      label: "Total Appointments",
      value: todayAppointmentsCount,
      status: `${metrics.reception.waiting} waiting · ${metrics.reception.checkedIn} checked-in`,
      dot: "orange",
      icon: CalendarCheck,
      to: "/admin/reception",
    },
    {
      label: "Laboratory Tests",
      value: metrics.lab.total,
      status: `${metrics.lab.pending} pending · ${metrics.lab.processing} processing`,
      dot: metrics.lab.pending > 0 ? "orange" : "green",
      icon: FlaskConical,
      to: "/admin/lab",
    },
    {
      label: "Pharmacy Orders",
      value: pharmacyOrders.length,
      status: `${metrics.pharmacy.pendingOrders} pending · ${metrics.pharmacy.outOfStock} out of stock`,
      dot: metrics.pharmacy.outOfStock > 0 ? "red" : "orange",
      icon: Pill,
      to: "/admin/pharmacy",
    },
    {
      label: "Reception Bookings",
      value: metrics.reception.total,
      status: `${metrics.reception.completed} completed · ${metrics.reception.newRegistrations} new`,
      dot: "green",
      icon: ClipboardList,
      to: "/admin/reception",
    },
    {
      label: "Available Beds",
      value: metrics.beds.available,
      status: `${metrics.beds.occupied} of ${metrics.beds.total} beds occupied`,
      dot: metrics.beds.available <= 10 ? "red" : "green",
      icon: BedDouble,
      to: "/admin/patients",
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">CENTRAL CONTROL PANEL</span>
          <h1>Hospital Admin Dashboard</h1>
          <p>
            Real-time operational summary for {settings.hospitalName} across all clinical and
            support departments.
          </p>
        </div>
        <div className="page-header__actions">
          <Link to="/admin/reports" className="btn-secondary">
            View Reports
          </Link>
          <Link to="/admin/patients" className="btn-primary">
            Manage Patients
          </Link>
        </div>
      </div>

      <section aria-label="Hospital summary metrics" className="summary-grid">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="summary-card summary-card--clickable"
            >
              <div className="summary-card__top">
                <span className="summary-card__label">{card.label}</span>
                <span className="summary-card__icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>
              <div className="summary-card__value">{card.value}</div>
              <div className="summary-card__status">
                <span className={`status-dot status-dot--${card.dot}`} aria-hidden="true" />
                <span>{card.status}</span>
              </div>
            </Link>
          );
        })}
      </section>

      <section aria-labelledby="dept-overview-heading">
        <div className="section-heading">
          <h2 id="dept-overview-heading">Hospital Department Overview</h2>
          <div className="section-heading__legend">
            <span className="legend-item">
              <span className="legend-dot legend-dot--green" aria-hidden="true" />
              Active / Available / Completed
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot--orange" aria-hidden="true" />
              Pending / Processing / Low Stock
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot--red" aria-hidden="true" />
              Critical / Unavailable / Out of Stock
            </span>
          </div>
        </div>

        <div className="overview-grid">
          {/* 1. Doctors Card */}
          <article className="dept-overview-card">
            <div className="dept-overview-card__header">
              <div className="dept-overview-card__title">
                <div className="dept-overview-card__icon">
                  <Stethoscope size={19} aria-hidden="true" />
                </div>
                <div>
                  <h3>Doctors</h3>
                  <span>Medical Staff Coverage</span>
                </div>
              </div>
              <Link to="/admin/doctors" className="btn-ghost">
                Manage <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="dept-metrics-list">
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Total Doctors</span>
                <span className="dept-metric-pill__val">{metrics.doctors.total}</span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Available Doctors</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--green" aria-hidden="true" />
                  {metrics.doctors.available}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Currently On Duty</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--green" aria-hidden="true" />
                  {metrics.doctors.onDuty}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Unavailable</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--red" aria-hidden="true" />
                  {metrics.doctors.unavailable}
                </span>
              </div>
            </div>

            <div className="dept-breakdown">
              <div className="dept-breakdown__title">Department-wise Doctors</div>
              <div className="dept-chip-list">
                {departmentDoctorBreakdown.map(([dept, count]) => (
                  <span key={dept} className="dept-chip">
                    {dept}: {count}
                  </span>
                ))}
              </div>
            </div>
          </article>

          {/* 2. Laboratory Card */}
          <article className="dept-overview-card">
            <div className="dept-overview-card__header">
              <div className="dept-overview-card__title">
                <div className="dept-overview-card__icon">
                  <FlaskConical size={19} aria-hidden="true" />
                </div>
                <div>
                  <h3>Laboratory</h3>
                  <span>Diagnostics &amp; Testing Queue</span>
                </div>
              </div>
              <Link to="/admin/lab" className="btn-ghost">
                Manage <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="dept-metrics-list">
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Total Lab Tests</span>
                <span className="dept-metric-pill__val">{metrics.lab.total}</span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Pending Tests</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--orange" aria-hidden="true" />
                  {metrics.lab.pending}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Currently Processing</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--orange" aria-hidden="true" />
                  {metrics.lab.processing}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Completed Tests</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--green" aria-hidden="true" />
                  {metrics.lab.completed}
                </span>
              </div>
            </div>
          </article>

          {/* 3. Pharmacy Card */}
          <article className="dept-overview-card">
            <div className="dept-overview-card__header">
              <div className="dept-overview-card__title">
                <div className="dept-overview-card__icon">
                  <Pill size={19} aria-hidden="true" />
                </div>
                <div>
                  <h3>Pharmacy</h3>
                  <span>Medicine Stock &amp; Orders</span>
                </div>
              </div>
              <Link to="/admin/pharmacy" className="btn-ghost">
                Manage <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="dept-metrics-list">
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Total Medicines</span>
                <span className="dept-metric-pill__val">{metrics.pharmacy.total}</span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Available Stock</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--green" aria-hidden="true" />
                  {metrics.pharmacy.available}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Low-Stock Medicines</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--orange" aria-hidden="true" />
                  {metrics.pharmacy.lowStock}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Out-of-Stock</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--red" aria-hidden="true" />
                  {metrics.pharmacy.outOfStock}
                </span>
              </div>
            </div>

            <div className="dept-breakdown">
              <div className="dept-chip-list">
                <span className="dept-chip">
                  Pending Medicine Orders: {metrics.pharmacy.pendingOrders}
                </span>
              </div>
            </div>
          </article>

          {/* 4. Reception Card */}
          <article className="dept-overview-card">
            <div className="dept-overview-card__header">
              <div className="dept-overview-card__title">
                <div className="dept-overview-card__icon">
                  <ClipboardList size={19} aria-hidden="true" />
                </div>
                <div>
                  <h3>Reception</h3>
                  <span>Front Desk &amp; Check-ins</span>
                </div>
              </div>
              <Link to="/admin/reception" className="btn-ghost">
                Manage <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="dept-metrics-list">
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Today&apos;s Registrations</span>
                <span className="dept-metric-pill__val">{metrics.reception.total}</span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Today&apos;s Appointments</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--teal" aria-hidden="true" />
                  {todayAppointmentsCount}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Waiting Patients</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--orange" aria-hidden="true" />
                  {metrics.reception.waiting}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Completed Registrations</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--green" aria-hidden="true" />
                  {metrics.reception.completed}
                </span>
              </div>
            </div>
          </article>

          {/* 5. Patients Card */}
          <article className="dept-overview-card">
            <div className="dept-overview-card__header">
              <div className="dept-overview-card__title">
                <div className="dept-overview-card__icon">
                  <Users size={19} aria-hidden="true" />
                </div>
                <div>
                  <h3>Patients</h3>
                  <span>Admissions &amp; Care Status</span>
                </div>
              </div>
              <Link to="/admin/patients" className="btn-ghost">
                Manage <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="dept-metrics-list">
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Registered Patients</span>
                <span className="dept-metric-pill__val">{metrics.patients.total}</span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">New Patients</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--teal" aria-hidden="true" />
                  {metrics.patients.newPatients}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Currently Admitted</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--orange" aria-hidden="true" />
                  {metrics.patients.admitted}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Discharged Patients</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--green" aria-hidden="true" />
                  {metrics.patients.discharged}
                </span>
              </div>
            </div>
          </article>

          {/* 6. Nurses Card */}
          <article className="dept-overview-card">
            <div className="dept-overview-card__header">
              <div className="dept-overview-card__title">
                <div className="dept-overview-card__icon">
                  <HeartHandshake size={19} aria-hidden="true" />
                </div>
                <div>
                  <h3>Nurses</h3>
                  <span>Ward &amp; Shift Roster</span>
                </div>
              </div>
              <Link to="/admin/nurses" className="btn-ghost">
                Manage <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="dept-metrics-list">
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Total Nurses</span>
                <span className="dept-metric-pill__val">{metrics.nurses.total}</span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Nurses On Duty</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--green" aria-hidden="true" />
                  {metrics.nurses.onDuty}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Nurses Off Duty</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--red" aria-hidden="true" />
                  {metrics.nurses.offDuty}
                </span>
              </div>
              <div className="dept-metric-pill">
                <span className="dept-metric-pill__label">Assigned Nurses</span>
                <span className="dept-metric-pill__val">
                  <span className="status-dot status-dot--green" aria-hidden="true" />
                  {metrics.nurses.assigned}
                </span>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
