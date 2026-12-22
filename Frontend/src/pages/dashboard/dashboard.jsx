import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const CARDS = [ //each array contains two things key (property to read the backend response )and the labels(The text to display on the card) 
  ["total", "Total tasks"],
  ["pending", "Pending"],
  ["inProgress", "In progress"],
  ["completed", "Completed"],
  ["overdue", "Overdue"],
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);//stats holds the task count returned by the backend 
  const [error, setError] = useState("");

  useEffect(() => {//here we are fetching statistics 
    api.get("/tasks/stats")
      .then(({ data }) => setStats(data.stats))
      .catch(() => setError("Could not load stats. Refresh to try again."));
  }, []);

  return (
    <div>

      <header>
        <h1>Welcome back, {user.name}</h1>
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
    </div>
  );
}