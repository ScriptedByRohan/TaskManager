import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import getMessage from "../../utils/getMessage";

export default function Profile() {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get("/profile")
      .then(({ data }) => setProfile(data.user))
      .catch((err) => setMessage(getMessage(err)));
  }, []);

  // update both this page and the logged-in user
  const apply = (changes) => {
    setProfile((p) => ({ ...p, ...changes }));
    setUser((u) => ({ ...u, ...changes }));
  };

  const run = async (request) => {
    setBusy(true);
    setMessage("");
    try {
      const { data } = await request();
      setMessage(data.message);
      return data;
    } catch (err) {
      setMessage(getMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const { name, dateOfBirth } = profile;
    const data = await run(() => api.patch("/profile", { name, dateOfBirth }));
    if (data) apply(data.user);
  };

  const upload = async (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024)
      return setMessage("Image must be under 2 MB.");

    const body = new FormData();
    body.append("avatar", file);
    const data = await run(() => api.post("/profile/avatar", body));
    if (data) apply({ avatar: data.avatar });
    input.value = "";
  };

  const remove = async () => {
    const data = await run(() => api.delete("/profile/avatar"));
    if (data) apply({ avatar: null });
  };

  if (!profile) return <p>{message || "Loading..."}</p>;

  return (
    <form className="task-form" onSubmit={save}>
      <h1>Profile</h1>

      {profile.avatar ? (
        <img className="avatar" src={profile.avatar} alt="Your avatar" />
      ) : (
        <div className="avatar">{profile.name[0]}</div>
      )}

      <label>
        Change photo (max 2 MB)
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={upload}
          disabled={busy}
        />
      </label>
      {profile.avatar && (
        <button type="button" onClick={remove} disabled={busy}>
          Remove photo
        </button>
      )}

      <label>
        Name
        <input
          value={profile.name}
          minLength={2}
          maxLength={50}
          required
          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
        />
      </label>
      <label>
        Email
        <input value={profile.email} disabled />
      </label>
      <label>
        Date of birth
        <input
          type="date"
          value={profile.dateOfBirth?.slice(0, 10) || ""}
          onChange={(e) =>
            setProfile({ ...profile, dateOfBirth: e.target.value })
          }
        />
      </label>

      {message && <p role="status">{message}</p>}
      <button className="primary" disabled={busy}>
        Save changes
      </button>
    </form>
  );
}
