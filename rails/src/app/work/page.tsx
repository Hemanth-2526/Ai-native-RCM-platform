"use client";
import { useEffect, useState } from "react";
import { listOpenTasks, getTask, updateTask } from "@/lib/fhir";

type TaskRow = { id: string; status: string; authoredOn?: string; focus?: any; for?: any };

export default function WorkQueue() {
  const [rows, setRows] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const bundle = await listOpenTasks(50);
      const items = (bundle.entry || []).map((e: any) => e.resource).map((t: any) => ({
        id: t.id,
        status: t.status,
        authoredOn: t.authoredOn,
        focus: t.focus,
        for: t.for
      }));
      setRows(items);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function addNote(id: string, text: string) {
    const t = await getTask(id);
    if (!t.note) t.note = [];
    t.note.push({ text });
    await updateTask(t);
    await load();
  }

  async function complete(id: string) {
    const t = await getTask(id);
    t.status = "completed";
    if (!t.note) t.note = [];
    t.note.push({ text: `Completed via UI at ${new Date().toISOString()}` });
    await updateTask(t);
    await load();
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Work Queue</h2>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: "red" }}>{error}</div>}
      <button onClick={load}>Refresh</button>
      <table style={{ width: "100%", marginTop: 12, borderCollapse: "collapse" }}>
        <thead>
          <tr><th>ID</th><th>Status</th><th>Authored</th><th>Focus</th><th>Patient</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.status}</td>
              <td>{r.authoredOn}</td>
              <td>{r.focus?.reference || r.focus?.identifier?.value || "-"}</td>
              <td>{r.for?.reference || "-"}</td>
              <td>
                <button onClick={() => addNote(r.id, "Note from UI")}>Add note</button>
                <button onClick={() => complete(r.id)} style={{ marginLeft: 8 }}>Complete</button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && !loading && <tr><td colSpan={6}>No open tasks</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
