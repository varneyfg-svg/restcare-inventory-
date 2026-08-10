"use client";

import { useEffect, useState } from "react";

export default function ReorderList() {
  const [reorders, setReorders] = useState(null);
  const [summary, setSummary] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const [r1, r2] = await Promise.all([fetch("/api/reorders"), fetch("/api/summary")]);
    const d1 = await r1.json();
    const d2 = await r2.json();
    if (d1.error) setError(d1.error);
    else setReorders(d1.reorders);
    if (d2.summary) setSummary(d2.summary);
  }

  useEffect(() => {
    load().catch((e) => setError(String(e)));
  }, []);

  async function generate() {
    setGenerating(true);
    setError("");
    try {
      const r = await fetch("/api/summary", { method: "POST" });
      const d = await r.json();
      if (d.error) setError(d.error);
      await load();
    } catch (e) {
      setError(String(e));
    } finally {
      setGenerating(false);
    }
  }

  async function act(id, action) {
    setError("");
    const r = await fetch("/api/reorders", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    const d = await r.json();
    if (d.error) setError(d.error);
    await load();
  }

  const priClass = (p) => (p === "high" ? "high" : p === "medium" ? "medium" : "lowpri");

  return (
    <>
      <h1>Reorder List</h1>
      <p className="sub">
        Claude reviews the count history and caregiver notes, then drafts a prioritized
        reorder list. You adjust and mark items ordered; caregivers mark them received.
      </p>

      <div className="card">
        <button className="btn" onClick={generate} disabled={generating}>
          {generating ? "Asking Claude…" : "Generate Reorder Summary"}
        </button>
        {summary && (
          <div style={{ marginTop: 12 }}>
            <p className="notice">
              Claude&apos;s summary from {new Date(summary.created_at).toLocaleString()}:
            </p>
            <div className="summary-box">{summary.content}</div>
          </div>
        )}
        {error && <p className="error">{error}</p>}
      </div>

      <div className="card">
        <h2>Items to Order</h2>
        {!reorders && <p className="notice">Loading…</p>}
        {reorders && reorders.length === 0 && (
          <p className="notice">No reorder items yet. Generate a summary above.</p>
        )}
        {reorders && reorders.length > 0 && (
          <table>
            <thead>
              <tr><th>Item</th><th>Qty</th><th>Priority</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {reorders.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.items?.name}
                    <div className="notice">{r.items?.supplier}</div>
                  </td>
                  <td>{r.quantity}</td>
                  <td><span className={`badge ${priClass(r.priority)}`}>{r.priority.toUpperCase()}</span></td>
                  <td><span className="badge status">{r.status}</span></td>
                  <td>
                    {r.status === "suggested" && (
                      <button className="btn small" onClick={() => act(r.id, "ordered")}>Mark Ordered</button>
                    )}
                    {r.status === "ordered" && (
                      <button className="btn small secondary" onClick={() => act(r.id, "received")}>Mark Received</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
