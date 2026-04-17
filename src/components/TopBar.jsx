import { Link, useNavigate } from "react-router-dom";
import { getUser, logout } from "../api.js";

export default function TopBar() {
  const nav = useNavigate();
  const user = getUser();

  const handleLogout = () => {
    logout();
    nav("/login");
  };

  return (
    <header className="topbar">
      <Link to="/dashboard" className="brand">
        <span className="brand-dot" />
        Scan2Review
      </Link>
      <div className="topbar-right">
        {user && <span className="muted">{user.email}</span>}
        <button className="btn-ghost" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </header>
  );
}
