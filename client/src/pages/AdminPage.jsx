import { useEffect, useState } from "react";
import { admin, customers } from "../services/api";

export default function AdminPage() {
  const [audit, setAudit] = useState([]);
  const [cid, setCid] = useState("");
  const [memory, setMemory] = useState(null);
  const [timeline, setTimeline] = useState([]);

const user = JSON.parse(localStorage.getItem("ssa_user") || "{}");

if (user.role !== "admin") {
  return (
    <div className="card p-8 text-center">
      <div className="text-red-400 text-lg font-semibold mb-2">
        Access Denied
      </div>
      <div className="text-slate-500">
        Only administrators can view this page.
      </div>
    </div>
  );
}

  useEffect(() => {
    admin.audit().then(setAudit).catch(() => setAudit([]));
  }, []);

  async function loadCustomer() {
    if (!cid) return;
    const [m, t] = await Promise.all([
      customers.memory(cid).catch(() => null),
      customers.interactions(cid).catch(() => []),
    ]);
    setMemory(m);
    setTimeline(t);
  }

  return (
    <div className="grid grid-cols-12 gap-6">
      <section className="card p-4 col-span-5">
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">Customer lookup</div>
        <div className="flex gap-2">
          <input
            value={cid}
            onChange={(e) => setCid(e.target.value)}
            placeholder="customerId"
            className="flex-1 bg-ink-800 border border-ink-700 rounded px-2 py-1.5 font-mono text-xs"
          />
          <button onClick={loadCustomer} className="btn-primary">Load</button>
        </div>

        {memory && (
          <div className="mt-4 space-y-3 text-sm">
            <div className="bg-ink-800 border border-ink-700 rounded p-3">
              <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-1">Memory summary</div>
              <div className="text-slate-200 text-xs leading-relaxed">{memory.summary || "—"}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-ink-800 border border-ink-700 rounded p-2">
                <div className="text-slate-500 mb-1">Open</div>
                {memory.openIssues?.length ? memory.openIssues.map((i, k) => <div key={k}>• {i}</div>) : <span className="text-slate-600">—</span>}
              </div>
              <div className="bg-ink-800 border border-ink-700 rounded p-2">
                <div className="text-slate-500 mb-1">Resolved</div>
                {memory.resolvedIssues?.length ? memory.resolvedIssues.map((i, k) => <div key={k}>• {i}</div>) : <span className="text-slate-600">—</span>}
              </div>
            </div>
          </div>
        )}

      </section>

      <section className="card p-4 col-span-7">
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">Interaction Timeline</div>
            <ul className="space-y-2 text-xs max-h-96 overflow-auto pr-1">
              {timeline.map((t) => (
                <li key={t._id} className="bg-ink-800 border border-ink-700 rounded p-2">
                  <div className="flex justify-between font-mono text-[10px] text-slate-500">
                    <span>{t.channel} • {t.status}</span>
                    <span>{new Date(t.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="text-slate-300 mt-1 line-clamp-2">
                    {t.messages?.[t.messages.length - 1]?.content || "—"}
                  </div>
                </li>
              ))}
            </ul>
      </section>
    </div>
  );
}
