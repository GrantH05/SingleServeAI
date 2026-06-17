import { useEffect, useMemo, useRef, useState } from "react";
import { chat, customers } from "../services/api";
import { socket } from "../services/socket";

const CHANNELS = [
  { id: "web", label: "Web" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "email", label: "Email" },
  { id: "call", label: "Call" },
];

export default function ChatPage() {
  const [customerId, setCustomerId] = useState(
    () => localStorage.getItem("ssa_demo_cid") || `cust_${Math.random().toString(36).slice(2, 8)}`
  );
  const [channel, setChannel] = useState("web");
  const sessionId = useMemo(() => `${channel}_${customerId}_${Date.now().toString(36)}`, [channel, customerId]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [nba, setNba] = useState(null);
  const [memory, setMemory] = useState(null);
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("ssa_demo_cid", customerId);
    customers.memory(customerId).then(setMemory).catch(() => setMemory(null));
  }, [customerId]);

  useEffect(() => {
    socket.emit("join:session", sessionId);
  }, [sessionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text) {
    const content = text ?? input.trim();
    if (!content || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content }]);
    setBusy(true);
    try {
      const res = await chat.send({ customerId, channel, sessionId, message: content });
      setMessages((m) => [...m, { role: "ai", content: res.reply, sentiment: res.sentiment }]);
      setNba(res.nba);
    } catch (e) {
      setMessages((m) => [...m, { role: "ai", content: `⚠️ ${e?.response?.data?.error || e.message}` }]);
    } finally {
      setBusy(false);
    }
  }

  const remembers = memory?.summary?.length > 0;

  return (
    <div className="grid grid-cols-12 gap-6 h-[calc(100vh-7rem)]">
      <aside className="col-span-3 card p-4 flex flex-col gap-4 overflow-auto">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-1">Customer</div>
          <input
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-full bg-ink-800 border border-ink-700 rounded px-2 py-1.5 font-mono text-xs"
          />
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-1">Channel</div>
          <div className="flex flex-wrap gap-1">
            {CHANNELS.map((c) => (
              <button
                key={c.id}
                onClick={() => setChannel(c.id)}
                className={`chip ${
                  channel === c.id
                    ? "border-accent text-accent bg-accent/10"
                    : "border-ink-700 text-slate-400 hover:text-slate-200"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="border-t border-ink-700 pt-3">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-2">Memory profile</div>
          {memory ? (
            <div className="space-y-2 text-xs">
              <p className="text-slate-300 leading-relaxed">{memory.summary || "no summary yet"}</p>
              {memory.openIssues?.length > 0 && (
                <div>
                  <div className="text-slate-500 mb-1">Open issues</div>
                  <ul className="list-disc list-inside text-slate-300">
                    {memory.openIssues.map((i, idx) => (<li key={idx}>{i}</li>))}
                  </ul>
                </div>
              )}
              {memory.sentimentTrend?.length > 0 && (
                <div>
                  <div className="text-slate-500 mb-1">Recent sentiment</div>
                  <div className="flex gap-1 flex-wrap">
                    {memory.sentimentTrend.slice(-8).map((s, i) => (
                      <span key={i} className={`chip ${
                        s.label === "positive" ? "border-ok/40 text-ok"
                        : s.label === "negative" || s.label === "frustrated" ? "border-danger/40 text-danger"
                        : "border-ink-700 text-slate-400"
                      }`}>{s.label}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : <div className="text-xs text-slate-500">No memory yet — first contact.</div>}
        </div>
      </aside>

      <section className="col-span-6 card flex flex-col">
        {remembers && (
          <div className="px-4 py-2 border-b border-ink-700 bg-accent/5 text-xs text-accent font-mono">
            ◇ We remember your issue from last time — context loaded.
          </div>
        )}
        <div className="flex-1 overflow-auto p-5 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-slate-500 text-sm mt-20">
              Start typing — the AI has your full history loaded.
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                m.role === "user"
                  ? "bg-accent text-ink-950"
                  : "bg-ink-800 border border-ink-700 text-slate-100"
              }`}>{m.content}</div>
            </div>
          ))}
          {busy && (
            <div className="text-xs text-slate-500 font-mono animate-pulse">AI is thinking…</div>
          )}
          <div ref={endRef} />
        </div>
        <div className="border-t border-ink-700 p-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a message — Enter to send"
            className="flex-1 bg-ink-800 border border-ink-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
          <button onClick={() => send()} disabled={busy} className="btn-primary disabled:opacity-50">Send</button>
        </div>
      </section>

      <aside className="col-span-3 card p-4 overflow-auto">
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-2">Next Best Action</div>
        {nba ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className={`chip ${
                nba.priority === "high" ? "border-danger/40 text-danger"
                : nba.priority === "medium" ? "border-warn/40 text-warn"
                : "border-ok/40 text-ok"
              }`}>{nba.priority}</span>
              <span className="font-mono text-xs uppercase tracking-wider">{nba.action}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{nba.reasoning}</p>
            <div className="text-xs text-slate-500 mb-1">Suggested script</div>
            <div className="bg-ink-800 border border-ink-700 rounded p-2 text-xs text-slate-200">{nba.suggestedScript}</div>
            <button onClick={() => send(nba.suggestedScript)} className="btn-ghost w-full justify-center">
              Use this script
            </button>
          </div>
        ) : <div className="text-xs text-slate-500">No recommendation yet.</div>}
      </aside>
    </div>
  );
}
