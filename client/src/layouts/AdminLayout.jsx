import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminLayout() {
  const { logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="admin-body">
      <header className="admin-top">
        <h1>Admin · College Complaints</h1>
        <nav className="admin-nav">
          <NavLink end to="/admin" className={({ isActive }) => (isActive ? "active" : "")}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/complaints" className={({ isActive }) => (isActive ? "active" : "")}>
            Complaints
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => (isActive ? "active" : "")}>
            Users
          </NavLink>
          <NavLink to="/admin/analytics" className={({ isActive }) => (isActive ? "active" : "")}>
            Analytics
          </NavLink>
        </nav>
        <button
          type="button"
          className="btn btn-small"
          style={{ background: "#e2e8f0", color: "#0f172a" }}
          onClick={() => {
            logout();
            nav("/roles");
          }}
        >
          Log out
        </button>
      </header>
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
}
