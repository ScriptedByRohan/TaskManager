
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const CARDS = [
  { key: "total", label: "Total tasks", icon: "▤" },
  { key: "pending", label: "Pending", icon: "◷" },
  { key: "inProgress", label: "In progress", icon: "↗" },
  { key: "completed", label: "Completed", icon: "✓" },
  { key: "overdue", label: "Overdue", icon: "!" },
];

const formatDue = (date) =>
  new Date(date).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();

  const [stats, setStats] = useState(null);
  const [next, setNext] = useState([]);

  const [statsLoading, setStatsLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);

  const [statsError, setStatsError] = useState("");
  const [tasksError, setTasksError] = useState("");

  useEffect(() => {
    let ignore = false;

    // Fetch statistics
    api
      .get("/tasks/stats")
      .then(({ data }) => {
        if (!ignore) setStats(data.stats);
      })
      .catch(() => {
        if (!ignore) {
          setStatsError("Could not load statistics.");
        }
      })
      .finally(() => {
        if (!ignore) setStatsLoading(false);
      });

    // Fetch upcoming tasks
    api
      .get("/tasks/filter", {
        params: { sort: "deadline" },
      })
      .then(({ data }) => {
        if (ignore) return;

        const upcoming = (data.tasks || [])
          .filter((task) => task.status !== "completed")
          .sort(
            (a, b) => new Date(a.dueAt) - new Date(b.dueAt)
          )
          .slice(0, 5);

        setNext(upcoming);
      })
      .catch(() => {
        if (!ignore) {
          setTasksError("Could not load upcoming tasks.");
        }
      })
      .finally(() => {
        if (!ignore) setTasksLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const completionRate =
    stats && stats.total > 0
      ? Math.round((stats.completed / stats.total) * 100)
      : 0;

  return (
    <section className="dashboard-page">
      {/* Header */}
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">OVERVIEW</p>

          <h1>
            Welcome back, {user?.name?.split(" ")[0] || "there"}!
          </h1>

          <p className="dashboard-subtitle">
            Here's what's happening with your tasks today.
          </p>
        </div>

        <Link to="/tasks/new" className="dashboard-create">
          + Create task
        </Link>
      </header>

      {location.state?.message && (
        <p className="dashboard-success" role="status">
          {location.state.message}
        </p>
      )}

      {/* Statistics */}
      <div className="dashboard-stats">
        {CARDS.map((card, index) => (
          <motion.div
            key={card.key}
            className={`dashboard-stat-card stat-${card.key}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
          >
            <div className="dashboard-stat-top">
              <span>{card.label}</span>
              <span className="dashboard-stat-icon">
                {card.icon}
              </span>
            </div>

            <strong>
              {statsLoading ? "—" : stats?.[card.key] ?? 0}
            </strong>
          </motion.div>
        ))}
      </div>

      {statsError && (
        <p className="dashboard-error" role="alert">
          {statsError}
        </p>
      )}

      {/* Progress */}
      <section className="dashboard-progress">
        <div className="dashboard-section-heading">
          <div>
            <h2>Your progress</h2>
            <p>Keep going. Every completed task counts.</p>
          </div>

          <strong>{completionRate}%</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        <div className="progress-caption">
          <span>
            {statsLoading
              ? "Loading progress..."
              : `${stats?.completed || 0} tasks completed`}
          </span>

          <span>
            {statsLoading ? "—" : `${stats?.total || 0} total tasks`}
          </span>
        </div>
      </section>

      {/* Upcoming tasks */}
      <section className="dashboard-upcoming">
        <div className="dashboard-section-heading">
          <div>
            <h2>Up next</h2>
            <p>Your upcoming tasks and deadlines.</p>
          </div>

          <Link to="/tasks">View all tasks →</Link>
        </div>

        {tasksError && (
          <p className="dashboard-error" role="alert">
            {tasksError}
          </p>
        )}

        {tasksLoading ? (
          <p className="dashboard-empty">Loading tasks...</p>
        ) : next.length === 0 ? (
          <div className="dashboard-empty">
            <h3>You're all caught up!</h3>
            <p>There are no upcoming tasks right now.</p>

            <Link to="/tasks/new" className="dashboard-create">
              Create a task
            </Link>
          </div>
        ) : (
          <div className="upcoming-list">
            {next.map((task) => {
              const overdue = new Date(task.dueAt) < new Date();

              return (
                <Link
                  key={task._id}
                  to={`/tasks/${task._id}/edit`}
                  className="upcoming-item"
                >
                  <span
                    className={`priority-indicator priority-${task.priority}`}
                  />

                  <div className="upcoming-task-info">
                    <strong>{task.title}</strong>

                    <span>
                      {overdue
                        ? "Overdue"
                        : `Due ${formatDue(task.dueAt)}`}
                    </span>
                  </div>

                  <span
                    className={`priority-label priority-${task.priority}`}
                  >
                    {task.priority}
                  </span>

                  <span className="upcoming-arrow">→</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
