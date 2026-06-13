import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { api } from "../api.js";
import { useEffect, useState } from "react";

function Icon({ children }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      {children}
    </svg>
  );
}

export default function StudentLayout() {
  const { logout } = useAuth();
  const { dark, toggle } = useTheme();
  const nav = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    api("/api/notifications")
      .then((d) => {
        const u = d.notifications?.filter((n) => !n.read).length || 0;
        setUnread(u);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="student-shell">
      <aside className="student-sidebar">
        <div className="student-brand">CCMS · Student</div>
        <NavLink
          to="/student"
          end
          className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
        >
          <Icon>
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </Icon>
          Dashboard
        </NavLink>
        <NavLink
          to="/student/complaints/new"
          className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
        >
          <Icon>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </Icon>
          File complaint
        </NavLink>
        <NavLink
          to="/student/complaints"
          className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
        >
          <Icon>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </Icon>
          My complaints
        </NavLink>
        <NavLink
          to="/student/notifications"
          className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
        >
          <Icon>
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </Icon>
          Notifications
          {unread > 0 && (
            <span className="badge badge-high" style={{ marginLeft: "auto" }}>
              {unread}
            </span>
          )}
        </NavLink>
        <NavLink
          to="/student/profile"
          className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
        >
          <Icon>
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </Icon>
          Profile
        </NavLink>
        <div className="student-sidebar-footer">
          <button type="button" className="btn btn-ghost btn-small" onClick={toggle}>
            {dark ? "Light mode" : "Dark mode"}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => {
              logout();
              nav("/roles");
            }}
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="student-main">
        <Outlet />
      </main>
    </div>
  );
}
