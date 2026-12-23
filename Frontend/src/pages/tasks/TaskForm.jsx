import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";

const EMPTY = { title: "", description: "", priority: "medium", status: "pending", dueAt: "" };

// Date from the API -> local value for <input type="datetime-local">
const toInput = (date) => {
  const d = new Date(date); //convert the API date string into a JS date object
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); //getTimezoneOffset() gets the difference beween UTC and the user's local timezonr.the calculatoin adjusts the date for local display , toISOString().slice(0,16) produces the requied yyyy-mm-ddthh:mm
};

const getMessage = (err) => err.response?.data?.message || "Something went wrong."; //this is for extracting backed error , suppose the user tries to create a task with a deadline and priority combination that already exists

export default function TaskForm() {
  const { id } = useParams(); // only set when editing , this gets the 
  const navigate = useNavigate();
  const location = useLocation();


  const [form, setForm] = useState(EMPTY);
  const [originalDue, setOriginalDue] = useState("");//stores original deadline received from the backend , 
  const [attachments, setAttachments] = useState([]); // store the files which are already attached to the task
  const [files, setFiles] = useState([]);//stores newely selected files from the user's computer
  const [error, setError] = useState(location.state?.error || "");//stores error message , location.state?.error this is usefl when a task is succeddfully created but its attachment upload fails, the application redirects to the edit page and passes the error message thruogh
  const [busy, setBusy] = useState(false); //checks wether the form is currently saving or uploading when true button display Saving ... and becomes disablef
  const [loading, setLoading] = useState(Boolean(id));// this is particularly important if id existes Boolean(id) return true , if id doesnot exist it returns false.


  useEffect(() => {
    if (!id) return;
    api.get(`/tasks/${id}`)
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
        setAttachments(task.attachments);
        setLoading(false);
      })
      .catch((err) => setError(getMessage(err)));
  }, [id]);

  //handling form changes
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  //saving the task
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (files.length > 5 || files.some((f) => f.size > 5 * 1024 * 1024)) {
      return setError("Choose up to 5 files, 5 MB each.");
    }

    //preparing the request body  
    const { status, dueAt, ...rest } = form;
    const body = id ? { ...rest, status } : rest;
    // send the deadline only if it changed, so overdue tasks stay editable
    if (dueAt !== originalDue) body.dueAt = new Date(dueAt).toISOString();


    // <---Send the API request--->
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
      // task created but upload failed: go to edit, so we don't create it twice
      if (!id && taskId) {
        navigate(`/tasks/${taskId}/edit`, { state: { error: getMessage(err) } });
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
      setAttachments((list) => list.filter((a) => a._id !== attachmentId));
    } catch (err) {
      setError(getMessage(err));
    }
  };

  if (loading) return error ? <p role="alert">{error}</p> : <p>Loading...</p>;

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h1>{id ? "Edit task" : "New task"}</h1>

      <label>Title
        <input name="title" value={form.title} onChange={change}
          minLength={2} maxLength={100} required />
      </label>
      <label>Description
        <textarea name="description" value={form.description} onChange={change}
          maxLength={1000} rows={4} />
      </label>
      <label>Deadline
        <input type="datetime-local" name="dueAt" value={form.dueAt}
          onChange={change} required />
      </label>
      <label>Priority
        <select name="priority" value={form.priority} onChange={change}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>

      {id && (
        <label>Status
          <select name="status" value={form.status} onChange={change}>
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
      )}

      <label>Attachments (PDF or image)
        <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp"
          onChange={(e) => setFiles([...e.target.files])} />
      </label>

      {attachments.map((a) => (
        <div key={a._id}>
          <a href={`/api/tasks/${id}/attachments/${a._id}`}>{a.originalName}</a>{" "}
          <button type="button" onClick={() => removeAttachment(a._id)}>Remove</button>
        </div>
      ))}

      {error && <p role="alert">{error}</p>}

      <button className="primary" disabled={busy}>{busy ? "Saving..." : "Save task"}</button>
      <Link to="/tasks">Cancel</Link>
    </form>
  );
}