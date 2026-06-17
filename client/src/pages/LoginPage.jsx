import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/api";

export default function LoginPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setErr(null);
    try {
      const fn = mode === "login" ? auth.login(email, password) : auth.register({ email, password, name });
      const { token, user } = await fn;
      localStorage.setItem("ssa_token", token);
      localStorage.setItem("ssa_user", JSON.stringify(user));
      nav("/agent");
    } catch (e) { setErr(e?.response?.data?.error || e.message); }
  }

  return (
    <div className="max-w-sm mx-auto mt-16 card p-6">
      <div className="text-center mb-6">
        <div className="font-mono tracking-[0.2em] text-sm">SINGLESERVE.AI</div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mt-1">
          {mode === "login" ? "agent sign in" : "create account"}
        </div>
      </div>
      <form onSubmit={submit} className="space-y-3">
        {mode === "register" && (
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name"
            className="w-full bg-ink-800 border border-ink-700 rounded px-3 py-2 text-sm" />
        )}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required
          className="w-full bg-ink-800 border border-ink-700 rounded px-3 py-2 text-sm" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required
          className="w-full bg-ink-800 border border-ink-700 rounded px-3 py-2 text-sm" />
        {err && <div className="text-xs text-danger">{err}</div>}
        <button className="btn-primary w-full justify-center">{mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <button onClick={() => setMode(mode === "login" ? "register" : "login")}
        className="mt-4 w-full text-xs text-slate-500 hover:text-slate-200">
        {mode === "login" ? "Need an account? Register" : "Have an account? Sign in"}
      </button>
    </div>
  );
}
