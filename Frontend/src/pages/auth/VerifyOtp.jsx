// import { useState } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import api from "../../api/axios";
// import getMessage from "../../utils/getMessage";

// export default function VerifyOtp() {
//   const navigate = useNavigate();
//   const { state } = useLocation();
//   const [email, setEmail] = useState(state?.email || "");
//   const [otp, setOtp] = useState("");
//   const [message, setMessage] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const { data } = await api.post("/auth/verify-otp", { email, otp });
//       navigate("/login", { state: { message: data.message } });
//     } catch (err) {
//       setMessage(getMessage(err));
//     }
//   };
//   const resend = async () => {
//     try {
//       const { data } = await api.post("/auth/resend-otp", { email });
//       setMessage(data.message);
//     } catch (err) {
//       setMessage(getMessage(err));
//     }
//   };
//   return (
//     <form className="auth-card" onSubmit={handleSubmit}>
//       <h1>Verify email</h1>
//       <input
//         type="email"
//         placeholder="Email"
//         value={email}
//         onChange={(e) => setEmail(e.target.value)}
//         required
//       />
//       <input
//         inputMode="numeric"
//         placeholder="6-digit code"
//         value={otp}
//         onChange={(e) => setOtp(e.target.value)}
//         pattern="\d{6}"
//         maxLength={6}
//         required
//       />
//       {message && <p role="status">{message}</p>}
//       <button>Verify</button>
//       <button type="button" onClick={resend} disabled={!email}>
//         Resend code
//       </button>
//     </form>
//   );
// }

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import getMessage from "../../utils/getMessage";
import AuthLayout from "../../components/auth/AuthLayout";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const [email, setEmail] = useState(state?.email || "");
  const [otp, setOtp] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFeedback("");

    try {
      const { data } = await api.post("/auth/verify-otp", {
        email,
        otp,
      });

      navigate("/login", {
        state: { message: data.message },
      });
    } catch (err) {
      setFeedback(getMessage(err));
      setFeedbackType("error");
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setFeedback("");

    try {
      const { data } = await api.post("/auth/resend-otp", {
        email,
      });

      setFeedback(data.message);
      setFeedbackType("success");
    } catch (err) {
      setFeedback(getMessage(err));
      setFeedbackType("error");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      description="Enter the 6-digit verification code sent to your email address."
      footer={
        <>
          Already verified? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="verify-email">Email</label>
          <input
            id="verify-email"
            className="auth-input"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="verify-otp">Verification code</label>
          <input
            id="verify-otp"
            className="auth-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Enter 6-digit code"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            required
            pattern="[0-9]{6}"
          />
        </div>

        {feedback && (
          <p
            className={`auth-message ${feedbackType}`}
            role="status"
          >
            {feedback}
          </p>
        )}

        <button className="auth-submit" disabled={busy || !email}>
          {busy ? "Verifying..." : "Verify email"}
        </button>

        <button
          type="button"
          className="auth-secondary-action"
          onClick={resend}
          disabled={resending || !email}
        >
          {resending ? "Sending..." : "Resend verification code"}
        </button>
      </form>
    </AuthLayout>
  );
}
