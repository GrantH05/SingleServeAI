import { useEffect, useState } from "react";
import { admin, customers } from "../services/api";
import { socket } from "../services/socket";

export default function AgentPage() {
  const [queue, setQueue] = useState([]);
  const [selected, setSelected] = useState(null);
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    admin.handoffs().then(setQueue).catch(() => setQueue([]));
    socket.emit("join:agent");
    const onNew = (h) => setQueue((q) => [{ ...h, _id: h.handoffId, status: "pending" }, ...q]);
    socket.on("handoff:new", onNew);
    return () => socket.off("handoff:new", onNew);
  }, []);

  useEffect(() => {
    if (!selected?.customerId) return setCustomer(null);
    customers.memory(selected.customerId).then(setCustomer);
  }, [selected]);

  async function claim(h) {
    try {
      const updated = await admin.claim(h.interactionId);
      setQueue((q) => q.map((x) => (x._id === h._id ? updated : x)));
    } catch (e) { alert(e?.response?.data?.error || e.message); }
  }

  return (
    <div className="grid grid-cols-12 gap-6 h-[calc(100vh-7rem)]">
      <aside className="col-span-4 card overflow-auto">
        <div className="px-4 py-3 border-b border-ink-700 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Live escalations</span>
          <span className="kbd">{queue.length}</span>
        </div>
        <ul className="divide-y divide-ink-700">
          {queue.map((h) => (
            <li
              key={h._id}
              onClick={() => setSelected(h)}
              className={`px-4 py-3 cursor-pointer hover:bg-ink-800 ${selected?._id === h._id ? "bg-ink-800" : ""}`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono">{h.customerId}</span>
                <span className={`chip ${
                  h.sentimentAtHandoff === "frustrated" || h.sentimentAtHandoff === "negative"
                    ? "border-danger/40 text-danger"
                    : "border-ink-700 text-slate-400"
                }`}>{h.sentimentAtHandoff}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1 line-clamp-2">{h.handoffSummary}</div>
              <div
  className={`text-[10px] mt-1 font-mono uppercase ${
    h.status === "claimed"
      ? "text-green-600"
      : "text-red-600"
  }`}
>
  {h.status}
</div>
            </li>
          ))}
          {queue.length === 0 && <li className="px-4 py-8 text-center text-xs text-slate-500">Queue empty.</li>}
        </ul>
      </aside>

      <section className="col-span-8 card p-6 overflow-auto">
        {selected ? (
          <div className="space-y-5">
            <header className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Handoff</div>
                <h1 className="font-mono text-lg">{selected.customerId}</h1>
              </div>
              <div className="flex gap-2">
                <span className={`chip ${selected.status === "claimed" ? "border-ok/40 text-ok" : "border-warn/40 text-warn"}`}>
                  {selected.status}
                </span>
                {selected.status === "pending" && (
                  <button onClick={() => claim(selected)} className="btn-primary">Claim</button>
                )}
              </div>
            </header>

            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-1">AI-generated summary</div>
              <div className="bg-ink-800 border border-ink-700 rounded p-3 text-sm leading-relaxed">
                {selected.handoffSummary}
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-1">Recommended next steps</div>
              <ol className="list-decimal list-inside text-sm space-y-1 text-slate-200">
                {(selected.recommendedNextSteps || []).map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>

            {customer && (
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-1">Customer memory</div>
                <div className="bg-ink-800 border border-ink-700 rounded p-3 text-sm">
                  <div className="text-slate-300">{customer.summary || "no summary"}</div>
                  {customer.openIssues?.length > 0 && (
                    <div className="mt-2 text-xs text-slate-400">
                      Open: {customer.openIssues.join("; ")}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full grid place-items-center text-slate-500 text-sm">
            Select a handoff to inspect.
          </div>
        )}
      </section>
    </div>
  );
}
