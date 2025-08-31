"use client";
import { useEffect, useState } from "react";
import { listRecentEOBs, getEOB } from "@/lib/fhir";

function totalValue(eob: any, code: string) {
  const slice = (eob.total || []).find((t: any) => t.category?.coding?.code === code);
  return slice?.amount?.value ?? 0;
}

export default function EobExplorer() {
  const [list, setList] = useState<any[]>([]);
  const [sel, setSel] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const bundle = await listRecentEOBs(25);
      const items = (bundle.entry || []).map((e: any) => e.resource);
      setList(items);
    } catch (e: any) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function open(id: string) {
    const e = await getEOB(id);
    setSel(e);
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>EOB Explorer</h2>
      {error && <div style={{ color: "red" }}>{error}</div>}
      <div style={{ display: "flex", gap: 24 }}>
        <div style={{ flex: 1 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr><th>ID</th><th>Submitted</th><th>Paid</th><th>PaymentDate</th></tr>
            </thead>
            <tbody>
              {list.map(e => (
                <tr key={e.id} onClick={() => open(e.id)} style={{ cursor: "pointer" }}>
                  <td>{e.id}</td>
                  <td>{totalValue(e, "submitted")}</td>
                  <td>{totalValue(e, "benefit")}</td>
                  <td>{e.payment?.date || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ flex: 1 }}>
          {sel ? (
            <div>
              <h3>Details: {sel.id}</h3>
              <div>Patient: {sel.patient?.reference}</div>
              <div>ClaimId: {sel.claim?.identifier?.value || "-"}</div>
              <div>Submitted: {totalValue(sel, "submitted")}</div>
              <div>Paid: {totalValue(sel, "benefit")}</div>
              <div>PaymentDate: {sel.payment?.date || "-"}</div>
              <div style={{ marginTop: 12 }}>
                <strong>Adjudication reasons</strong>
                <ul>
                  {(sel.item || []).flatMap((it: any) => it.adjudication || []).map((a: any, i: number) => (
                    <li key={i}>{a.reason?.coding?.code} {a.reason?.coding?.display}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : <div>Select an EOB</div>}
        </div>
      </div>
    </div>
  );
}
