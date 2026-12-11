import { useMemo, useState } from "react";
import {
  Bell,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Info,
  CheckCheck,
  Trash2,
} from "lucide-react";
import { useHospital } from "../context/useHospital";
import StatusBadge from "../components/StatusBadge";

const SEVERITY_ICONS = {
  critical: AlertCircle,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
};

export default function Notifications() {
  const {
    notifications,
    metrics,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
  } = useHospital();

  const [filter, setFilter] = useState("All");

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "Unread") return !n.read;
      if (filter === "Critical") return n.severity === "critical";
      if (filter === "Warning") return n.severity === "warning";
      return true;
    });
  }, [notifications, filter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">ALERTS &amp; ACTIVITY LOG</span>
          <h1>Notifications</h1>
          <p>
            Monitor critical stock alerts, urgent laboratory requests, and hospital updates.
          </p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn-secondary" onClick={clearReadNotifications}>
            <Trash2 size={16} aria-hidden="true" />
            Clear Read
          </button>
          <button type="button" className="btn-primary" onClick={markAllNotificationsRead}>
            <CheckCheck size={16} aria-hidden="true" />
            Mark All Read
          </button>
        </div>
      </div>

      <section className="panel-card" aria-label="Notification center">
        <div className="panel-toolbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Bell size={18} color="var(--mc-teal)" aria-hidden="true" />
            <strong>
              {metrics.unreadNotifications} Unread{" "}
              {metrics.unreadNotifications === 1 ? "Notification" : "Notifications"}
            </strong>
          </div>

          <select
            className="filter-select"
            aria-label="Filter notifications"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Notifications ({notifications.length})</option>
            <option value="Unread">Unread Only ({metrics.unreadNotifications})</option>
            <option value="Critical">Critical Alerts</option>
            <option value="Warning">Warnings</option>
          </select>
        </div>

        <div className="notif-list">
          {filtered.length > 0 ? (
            filtered.map((n) => {
              const Icon = SEVERITY_ICONS[n.severity] || Info;
              return (
                <article
                  key={n.id}
                  className={`notif-item ${n.read ? "" : "is-unread"}`}
                >
                  <div className="notif-item__body">
                    <div className={`notif-item__icon notif-item__icon--${n.severity || "info"}`}>
                      <Icon size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <div className="notif-item__title">{n.title}</div>
                      <p className="notif-item__msg">{n.message}</p>
                      <div className="notif-item__meta">
                        <span>{n.department}</span>
                        <span>·</span>
                        <span>{n.time}</span>
                        {!n.read ? <StatusBadge status="New" tone="teal" /> : null}
                      </div>
                    </div>
                  </div>

                  {!n.read ? (
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      Mark read
                    </button>
                  ) : (
                    <span style={{ fontSize: 12, color: "var(--mc-muted)" }}>Read</span>
                  )}
                </article>
              );
            })
          ) : (
            <div className="empty-state">No notifications in this view.</div>
          )}
        </div>
      </section>
    </div>
  );
}
