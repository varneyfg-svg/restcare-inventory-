"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const [items, setItems] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/items")
      .then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setItems(d.items)))
      .catch((e) => setError(String(e)));
    fetch("/api/alerts")
      .then((r) => r.json())
      .then((d) => setAlerts(d.alerts || []))
      .catch(() => {});
  }, []);

  const lastCount = items
    ?.map((it) => it.latest_count?.counted_at)
    .filter(Boolean)
    .sort()
    .pop();

  const low = (items || []).filter(
    (it) => it.latest_count && it.latest_count.quantity <= it.reorder_threshold
  );

  return (
    <>
      <h1>Dashboard</h1>
      <p className="sub">
        Weekly supply inventory for Rest Care Home Services. Caregivers count on Sundays,
        the app flags anything low, and Claude drafts the reorder list.
      </p>

      {error && <p className="error">Error: {error}</p>}

      <div className="card">
        <h2>Status</h2>
        <p className="notice">
          Last count submitted:{" "}
          <strong>{lastCount ? new Date(lastCount).toLocaleDateString() : "no counts yet"}</strong>
        </p>
        <p style={{ marginTop: 12 }}>
          <Link className="btn" href="/count">Start Count</Link>{" "}
          <Link className="btn secondary" href="/reorder">Reorder List</Link>
        </p>
      </div>

      <div className="card">
        <h2>Low Stock ({low.length})</h2>
        {!items && <p className="notice">Loading…</p>}
        {items && low.length === 0 && <p className="notice">Nothing at or below its reorder threshold.</p>}
        {low.length > 0 && (
          <table>
            <thead>
              <tr><th>Item</th><th>Latest count</th><th>Threshold</th><th>Par</th></tr>
            </thead>
            <tbody>
              {low.map((it) => (
                <tr key={it.id}>
                  <td>{it.name} <span className="badge low">LOW</span></td>
                  <td>{it.latest_count.quantity}</td>
                  <td>{it.reorder_threshold}</td>
                  <td>{it.par_level}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Weekly Alerts</h2>
        {alerts.length === 0 && (
          <p className="notice">No alerts yet. The scheduled check runs every Sunday at 8 PM.</p>
        )}
        {alerts.map((a) => (
          <div key={a.id} className={`alert ${a.kind === "all_clear" ? "all_clear" : ""}`}>
            <strong>{new Date(a.created_at).toLocaleString()}:</strong> {a.content}
          </div>
        ))}
      </div>
    </>
  );
}
