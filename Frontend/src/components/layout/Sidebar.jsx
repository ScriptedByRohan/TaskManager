import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Sidebar() {
  const { logout } = useAuth();

  return (
    <aside className="sidebar">
      <strong>Task Flow</strong>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/tasks">My tasks</NavLink>
      <NavLink to="/profile">Profile</NavLink>
      <button onClick={logout}>Log out</button>
    </aside>
  );
}
