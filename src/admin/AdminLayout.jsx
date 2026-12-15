
import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Stethoscope,
  FlaskConical,
  Pill,
  ClipboardList,
  Users,
  HeartHandshake,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  Search,
  Calendar,
  Menu,
  X,
  ShieldCheck,
  Cross,
  UserPlus,
} from "lucide-react";

import { useAuth } from "../auth/useAuth";
import { useHospital } from "../context/useHospital";

const NAV_ITEMS = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Staff Management", path: "/admin/staff", icon: UserPlus },
  { label: "Doctors", path: "/admin/doctors", icon: Stethoscope },
  { label: "Laboratory", path: "/admin/lab", icon: FlaskConical },
  { label: "Pharmacy", path: "/admin/pharmacy", icon: Pill },
  { label: "Reception", path: "/admin/reception", icon: ClipboardList },
  { label: "Patients", path: "/admin/patients", icon: Users },
  { label: "Nurses", path: "/admin/nurses", icon: HeartHandshake },
  { label: "Reports", path: "/admin/reports", icon: BarChart3 },
  {
    label: "Notifications",
    path: "/admin/notifications",
    icon: Bell,
    showBadge: true,
  },
  { label: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminLayout() {
  const { session, logout } = useAuth();

  const {
    doctors,
    patients,
    labTests,
    medicines,
    nurses,
    receptions,
    metrics,
    settings,
  } = useHospital();

  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const searchBoxRef = useRef(null);

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, []);

  // Close mobile sidebar using Escape
  useEffect(() => {
    if (!sidebarOpen) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target)
      ) {
        setSearchFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Global search
  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();

    if (!q) return [];

    const matches = [];

    doctors.forEach((d) => {
      if (
        d.name.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q)
      ) {
        matches.push({
          id: d.id,
          title: d.name,
          meta: `${d.department} · ${d.availability}`,
          category: "Doctor",
          path: "/admin/doctors",
        });
      }
    });

    patients.forEach((p) => {
      if (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
      ) {
        matches.push({
          id: p.id,
          title: p.name,
          meta: `${p.id} · ${p.admissionStatus}`,
          category: "Patient",
          path: "/admin/patients",
        });
      }
    });

    labTests.forEach((t) => {
      if (
        t.testName.toLowerCase().includes(q) ||
        t.patientName.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      ) {
        matches.push({
          id: t.id,
          title: t.testName,
          meta: `${t.patientName} · ${t.status}`,
          category: "Lab",
          path: "/admin/lab",
        });
      }
    });

    medicines.forEach((m) => {
      if (
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      ) {
        matches.push({
          id: m.id,
          title: m.name,
          meta: `${m.quantity} ${m.unit} · ${m.category}`,
          category: "Pharmacy",
          path: "/admin/pharmacy",
        });
      }
    });

    nurses.forEach((n) => {
      if (
        n.name.toLowerCase().includes(q) ||
        n.assignedWard.toLowerCase().includes(q)
      ) {
        matches.push({
          id: n.id,
          title: n.name,
          meta: `${n.assignedWard} · ${n.dutyStatus}`,
          category: "Nurse",
          path: "/admin/nurses",
        });
      }
    });

    receptions.forEach((r) => {
      if (
        r.patientName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      ) {
        matches.push({
          id: r.id,
          title: `${r.patientName} (${r.id})`,
          meta: `${r.department} · ${r.status}`,
          category: "Reception",
          path: "/admin/reception",
        });
      }
    });

    return matches.slice(0, 8);
  }, [
    globalQuery,
    doctors,
    patients,
    labTests,
    medicines,
    nurses,
    receptions,
  ]);

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const adminName = settings.adminName || session?.name || "Admin";

  const adminInitials = adminName
    .replace(/^Dr\.\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <div className="admin-shell">
      {sidebarOpen ? (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}
        aria-label="Admin Portal Navigation"
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand__logo">
            <Cross size={20} strokeWidth={2.5} aria-hidden="true" />
          </div>

          <div className="sidebar-brand__text">
            <span className="sidebar-brand__name">MediCare</span>
            <span className="sidebar-brand__sub">
              Admin Control Portal
            </span>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav">
          <ul className="sidebar-nav__list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? "is-active" : ""}`
                    }
                  >
                    <Icon
                      size={18}
                      className="sidebar-link__icon"
                      aria-hidden="true"
                    />

                    <span className="sidebar-link__label">
                      {item.label}
                    </span>

                    {item.showBadge &&
                    metrics.unreadNotifications > 0 ? (
                      <span
                        className="sidebar-badge"
                        aria-label={`${metrics.unreadNotifications} unread`}
                      >
                        {metrics.unreadNotifications}
                      </span>
                    ) : null}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-role-pill">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Admin Session Active</span>
          </div>

          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
              aria-controls="admin-sidebar"
            >
              <Menu size={20} aria-hidden="true" />
            </button>

            <div className="topbar-welcome">
              <p className="topbar-welcome__title">
                Welcome back, Admin!
              </p>

              <span className="topbar-welcome__date">
                <Calendar size={13} aria-hidden="true" />
                {formattedDate}
              </span>
            </div>
          </div>

          <div className="admin-topbar__right">
            {/* Global Search */}
            <search className="topbar-search" ref={searchBoxRef}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();

                  if (searchResults.length > 0) {
                    navigate(searchResults[0].path);
                    setSearchFocused(false);
                  }
                }}
              >
                <Search
                  size={16}
                  className="topbar-search__icon"
                  aria-hidden="true"
                />

                <input
                  type="search"
                  placeholder="Search doctors, patients, tests, medicines..."
                  aria-label="Global hospital search"
                  value={globalQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setGlobalQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                />
              </form>

              {searchFocused && globalQuery.trim().length > 0 ? (
                <div
                  className="topbar-search__dropdown"
                  role="region"
                  aria-label="Search results"
                >
                  {searchResults.length > 0 ? (
                    <ul>
                      {searchResults.map((res) => (
                        <li key={`${res.category}-${res.id}`}>
                          <button
                            type="button"
                            onClick={() => {
                              navigate(res.path);
                              setSearchFocused(false);
                              setGlobalQuery("");
                            }}
                          >
                            <span className="search-res-title">
                              {res.title}
                            </span>

                            <span className="search-res-meta">
                              <span className="search-res-tag">
                                {res.category}
                              </span>
                              {res.meta}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="topbar-search__empty">
                      No matching hospital records found.
                    </p>
                  )}
                </div>
              ) : null}
            </search>

            {/* Notifications */}
            <button
              type="button"
              className="topbar-notif-btn"
              onClick={() => navigate("/admin/notifications")}
              aria-label={`Notifications (${metrics.unreadNotifications} unread)`}
              title="View notifications"
            >
              <Bell size={19} aria-hidden="true" />

              {metrics.unreadNotifications > 0 ? (
                <span className="topbar-notif-badge">
                  {metrics.unreadNotifications}
                </span>
              ) : null}
            </button>

            {/* Admin Profile */}
            <button
              type="button"
              className="topbar-profile"
              onClick={() => navigate("/admin/settings")}
              title="Admin Profile & Settings"
            >
              <span
                className="topbar-profile__avatar"
                aria-hidden="true"
              >
                {adminInitials || "AD"}
              </span>

              <span className="topbar-profile__info">
                <strong>{adminName}</strong>
                <span>
                  {session?.userId || settings.adminId} · Admin
                </span>
              </span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
