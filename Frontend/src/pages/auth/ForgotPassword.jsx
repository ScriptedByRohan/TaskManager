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
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const field = (name, props) => (
    <input
      name={name}
      value={form[name]}
      onChange={change}
      required
      {...props}
    />
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { data } = await api.post(URLS[step], form);
      if (step === "password") {
        return navigate("/login", { state: { message: data.message } });
      }
      setStep(step === "email" ? "otp" : "password");
      setMessage(data.message);
    } catch (err) {
      setMessage(getMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth-card" onSubmit={handleSubmit}>
      <h1>Reset password</h1>
      {step === "email" &&
        field("email", { type: "email", placeholder: "Email" })}
      {step === "otp" &&
        field("otp", {
          placeholder: "6-digit code",
          pattern: "\\d{6}",
          maxLength: 6,
        })}
      {step === "password" && (
        <>
          {field("password", {
            type: "password",
            placeholder: "New password",
            minLength: 8,
          })}
          {field("confirmPassword", {
            type: "password",
            placeholder: "Confirm password",
            minLength: 8,
          })}
        </>
      )}
      {message && <p role="status">{message}</p>}
      <button disabled={busy}>{busy ? "Please wait..." : "Continue"}</button>
      <Link to="/login">Back to sign in</Link>
    </form>
  );
}
