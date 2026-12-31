
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../Avatar";

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-main">

        {/* Profile navigation */}
        <NavLink to="/profile" className="sidebar-user">
          <Avatar />

          <div className="sidebar-user-info">
            <strong>{user?.name || "My profile"}</strong>
          </div>

          <span className="sidebar-user-arrow"></span>
        </NavLink>

        {/* Main navigation */}
        <nav className="sidebar-nav" aria-label="Main navigation">
          <p className="sidebar-nav-heading">WORKSPACE</p>

          <NavLink to="/dashboard" className="sidebar-nav-link">
            <span className="sidebar-nav-icon">▦</span>
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/tasks" className="sidebar-nav-link">
            <span className="sidebar-nav-icon">✓</span>
            <span>My tasks</span>
          </NavLink>
        </nav>
      </div>

      {/* Permanently at the bottom */}
      <button
        type="button"
        className="sidebar-logout"
        onClick={logout}
      >
        <span className="logout-icon">↪</span>
        Log out
      </button>
    </aside>
  );
}
