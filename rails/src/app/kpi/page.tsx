"use client";
import { useEffect, useState } from "react";
import Papa from "papaparse";

type Summary = { timestamp: string; total: string; submitted: string; paid: string; yieldPercent: string; zeroPays: string; zeroRatePercent: string };
type BySource = { source: string; count: string; submitted: string; paid: string; yieldPercent: string; zeroPays: string; zeroRatePercent: string };

async function fetchText(url: string) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${url} ${res.status}`);
  return await res.text();
}

export default function KPI() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [bySource, setBySource] = useState<BySource[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        // Adjust to how the UI serves local files; for a quick demo, copy latest CSVs under /public/reports
        // and name them kpi-summary-latest.csv and kpi-by-source-latest.csv.
        const sumCsv = await fetchText("/reports/kpi-summary-latest.csv");
        const byCsv  = await fetchText("/reports/kpi-by-source-latest.csv");

        const sumParsed = Papa.parse(sumCsv, { header: true });
        const byParsed  = Papa.parse(byCsv,  { header: true });

        setSummary(sumParsed.data as Summary);
        setBySource(byParsed.data.filter(Boolean) as BySource[]);
      } catch (e: any) {
        setErr(e.message);
      }
    })();
  }, []);

  return (
    <div style={{ padding: 16 }}>
      <h2>KPIs</h2>
      {err && <div style={{ color: "red" }}>{err}</div>}
      {summary && (
        <div style={{ display: "flex", gap: 16 }}>
          <div>Submitted: <strong>{summary.submitted}</strong></div>
          <div>Paid: <strong>{summary.paid}</strong></div>
          <div>Yield: <strong>{summary.yieldPercent}%</strong></div>
          <div>Zero-pay rate: <strong>{summary.zeroRatePercent}%</strong></div>
        </div>
      )}
      <div style={{ marginTop: 16 }}>
        <h3>By Source</h3>
        <table>
          <thead><tr><th>Source</th><th>Count</th><th>Submitted</th><th>Paid</th><th>Yield %</th><th>ZeroPays</th><th>ZeroRate %</th></tr></thead>
          <tbody>
            {bySource.map((r, i) => (
              <tr key={i}>
                <td>{r.source}</td><td>{r.count}</td><td>{r.submitted}</td><td>{r.paid}</td>
                <td>{r.yieldPercent}</td><td>{r.zeroPays}</td><td>{r.zeroRatePercent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
