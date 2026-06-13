import { Link } from "react-router-dom";

export default function RoleSelect() {
  return (
    <div className="home animate-in">
      <h1>Choose your role</h1>
      <p>Select how you want to sign in. Each role has its own secure login area.</p>
      <div className="role-grid">
        <Link to="/auth/student/login" className="role-card">
          <h3>Student</h3>
          <p>File complaints, upload files, and track your requests.</p>
        </Link>
        <Link to="/auth/admin/login" className="role-card">
          <h3>Admin</h3>
          <p>Manage users, assign work, and view analytics.</p>
        </Link>
        <Link to="/auth/helper/login" className="role-card">
          <h3>Helper / Staff</h3>
          <p>View assigned tasks and update status with notes.</p>
        </Link>
      </div>
      <p className="link-row" style={{ marginTop: "2rem" }}>
        <Link to="/">← Back home</Link>
      </p>
    </div>
  );
}
