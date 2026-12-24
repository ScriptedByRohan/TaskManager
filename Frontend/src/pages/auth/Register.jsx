import { useState } from "react";
import{Link , useNavigate} from "react-router-dom";
import api from "../../api/axios";
import getMessage from "../../utils/getMessage";

export default function Register(){
    const Navigate = useNavigate();
    const [form , setForm] = useState({name : "", email : "", password : ""});
    const [error , setError] = useState("");
    const [busy , setBusy] = useState(false);
    const change = (e) => setForm({...form,[e.target.name] : e.target.value});

    const handleSubmit = async(e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try{
            await api.post("/auth/register",form);
            Navigate("/verify",{state : {email : form.email}});
        }catch(err){
            setError(getMessage(err));
        }finally{
            setBusy(false);
        }
    };

return (
    <form className="auth-card" onSubmit={handleSubmit}>
      <h1>Create account</h1>
      <input name="name" placeholder="Name" value={form.name} onChange={change}
        minLength={2} maxLength={50} required />
      <input name="email" type="email" placeholder="Email" value={form.email}
        onChange={change} required />
      <input name="password" type="password" placeholder="Password (8+ characters)"
        value={form.password} onChange={change} minLength={8} required />
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Creating..." : "Register"}</button>
      <Link to="/login">Already have an account? Sign in</Link>
    </form>
  );
}