import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const CARDS = [
  //each array contains two things key (property to read the backend response )and the labels(The text to display on the card)
  ["total", "Total tasks"],
  ["pending", "Pending"],
  ["inProgress", "In progress"],
  ["completed", "Completed"],
  ["overdue", "Overdue"],
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null); //stats holds the task count returned by the backend
  const [error, setError] = useState("");
  const [next, setNext] = useState([]);
  useEffect(() => {
    // Fetch task statistics
    api
      .get("/tasks/stats")
      .then(({ data }) => setStats(data.stats))
      .catch(() => setError("Could not load stats. Refresh to try again."));

    // Fetch upcoming tasks
    api
      .get("/tasks/filter", { params: { sort: "deadline" } })
      .then(({ data }) =>
        setNext(
          data.tasks
            .filter((t) => t.status !== "completed")
            .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt))
            .slice(0, 5),
        ),
      )
      .catch(() => setError("Could not load tasks."));
  }, []);
  return (
    <div>
      <header className="greeting">
        <h1>Welcome Back, {user.name}</h1>
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="stats">
        {CARDS.map(([key, label], i) => (
          <motion.div
            key={key}
            className="stat"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <p>{label}</p>
            <strong>{stats ? stats[key] : "..."}</strong>
          </motion.div>
        ))}
      </div>
      {stats && (
        <section className="panel">
          <h2>
            Progress: {stats.completed} of {stats.total} done
          </h2>
          <progress value={stats.completed} max={stats.total || 1} />
        </section>
      )}

      {/* Upcoming tasks section */}
      <section className="panel">
        <h2>Up next</h2>

        {next.map((t) => (
          <p key={t._id} className="row">
            <Link to={`/tasks/${t._id}/edit`}>{t.title}</Link>
            <span>{new Date(t.dueAt).toLocaleDateString()}</span>
          </p>
        ))}

        {next.length === 0 && <Link to="/tasks/new">Add a task</Link>}
      </section>
    </div>
  );
}
