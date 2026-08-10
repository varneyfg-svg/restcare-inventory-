"use client";

import { useEffect, useState } from "react";

export default function CountEntry() {
  const [items, setItems] = useState(null);
  const [entries, setEntries] = useState({});
  const [countedBy, setCountedBy] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/items")
      .then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setItems(d.items)))
      .catch((e) => setError(String(e)));
  }, []);

  function setField(id, field, value) {
    setEntries((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  async function submit() {
    setSaving(true);
    setMsg("");
    setError("");
    try {
      const payload = {
        counted_by: countedBy,
        entries: (items || []).map((it) => ({
          item_id: it.id,
          quantity: entries[it.id]?.quantity ?? "",
          note: entries[it.id]?.note ?? "",
        })),
      };
      const r = await fetch("/api/counts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await r.json();
      if (d.error) setError(d.error);
      else {
        setMsg(`Saved ${d.saved} item counts. Thank you!`);
        setEntries({});
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>Count Entry</h1>
      <p className="sub">
        Enter this week&apos;s quantity for each item. Add a note if something looks unusual
        (for example &quot;almost out&quot; or &quot;new resident uses more&quot;).
      </p>

      <div className="card">
        <label>
          Counted by:{" "}
          <input
            type="text"
            style={{ width: 220 }}
            value={countedBy}
            onChange={(e) => setCountedBy(e.target.value)}
            placeholder="Your name"
          />
        </label>
      </div>

      <div className="card">
        {!items && !error && <p className="notice">Loading items…</p>}
        {items && (
          <table>
            <thead>
              <tr><th>Item</th><th>Last</th><th>Qty</th><th>Note (optional)</th></tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>
                    {it.name}
                    <div className="notice">{it.unit}</div>
                  </td>
                  <td>{it.latest_count ? it.latest_count.quantity : "—"}</td>
                  <td>
                    <input
                      className="qty"
                      type="number"
                      min="0"
                      value={entries[it.id]?.quantity ?? ""}
                      onChange={(e) => setField(it.id, "quantity", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      value={entries[it.id]?.note ?? ""}
                      onChange={(e) => setField(it.id, "note", e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p style={{ marginTop: 14 }}>
          <button className="btn" onClick={submit} disabled={saving || !items}>
            {saving ? "Saving…" : "Submit Count"}
          </button>
        </p>
        {msg && <p className="success">{msg}</p>}
        {error && <p className="error">{error}</p>}
      </div>
    </>
  );
}
