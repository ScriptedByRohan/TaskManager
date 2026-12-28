import { useAuth } from "../context/AuthContext";

export default function Avatar() {
  const { user } = useAuth();

  return user.avatar ? (
    <img className="avatar small" src={user.avatar} alt="" />
  ) : (
    <div className="avatar small">{user.name[0].toUpperCase()}</div>
  );
}
