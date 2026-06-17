import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import ChatPage from "./pages/ChatPage.jsx";
import AgentPage from "./pages/AgentPage.jsx";
import AnalyticsPage from "./pages/AnalyticsPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { useState } from "react";

function Shell({ children }) {
const user = JSON.parse(localStorage.getItem("ssa_user") || "null");
const [showMenu, setShowMenu] = useState(false);
  const linkCls = ({ isActive }) =>
    `px-3 py-1.5 rounded-md text-sm font-mono uppercase tracking-wider ${
      isActive ? "bg-accent text-ink-950" : "text-slate-400 hover:text-slate-100"
    }`;
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-ink-700/80 bg-ink-900/60 backdrop-blur sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-6 h-14 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_12px_rgba(94,234,212,0.7)]" />
            <span className="font-mono text-sm tracking-[0.2em]">SINGLESERVE.AI</span>
            <span className="kbd ml-2">ops console</span>
          </div>
          <nav className="flex gap-1">
            <NavLink to="/chat" className={linkCls}>Chat</NavLink>
            <NavLink to="/agent" className={linkCls}>Agent Queue</NavLink>
            <NavLink to="/analytics" className={linkCls}>Analytics</NavLink>
            <NavLink to="/admin" className={linkCls}>Admin</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-xs text-slate-500 font-mono">
            <span className="chip border-ink-700 text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-ok"/> live
            </span>
            <div className="relative">
  {user ? (
    <>
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-1 text-slate-300 hover:text-white uppercase"
      >
        <span>
          {(user.name || user.email || user.username || "User").toUpperCase()}
        </span>
        <span className="text-[10px]">▼</span>
      </button>

      {showMenu && (
        <div className="absolute right-0 mt-2 w-32 rounded-md border border-ink-700 bg-ink-900 shadow-lg overflow-hidden z-50">
          <button
            onClick={() => {
              localStorage.removeItem("ssa_user");
              localStorage.removeItem("ssa_token");
              window.location.href = "/login";
            }}
            className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-ink-800"
          >
            Logout
          </button>
        </div>
      )}
    </>
  ) : (
    <NavLink
      to="/login"
      className="text-slate-400 hover:text-slate-100"
    >
      Sign in
    </NavLink>
  )}
</div>

          </div>
        </div>
      </header>
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-6 py-6">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Navigate to="/chat" replace />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/agent" element={<AgentPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </Shell>
  );
}
