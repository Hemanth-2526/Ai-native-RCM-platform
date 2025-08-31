// app/kpi/page.tsx
"use client";
import { useEffect, useState } from "react";
import Papa from "papaparse";

type Summary = { 
  timestamp: string; 
  total: string; 
  submitted: string; 
  paid: string; 
  yieldPercent: string; 
  zeroPays: string; 
  zeroRatePercent: string 
};

type BySource = { 
  source: string; 
  count: string; 
  submitted: string; 
  paid: string; 
  yieldPercent: string; 
  zeroPays: string; 
  zeroRatePercent: string 
};

async function fetchText(url: string) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${url} ${res.status}`);
  return await res.text();
}

export default function KPI() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [bySource, setBySource] = useState<BySource[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  async function loadKPIs() {
    setLoading(true);
    setErr(null);
    try {
      // The backend copy step will maintain these two files in /public/reports
      const sumCsv = await fetchText("/reports/kpi-summary-latest.csv");
      const byCsv  = await fetchText("/reports/kpi-by-source-latest.csv");

      const sumParsed = Papa.parse(sumCsv, { header: true });
      const byParsed  = Papa.parse(byCsv,  { header: true });

      if (sumParsed.data && sumParsed.data.length > 0) {
        setSummary(sumParsed.data[0] as Summary);
      } else {
        throw new Error("No summary data found in CSV");
      }

      if (byParsed.data && byParsed.data.length > 0) {
        setBySource((byParsed.data as any[]).filter(Boolean) as BySource[]);
      } else {
        setBySource([]);
      }

      setLastUpdated(new Date().toLocaleString());
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { 
    loadKPIs(); 
  }, []);

  function formatCurrency(value: string | number): string {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '$0.00';
    return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function formatPercent(value: string | number): string {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0.0%';
    return `${num.toFixed(1)}%`;
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">KPI Dashboard</h1>
          <p className="text-secondary mt-2">Key Performance Indicators and Revenue Analytics</p>
        </div>
        <div className="flex gap-3 items-center">
          {lastUpdated && (
            <span className="text-sm text-muted">
              Last updated: {lastUpdated}
            </span>
          )}
          <button 
            onClick={loadKPIs} 
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Loading...' : '🔄 Refresh'}
          </button>
        </div>
      </div>

      {err && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <strong>Error loading KPI data:</strong> {err}
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card text-center bg-blue-50 border-blue-200">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {formatCurrency(summary.submitted)}
            </div>
            <div className="text-blue-800 font-semibold">Total Submitted</div>
          </div>
          
          <div className="card text-center bg-green-50 border-green-200">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {formatCurrency(summary.paid)}
            </div>
            <div className="text-green-800 font-semibold">Total Paid</div>
          </div>
          
          <div className="card text-center bg-orange-50 border-orange-200">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {formatPercent(summary.yieldPercent)}
            </div>
            <div className="text-orange-800 font-semibold">Yield Rate</div>
          </div>
          
          <div className="card text-center bg-pink-50 border-pink-200">
            <div className="text-3xl font-bold text-pink-600 mb-2">
              {formatPercent(summary.zeroRatePercent)}
            </div>
            <div className="text-pink-800 font-semibold">Zero-Pay Rate</div>
          </div>
        </div>
      )}

      {/* By Source Table */}
      <div className="card">
        <h3 className="text-xl font-semibold mb-4">Performance by Source</h3>
        {bySource.length > 0 ? (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th className="text-right">Count</th>
                  <th className="text-right">Submitted</th>
                  <th className="text-right">Paid</th>
                  <th className="text-right">Yield %</th>
                  <th className="text-right">Zero Pays</th>
                  <th className="text-right">Zero Rate %</th>
                </tr>
              </thead>
              <tbody>
                {bySource.map((r, i) => (
                  <tr key={i} className="hover:bg-surface-hover">
                    <td className="font-semibold">{r.source}</td>
                    <td className="text-right">{r.count}</td>
                    <td className="text-right font-mono text-primary">
                      {formatCurrency(r.submitted)}
                    </td>
                    <td className="text-right font-mono text-success">
                      {formatCurrency(r.paid)}
                    </td>
                    <td className="text-right font-mono text-info">
                      {formatPercent(r.yieldPercent)}
                    </td>
                    <td className="text-right">{r.zeroPays}</td>
                    <td className="text-right font-mono text-warning">
                      {formatPercent(r.zeroRatePercent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-muted">
            {loading ? (
              <div>
                <div className="text-2xl mb-2">⏳</div>
                Loading KPI data...
              </div>
            ) : (
              <div>
                <div className="text-2xl mb-2">📊</div>
                No source data available
              </div>
            )}
          </div>
        )}
      </div>

      {/* Data Source Info */}
      <div className="card mt-8 bg-gray-50 border-gray-200">
        <h4 className="font-semibold mb-2">📋 Data Source Information</h4>
        <div className="text-sm text-secondary space-y-1">
          <div><strong>Source:</strong> KPI metrics are automatically synced from the backend after each daily run.</div>
          <div><strong>Files:</strong> kpi-summary-latest.csv, kpi-by-source-latest.csv</div>
          <div><strong>Location:</strong> public/reports/ (managed by copy-kpi-files.ps1)</div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">🤖 AI KPI Insights</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3 text-success">✅ Performance Highlights</h4>
            <ul className="text-sm text-secondary space-y-2">
              {summary && (
                <>
                  <li>• Total revenue submitted: {formatCurrency(summary.submitted)}</li>
                  <li>• Total revenue collected: {formatCurrency(summary.paid)}</li>
                  <li>• Overall yield rate: {formatPercent(summary.yieldPercent)}</li>
                </>
              )}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ Areas for Improvement</h4>
            <ul className="text-sm text-secondary space-y-2">
              {summary && (
                <>
                  <li>• Zero-pay rate: {formatPercent(summary.zeroRatePercent)}</li>
                  <li>• {summary.zeroPays} claims resulted in zero payment</li>
                  <li>• Consider root cause analysis for zero-pay claims</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
