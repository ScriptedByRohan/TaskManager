import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import api from "../../api/axios";
import useDebounce from "../../hooks/useDebounce";
import { Link } from "react-router-dom";

export default function Tasks() {
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    sort: "deadline",
  });

  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  // Pagination states
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const query = useDebounce(search);

  useEffect(() => {
    let ignore = false;

    api
      .get("/tasks/filter", {
        params: {
          ...filters,
          search: query,
          page,
        },
      })
      .then(({ data }) => {
        if (ignore) return;

        setTasks(data.tasks);
        setPages(data.pages);
        setError("");

        // Handle deletion of the last task on a page
        if (page > data.pages) {
          setPage(data.pages);
        }
      })
      .catch(() => {
        if (!ignore) setError("Could not load tasks.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [filters, query, version, page]);

  // Filter changes
  const change = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });

    setPage(1);
  };

  // API actions
  const runAction = async (request) => {
    try {
      await request();
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    }
  };

  // Delete task
  const remove = (id) => {
    if (window.confirm("Delete this task?")) {
      runAction(() => api.delete(`/tasks/${id}`));
    }
  };

  return (
    <>
      <h1>My tasks</h1>

      <p>
        <Link to="/tasks/new">+ New task</Link>
      </p>

      <div className="filters">
        <input
          type="search"
          placeholder="Search tasks"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select name="status" value={filters.status} onChange={change}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In progress</option>
          <option value="completed">Completed</option>
        </select>

        <select name="priority" value={filters.priority} onChange={change}>
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select name="sort" value={filters.sort} onChange={change}>
          <option value="deadline">By deadline</option>
          <option value="priority">By priority</option>
        </select>
      </div>

      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading...</p>}

      {!loading && !error && tasks.length === 0 && <p>No tasks match.</p>}

      <ul className="task-list">
        <AnimatePresence>
          {tasks.map((task) => {
            const done = task.status === "completed";
            const overdue = !done && new Date(task.dueAt) < new Date();

            return (
              <motion.li
                key={task._id}
                layout
                className={`task ${task.priority} ${done ? "done" : ""}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div>
                  <h3>{task.title}</h3>

                  <p className={overdue ? "overdue" : ""}>
                    {overdue && "Overdue: "}
                    {new Date(task.dueAt).toLocaleString()}, {task.priority}{" "}
                    priority
                  </p>

                  {task.attachments.length > 0 && (
                    <p className="files">
                      {task.attachments.map((a) => (
                        <a
                          key={a._id}
                          href={`/api/tasks/${task._id}/attachments/${a._id}`}
                        >
                          📎 {a.originalName}
                        </a>
                      ))}
                    </p>
                  )}
                </div>

                {!done && (
                  <button
                    className="primary"
                    onClick={() =>
                      runAction(() => api.patch(`/tasks/${task._id}/complete`))
                    }
                  >
                    Complete
                  </button>
                )}

                <Link to={`/tasks/${task._id}/edit`}>Edit</Link>

                <button onClick={() => remove(task._id)}>Delete</button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {/* Pagination */}
      <div className="pager">
        <button
          disabled={page <= 1 || loading}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>

        <span>
          Page {page} of {pages}
        </span>

        <button
          disabled={page >= pages || loading}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}
