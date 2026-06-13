import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function HelperLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="helper-body">
      <header className="helper-header">
        <strong>Helper · Assigned complaints</strong>
        <span style={{ color: "#737373", fontSize: "0.875rem" }}>{user?.email}</span>
        <button
          type="button"
          onClick={() => {
            logout();
            nav("/roles");
          }}
          style={{ padding: "0.35rem 0.65rem", cursor: "pointer" }}
        >
          Log out
        </button>
      </header>
      <main className="helper-main">
        <Outlet />
      </main>
    </div>
  );
}
