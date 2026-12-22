import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const CARDS = [
  ["total", "Total tasks"],
  ["pending", "Pending"],
  ["inProgress", "In progress"],
  ["completed", "Completed"],
  ["overdue", "Overdue"],
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/tasks/stats")
      .then(({ data }) => setStats(data.stats))
      .catch(() => setError("Could not load stats. Refresh to try again."));
  }, []);

  return (
    <main className="dashboard">
      <header>
        <h1>Welcome back, {user.name}</h1>
        <button onClick={logout}>Log out</button>
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="stats">
        {CARDS.map(([key, label], i) => (
          <motion.div key={key} className="stat"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}>
            <p>{label}</p>
            <strong>{stats ? stats[key] : "..."}</strong>
          </motion.div>
        ))}
      </div>
    </main>
  );
}