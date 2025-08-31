// app/eob/page.tsx
"use client";
import { useEffect, useState } from "react";
import { listRecentEOBs, getEOB, getSearchParameters } from "@/lib/fhir";

function totalValue(eob: any, code: string) {
  const slice = (eob.total || []).find((t: any) => t.category?.coding?.[0]?.code === code);
  return slice?.amount?.value ?? 0;
}

export default function EobExplorer() {
  const [list, setList] = useState<any[]>([]);
  const [sel, setSel] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Filter states
  const [patientFilter, setPatientFilter] = useState<string>("");
  const [claimFilter, setClaimFilter] = useState<string>("");
  
  // Available search parameters
  const [availableParams, setAvailableParams] = useState<string[]>([]);
  const [loadingParams, setLoadingParams] = useState(false);

  async function loadAvailableParameters() {
    setLoadingParams(true);
    try {
      const params = await getSearchParameters('ExplanationOfBenefit');
      setAvailableParams(params);
    } catch (e: any) {
      console.warn('Failed to load search parameters:', e.message);
      // Use fallback parameters
      setAvailableParams(['_id', '_lastUpdated', 'patient', 'claim', 'created', 'status']);
    } finally {
      setLoadingParams(false);
    }
  }

  async function load() {
    setError(null);
    setLoading(true);
    try {
      // Build FHIR search parameters
      const params = new URLSearchParams();
      params.append('_count', '25');
      params.append('_elements', 'id,patient,claim,total,payment,created');
      
      // Patient filter
      if (patientFilter.trim()) {
        params.append('patient', patientFilter.trim());
      }
      
      // Claim filter
      if (claimFilter.trim()) {
        params.append('claim-identifier', claimFilter.trim());
      }

      const bundle = await listRecentEOBs(25, params.toString());
      const items = (bundle as any).entry?.map((e: any) => e.resource) || [];
      setList(items);
    } catch (e: any) { 
      setError(e.message); 
    } finally {
      setLoading(false);
    }
  }
  
  useEffect(() => { 
    loadAvailableParameters();
    load(); 
  }, []);

  async function open(id: string) {
    try {
      const e = await getEOB(id);
      setSel(e);
    } catch (e: any) {
      alert(`Failed to load EOB details: ${e.message}`);
    }
  }

  function clearFilters() {
    setPatientFilter("");
    setClaimFilter("");
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">EOB Explorer</h1>
          <p className="text-secondary mt-2">Explanation of Benefits analysis and payment tracking</p>
        </div>
        <div className="flex gap-3">
          <button onClick={load} disabled={loading} className="btn btn-primary">
            🔄 Refresh Data
          </button>
          <button className="btn btn-success">
            📊 Export Report
          </button>
        </div>
      </div>

      {/* Available Search Parameters Info */}
      <div className="card mb-6 bg-blue-50 border-blue-200">
        <h4 className="text-blue-800 font-semibold mb-2">🔍 Available Search Parameters</h4>
        {loadingParams ? (
          <div className="text-blue-600">Loading available parameters...</div>
        ) : (
          <div className="text-blue-700">
            <strong>ExplanationOfBenefit resource supports:</strong> {availableParams.join(', ')}
          </div>
        )}
      </div>
      
      {/* Filters Section */}
      <div className="card mb-6">
        <h3 className="text-xl font-semibold mb-4">Filters</h3>
        <div className="flex gap-4 items-end flex-wrap">
          <div className="form-group">
            <label className="form-label">Patient ID:</label>
            <input
              className="form-input"
              value={patientFilter}
              onChange={(e) => setPatientFilter(e.target.value)}
              placeholder="Patient identifier"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Claim ID:</label>
            <input
              className="form-input"
              value={claimFilter}
              onChange={(e) => setClaimFilter(e.target.value)}
              placeholder="Claim identifier"
            />
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={load} 
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Loading...' : 'Apply Filters'}
            </button>
            <button 
              onClick={clearFilters}
              className="btn btn-outline"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <strong>Error:</strong> {error}
        </div>
      )}
      
      {/* Results Summary */}
      {!loading && (
        <div className="mb-4 p-4 bg-surface rounded-lg border">
          <strong>Results:</strong> {list.length} EOB{list.length !== 1 ? 's' : ''} found
          {(patientFilter || claimFilter) && (
            <span className="text-muted ml-2">
              (filtered by {[patientFilter && 'Patient ID', claimFilter && 'Claim ID'].filter(Boolean).join(', ')})
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h3 className="text-xl font-semibold mb-4">EOB List</h3>
          {loading ? (
            <div className="card text-center py-8 text-muted">
              <div className="text-2xl mb-2">⏳</div>
              Loading EOBs...
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Submitted</th>
                    <th>Paid</th>
                    <th>Payment Date</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map(e => (
                    <tr 
                      key={e.id} 
                      onClick={() => open(e.id)} 
                      className="hover:bg-surface-hover cursor-pointer"
                    >
                      <td className="font-semibold">{e.id}</td>
                      <td>
                        <span className="font-semibold text-primary">
                          ${totalValue(e, "submitted").toLocaleString()}
                        </span>
                      </td>
                      <td>
                        <span className={`font-semibold ${
                          totalValue(e, "benefit") > 0 ? 'text-success' : 'text-error'
                        }`}>
                          ${totalValue(e, "benefit").toLocaleString()}
                        </span>
                      </td>
                      <td>{e.payment?.date || "-"}</td>
                    </tr>
                  ))}
                  {list.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-muted">
                        No EOBs found matching the current filters
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        <div>
          <h3 className="text-xl font-semibold mb-4">EOB Details</h3>
          {sel ? (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-lg font-semibold">Details: {sel.id}</h4>
                <button 
                  onClick={() => setSel(null)}
                  className="btn btn-sm btn-outline"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Patient:</label>
                    <div className="font-semibold">{sel.patient?.reference || "-"}</div>
                  </div>
                  <div>
                    <label className="form-label">Claim ID:</label>
                    <div className="font-semibold">{sel.claim?.identifier?.value || "-"}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Submitted Amount:</label>
                    <div className="text-xl font-bold text-primary">
                      ${totalValue(sel, "submitted").toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Paid Amount:</label>
                    <div className={`text-xl font-bold ${
                      totalValue(sel, "benefit") > 0 ? 'text-success' : 'text-error'
                    }`}>
                      ${totalValue(sel, "benefit").toLocaleString()}
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="form-label">Payment Date:</label>
                  <div className="font-semibold">{sel.payment?.date || "-"}</div>
                </div>
                
                <div className="pt-4 border-t">
                  <h5 className="font-semibold mb-3">Adjudication Reasons</h5>
                  {(sel.item || []).flatMap((it: any) => it.adjudication || []).length > 0 ? (
                    <div className="space-y-2">
                      {(sel.item || []).flatMap((it: any) => it.adjudication || []).map((a: any, i: number) => (
                        <div key={i} className="p-3 bg-gray-50 rounded-lg">
                          <div className="font-semibold text-primary">
                            {a.reason?.coding?.[0]?.code || "Unknown"}
                          </div>
                          {a.reason?.coding?.[0]?.display && (
                            <div className="text-sm text-muted mt-1">
                              {a.reason.coding[0].display}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-muted italic text-center py-4">
                      No adjudication reasons found
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="card text-center py-12 text-muted">
              <div className="text-4xl mb-4">📋</div>
              <div className="text-lg">Select an EOB from the list to view details</div>
            </div>
          )}
        </div>
      </div>

      {/* AI Insights */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">🤖 AI EOB Insights</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3 text-success">✅ Payment Trends</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Total submitted: ${list.reduce((sum, e) => sum + totalValue(e, "submitted"), 0).toLocaleString()}</li>
              <li>• Total paid: ${list.reduce((sum, e) => sum + totalValue(e, "benefit"), 0).toLocaleString()}</li>
              <li>• Payment rate: {list.length > 0 ? Math.round((list.filter(e => totalValue(e, "benefit") > 0).length / list.length) * 100) : 0}%</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ Analysis Notes</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• {list.filter(e => totalValue(e, "benefit") === 0).length} EOBs with no payment</li>
              <li>• {list.filter(e => totalValue(e, "benefit") > 0 && totalValue(e, "benefit") < totalValue(e, "submitted")).length} partial payments</li>
              <li>• Consider payment pattern analysis</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
