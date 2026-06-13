import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="home animate-in">
      <h1>College Complaint Management</h1>
      <p>
        Report campus issues, track resolution status, and help staff keep the college running
        smoothly — all in one place.
      </p>
      <Link className="btn btn-primary" to="/roles">
        Get started
      </Link>
    </div>
  );
}
