import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../Avatar";

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <strong>Task Flow</strong>
      <NavLink to="/profile" className="user">
        <Avatar />
        <span>{user.name}</span>
      </NavLink>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/tasks">My tasks</NavLink>
      <button onClick={logout}>Log out</button>
    </aside>
  );
}
