
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import api from "../../api/axios";
import useDebounce from "../../hooks/useDebounce";
import { Link } from "react-router-dom";
import illustration from "../../assets/auth-illustration1.png";

const isImage = (name = "") =>
  /\.(jpg|jpeg|png|webp)$/i.test(name);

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

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const query = useDebounce(search);

  useEffect(() => {
    let ignore = false;

    setLoading(true);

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

  const change = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
    setPage(1);
  };

  const runAction = async (request) => {
    try {
      await request();
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    }
  };

  const remove = (id) => {
    if (window.confirm("Delete this task?")) {
      runAction(() => api.delete(`/tasks/${id}`));
    }
  };

  return (
    <section className="tasks-page">
      <div className="tasks-heading">
        <div>
          <h1>My tasks</h1>
          <p>Keep track of everything you need to get done.</p>
        </div>

        <Link className="new-task-button" to="/tasks/new">
          + New task
        </Link>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="Search tasks..."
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
      {loading && <p>Loading tasks...</p>}

      {!loading && !error && tasks.length === 0 && (
        <div className="tasks-empty">
          <img src = "https://i.pinimg.com/736x/53/3b/56/533b56bb33a45cf1427b9638abd5d025.jpg" alt="Task planning illustration" />
          <div> 
            <h3>No tasks found</h3>
            <p>Your tasks will appear here once you   create them.</p>
            <Link to="/tasks/new" className="new-task-button">
              Create your first task
            </Link>
          </div>
        </div>
      )}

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
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="task-main">
                  <h3>{task.title}</h3>

                  <p className={overdue ? "overdue" : ""}>
                    {overdue && "Overdue · "}
                    {new Date(task.dueAt).toLocaleString()} ·{" "}
                    {task.priority} priority
                  </p>

                  {task.attachments?.length > 0 && (
                    <div className="task-attachments">
                      {task.attachments.map((a) => {
                        const image = isImage(a.originalName);
                        const url = `/api/tasks/${task._id}/attachments/${a._id}`;

                        return (
                          <a
                            key={a._id}
                            className="task-attachment"
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            title={a.originalName}
                          >
                            {image ? (
                              <img
                                src={url}
                                alt={a.originalName}
                                loading="lazy"
                              />
                            ) : (
                              <span className="task-file-icon">
                                PDF
                              </span>
                            )}

                            <span className="attachment-name">
                              {a.originalName}
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="task-actions">
                  {!done && (
                    <button
                      className="primary"
                      onClick={() =>
                        runAction(() =>
                          api.patch(`/tasks/${task._id}/complete`)
                        )
                      }
                    >
                      Complete
                    </button>
                  )}

                  <Link to={`/tasks/${task._id}/edit`}>Edit</Link>

                  <button onClick={() => remove(task._id)}>
                    Delete
                  </button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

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
    </section>
  );
}
