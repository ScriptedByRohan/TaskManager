
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import getMessage from "../../utils/getMessage";

export default function Profile() {
  const navigate = useNavigate();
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
      return null;
    } finally {
      setBusy(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();

    const { name, dateOfBirth } = profile;

    const data = await run(() =>
      api.patch("/profile", { name, dateOfBirth })
    );

    if (data) {
      apply(data.user);

      navigate("/dashboard", {
        state: {
          message: data.message || "Profile updated successfully.",
        },
      });
    }
  };

  const upload = async (e) => {
    const input = e.target;
    const file = input.files[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Image must be under 2 MB.");
      input.value = "";
      return;
    }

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
    <form className="profile-form" onSubmit={save}>
      <div className="profile-heading">
        <h1>Profile settings</h1>
        <p>Manage your personal information.</p>
      </div>

      <div className="profile-avatar-row">
        {profile.avatar ? (
          <img
            className="profile-avatar"
            src={profile.avatar}
            alt="Your avatar"
          />
        ) : (
          <div className="profile-avatar profile-avatar-placeholder">
            {profile.name?.[0]?.toUpperCase() || "U"}
          </div>
        )}

        <div className="profile-avatar-actions">
          <label className="profile-upload">
            Change photo
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={upload}
              disabled={busy}
            />
          </label>

          <small>JPG, PNG or WebP · Maximum 2 MB</small>

          {profile.avatar && (
            <button
              type="button"
              className="profile-remove"
              onClick={remove}
              disabled={busy}
            >
              Remove photo
            </button>
          )}
        </div>
      </div>

      <label>
        Full name
        <input
          value={profile.name}
          minLength={2}
          maxLength={50}
          required
          onChange={(e) =>
            setProfile({ ...profile, name: e.target.value })
          }
        />
      </label>

      <label>
        Email address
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
        {busy ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
