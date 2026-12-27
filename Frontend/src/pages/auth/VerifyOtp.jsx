import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import getMessage from "../../utils/getMessage";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || "");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/verify-otp", { email, otp });
      navigate("/login", { state: { message: data.message } });
    } catch (err) {
      setMessage(getMessage(err));
    }
  };
  const resend = async () => {
    try {
      const { data } = await api.post("/auth/resend-otp", { email });
      setMessage(data.message);
    } catch (err) {
      setMessage(getMessage(err));
    }
  };
  return (
    <form className="auth-card" onSubmit={handleSubmit}>
      <h1>Verify email</h1>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        inputMode="numeric"
        placeholder="6-digit code"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        pattern="\d{6}"
        maxLength={6}
        required
      />
      {message && <p role="status">{message}</p>}
      <button>Verify</button>
      <button type="button" onClick={resend} disabled={!email}>
        Resend code
      </button>
    </form>
  );
}
