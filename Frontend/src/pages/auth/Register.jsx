// import { useState } from "react";
// import{Link , useNavigate} from "react-router-dom";
// import api from "../../api/axios";
// import getMessage from "../../utils/getMessage";

// export default function Register(){
//     const Navigate = useNavigate();
//     const [form , setForm] = useState({name : "", email : "", password : ""});
//     const [error , setError] = useState("");
//     const [busy , setBusy] = useState(false);
//     const change = (e) => setForm({...form,[e.target.name] : e.target.value});

//     const handleSubmit = async(e) => {
//         e.preventDefault();
//         setBusy(true);
//         setError("");
//         try{
//             await api.post("/auth/register",form);
//             Navigate("/verify",{state : {email : form.email}});
//         }catch(err){
//             setError(getMessage(err));
//         }finally{
//             setBusy(false);
//         }
//     };

// return (
//     <form className="auth-card" onSubmit={handleSubmit}>
//       <h1>Create account</h1>
//       <input name="name" placeholder="Name" value={form.name} onChange={change}
//         minLength={2} maxLength={50} required />
//       <input name="email" type="email" placeholder="Email" value={form.email}
//         onChange={change} required />
//       <input name="password" type="password" placeholder="Password (8+ characters)"
//         value={form.password} onChange={change} minLength={8} required />
//       {error && <p role="alert">{error}</p>}
//       <button disabled={busy}>{busy ? "Creating..." : "Register"}</button>
//       <Link to="/login">Already have an account? Sign in</Link>
//     </form>
//   );
// }


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import getMessage from "../../utils/getMessage";
import AuthLayout from "../../components/auth/AuthLayout";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      await api.post("/auth/register", form);

      navigate("/verify", {
        state: { email: form.email },
      });
    } catch (err) {
      setError(getMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Ready to start your success story?"
      description="Create your account and start organizing your day."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="register-name">Full name</label>
          <input
            id="register-name"
            className="auth-input"
            name="name"
            placeholder="Your full name"
            autoComplete="name"
            value={form.name}
            onChange={handleChange} 
            minLength={2}
            maxLength={50}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            className="auth-input"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            className="auth-input"
            name="password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            required
          />
        </div>

        {error && (
          <p className="auth-message error" role="alert">
            {error}
          </p>
        )}

        <button className="auth-submit" disabled={busy}>
          {busy ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
