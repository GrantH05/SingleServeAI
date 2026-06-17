import { useEffect, useState } from "react";
import { analytics } from "../services/api";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from "recharts";

const KPI_DEFS = [
  ["FCR", "First Contact Resolution", "%"],
  ["AHT", "Avg Handle Time", "s"],
  ["CSAT", "Customer Satisfaction", ""],
  ["NPS", "Net Promoter Score", ""],
  ["channelSwitchRate", "Channel Switch Rate", "%"],
  ["customerEffortScore", "Customer Effort Score", ""],
  ["totalInteractions", "Total Interactions", ""],
];

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [churn, setChurn] = useState([]);
  const [channels, setChannels] = useState(null);

  useEffect(() => {
    analytics.dashboard().then(setData).catch(() => setData({ kpis: {}, trend: [], byChannel: [] }));
    analytics.churn().then(setChurn).catch(() => setChurn([]));
    analytics.channels().then(setChannels).catch(() => setChannels(null));
  }, []);

  if (!data) return <div className="text-slate-500 text-sm">Loading analytics…</div>;
    console.log(data);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {KPI_DEFS.map(([k, label, unit]) => (
          <div key={k} className="card p-3">
            <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{label}</div>
            <div className="mt-1 font-mono text-2xl text-accent">
              {data.kpis?.[k] ?? "—"}<span className="text-xs text-slate-500 ml-1">{unit}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="card p-4 col-span-8">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">KPI trend (30d)</div>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={data.trend}>
                <CartesianGrid stroke="#1a2030" />
                <XAxis dataKey="date" stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} />
                <Tooltip contentStyle={{ background: "#0a0e15", border: "1px solid #1a2030" }} />
                <Line type="monotone" dataKey="CSAT" stroke="#5eead4" dot={false} />
                <Line type="monotone" dataKey="FCR" stroke="#fbbf24" dot={false} />
                <Line type="monotone" dataKey="NPS" stroke="#f87171" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-4 col-span-4">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">Interactions by channel</div>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={data.byChannel}>
                <CartesianGrid stroke="#1a2030" />
                <XAxis dataKey="_id" stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} />
                <Tooltip contentStyle={{ background: "#0a0e15", border: "1px solid #1a2030" }} />
                <Bar dataKey="count" fill="#5eead4" />
                <Bar dataKey="escalated" fill="#f87171" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Churn risk</div>
          <span className="kbd">{churn.length} customers ≥ 60</span>
        </div>
        <table className="w-full text-sm">
          <thead className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
            <tr><th className="text-left py-2">Customer</th><th className="text-left">Joined</th><th className="text-right">Risk</th><th></th></tr>
          </thead>
          <tbody className="divide-y divide-ink-700">
            {churn.map((c) => (
              <tr key={c.customerId}>
                <td className="py-2 font-mono text-xs">{c.customerId}</td>
                <td className="text-slate-300 font-mono text-xs">
  {new Date(c.createdAt).toLocaleDateString("en-GB")}
</td>
                <td className="text-right font-mono text-danger">{c.churnRisk}</td>
                
              </tr>
            ))}
            {churn.length === 0 && (
              <tr><td colSpan="4" className="text-center py-8 text-xs text-slate-500">No customers above the risk threshold.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {channels && (
        <div className="card p-4">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">
            Cross-channel customers: <span className="text-accent">{channels.crossChannelCustomers}</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {channels.matrix?.map((m) => (
              <div key={m._id} className="bg-ink-800 border border-ink-700 rounded p-3">
                <div className="font-mono text-xs uppercase text-slate-400">{m._id}</div>
                <div className="text-accent font-mono text-lg">{m.interactions}</div>
                <div className="text-[10px] text-slate-500">{m.customers} customers</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
