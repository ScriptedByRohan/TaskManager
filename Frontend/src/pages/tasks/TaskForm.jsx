
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";

const EMPTY = {
  title: "",
  description: "",
  priority: "medium",
  status: "pending",
  dueAt: "",
};

const toInput = (date) => {
  const d = new Date(date);
  return new Date(
    d - d.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 16);
};

const getMessage = (err) =>
  err.response?.data?.message || "Something went wrong.";

const isImage = (name = "") =>
  /\.(jpg|jpeg|png|webp)$/i.test(name);

export default function TaskForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState(EMPTY);
  const [originalDue, setOriginalDue] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [files, setFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [error, setError] = useState(location.state?.error || "");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(id));

  // Load existing task
  useEffect(() => {
    if (!id) return;

    api
      .get(`/tasks/${id}`)
      .then(({ data: { task } }) => {
        const dueAt = toInput(task.dueAt);

        setForm({
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
          dueAt,
        });

        setOriginalDue(dueAt);
        setAttachments(task.attachments || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(getMessage(err));
        setLoading(false);
      });
  }, [id]);

  // Create and clean up local image previews
  useEffect(() => {
    const previews = files.map((file) => ({
      file,
      url: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
    }));

    setFilePreviews(previews);

    return () => {
      previews.forEach(({ url }) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [files]);

  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Save task and upload selected files
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (
      attachments.length + files.length > 5 ||
      files.some((f) => f.size > 5 * 1024 * 1024)
    ) {
      return setError(
        "A task can have at most 5 attachments, 5 MB each."
      );
    }
    const { status, dueAt, ...rest } = form;
    const body = id ? { ...rest, status } : rest;

    if (dueAt !== originalDue) {
      body.dueAt = new Date(dueAt).toISOString();
    }

    setBusy(true);
    let taskId = id;

    try {
      const { data } = id
        ? await api.patch(`/tasks/${id}`, body)
        : await api.post("/tasks", body);

      taskId = data.task._id;

      if (files.length) {
        const upload = new FormData();
        files.forEach((file) => upload.append("attachments", file));

        await api.post(`/tasks/${taskId}/attachments`, upload);
      }

      navigate("/tasks");
    } catch (err) {
      if (!id && taskId) {
        navigate(`/tasks/${taskId}/edit`, {
          state: { error: getMessage(err) },
        });
      } else {
        setError(getMessage(err));
      }
    } finally {
      setBusy(false);
    }
  };

  const removeAttachment = async (attachmentId) => {
    if (!window.confirm("Remove this file?")) return;

    try {
      await api.delete(`/tasks/${id}/attachments/${attachmentId}`);

      setAttachments((list) =>
        list.filter((a) => a._id !== attachmentId)
      );
    } catch (err) {
      setError(getMessage(err));
    }
  };

  const removeSelectedFile = (index) => {
    setFiles((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  if (loading) return <p>Loading task...</p>;

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h1>{id ? "Edit task" : "New task"}</h1>

      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={change}
          minLength={2}
          maxLength={100}
          required
        />
      </label>

      <label>
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={change}
          maxLength={1000}
          rows={4}
        />
      </label>

      <label>
        Deadline
        <input
          type="datetime-local"
          name="dueAt"
          value={form.dueAt}
          onChange={change}
          required
        />
      </label>

      <label>
        Priority
        <select
          name="priority"
          value={form.priority}
          onChange={change}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>

      {id && (
        <label>
          Status
          <select
            name="status"
            value={form.status}
            onChange={change}
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
      )}

      <label>
        Attachments (PDF or image)
        <input
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          onChange={(e) => {
            setFiles(Array.from(e.target.files || []));
            setError("");
            e.target.value = "";
          }}
        />
        <small>Maximum 5 files, 5 MB each.</small>
      </label>

      {attachments.length > 0 && (
        <div className="attachment-section">
          <h3>Existing attachments</h3>

          <div className="attachment-grid">
            {attachments.map((a) => {
              const url = `/api/tasks/${id}/attachments/${a._id}`;
              const image = isImage(a.originalName);

              return (
                <div className="attachment-preview" key={a._id}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    title={a.originalName}
                  >
                    {image ? (
                      <img src={url} alt={a.originalName} loading="lazy" />
                    ) : (
                      <span className="attachment-file-icon">PDF</span>
                    )}

                    <span className="attachment-name">
                      {a.originalName}
                    </span>
                  </a>

                  <button
                    type="button"
                    className="attachment-remove"
                    onClick={() => removeAttachment(a._id)}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {filePreviews.length > 0 && (
        <div className="attachment-section">
          <h3>Selected files ({files.length})</h3>

          <div className="attachment-grid">
            {filePreviews.map(({ file, url }, index) => (
              <div
                className="attachment-preview"
                key={`${file.name}-${file.lastModified}`}
              >
                {url ? (
                  <img src={url} alt={file.name} />
                ) : (
                  <span className="attachment-file-icon">PDF</span>
                )}

                <span className="attachment-name" title={file.name}>
                  {file.name}
                </span>

                <button
                  type="button"
                  className="attachment-remove"
                  onClick={() => removeSelectedFile(index)}
                  aria-label={`Remove ${file.name}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <p role="alert">{error}</p>}

      <div className="task-form-actions">
        <button className="primary" disabled={busy}>
          {busy ? "Saving..." : "Save task"}
        </button>

        <Link to="/tasks">Cancel</Link>
      </div>
    </form>
  );
}
