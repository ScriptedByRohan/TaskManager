// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import api from "../../api/axios";
// import getMessage from "../../utils/getMessage";

// const URLS = {
//   email: "/auth/forgot-password",
//   otp: "/auth/verify-reset-otp",
//   password: "/auth/reset-password",
// };

// export default function ForgotPassword() {
//   const navigate = useNavigate();
//   const [step, setStep] = useState("email");
//   const [form, setForm] = useState({ email: "", otp: "", password: "", confirmPassword: "" });
//   const [message, setMessage] = useState("");
//   const [busy, setBusy] = useState(false);

//   const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

//   const field = (name, props) => (
//     <input name={name} value={form[name]} onChange={change} required {...props} />
//   );

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setBusy(true);
//     setMessage("");
//     try {
//       const { data } = await api.post(URLS[step], form);
//       if (step === "password") {
//         return navigate("/login", { state: { message: data.message } });
//       }
//       setStep(step === "email" ? "otp" : "password");
//       setMessage(data.message);
//     } catch (err) {
//       setMessage(getMessage(err));
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <form className="auth-card" onSubmit={handleSubmit}>
//       <h1>Reset password</h1>
//       {step === "email" && field("email", { type: "email", placeholder: "Email" })}
//       {step === "otp" && field("otp", { placeholder: "6-digit code", pattern: "\\d{6}", maxLength: 6 })}
//       {step === "password" && (
//         <>
//           {field("password", { type: "password", placeholder: "New password", minLength: 8 })}
//           {field("confirmPassword", { type: "password", placeholder: "Confirm password", minLength: 8 })}
//         </>
//       )}
//       {message && <p role="status">{message}</p>}
//       <button disabled={busy}>{busy ? "Please wait..." : "Continue"}</button>
//       <Link to="/login">Back to sign in</Link>
//     </form>
//   );
// }

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import getMessage from "../../utils/getMessage";
import AuthLayout from "../../components/auth/AuthLayout";

const URLS = {
  email: "/auth/forgot-password",
  otp: "/auth/verify-reset-otp",
  password: "/auth/reset-password",
};

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState("email");
  const [form, setForm] = useState({
    email: "",
    otp: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const { data } = await api.post(URLS[step], form);

      if (step === "password") {
        navigate("/login", {
          state: { message: data.message },
        });
        return;
      }

      setStep(step === "email" ? "otp" : "password");
      setMessage(data.message);
      setFeedbackType("success");
    } catch (err) {
      setMessage(getMessage(err));
      setFeedbackType("error");
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, props) => (
    <div className="auth-field">
      <label htmlFor={`reset-${name}`}>{label}</label>
      <input
        id={`reset-${name}`}
        className="auth-input"
        name={name}
        value={form[name]}
        onChange={change}
        required
        {...props}
      />
    </div>
  );

  const titles = {
    email: "Reset your password",
    otp: "Verify your identity",
    password: "Create a new password",
  };

  const descriptions = {
    email: "Enter your email address to receive a password reset code.",
    otp: "Enter the verification code sent to your email.",
    password: "Choose a new password for your account.",
  };

  return (
    <AuthLayout
      title={titles[step]}
      description={descriptions[step]}
      footer={
        <>
          Remembered your password? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {step === "email" &&
          field("email", "Email", {
            type: "email",
            placeholder: "you@example.com",
            autoComplete: "email",
          })}

        {step === "otp" &&
          field("otp", "Verification code", {
            placeholder: "6-digit code",
            pattern: "[0-9]{6}",
            maxLength: 6,
            inputMode: "numeric",
            onChange: (e) =>
              setForm({
                ...form,
                otp: e.target.value.replace(/\D/g, "").slice(0, 6),
              }),
          })}

        {step === "password" && (
          <>
            {field("password", "New password", {
              type: "password",
              placeholder: "At least 8 characters",
              minLength: 8,
              autoComplete: "new-password",
            })}

            {field("confirmPassword", "Confirm password", {
              type: "password",
              placeholder: "Confirm new password",
              minLength: 8,
              autoComplete: "new-password",
            })}
          </>
        )}

        {message && (
          <p className={`auth-message ${feedbackType}`} role="status">
            {message}
          </p>
        )}

        <button className="auth-submit" disabled={busy}>
          {busy ? "Please wait..." : "Continue"}
        </button>
      </form>
    </AuthLayout>
  );
}
