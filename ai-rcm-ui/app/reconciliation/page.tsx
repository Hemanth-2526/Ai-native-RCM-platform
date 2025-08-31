// app/reconciliation/page.tsx
"use client";
import { useState, useEffect } from "react";

interface ReconciliationItem {
  id: string;
  claimId: string;
  patientId: string;
  patientName: string;
  serviceDate: string;
  expectedAmount: number;
  actualAmount: number;
  variance: number;
  varianceType: 'overpayment' | 'underpayment' | 'correct';
  status: 'pending' | 'reviewed' | 'resolved' | 'escalated';
  payer: string;
  paymentDate: string;
  notes: string[];
  aiScore: number;
}

interface ReconciliationSummary {
  totalClaims: number;
  totalExpected: number;
  totalActual: number;
  totalVariance: number;
  overpayments: number;
  underpayments: number;
  accuracyRate: number;
}

export default function ReconciliationPage() {
  const [reconciliationItems, setReconciliationItems] = useState<ReconciliationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterVariance, setFilterVariance] = useState("all");
  const [timeRange, setTimeRange] = useState("30");
  const [selectedItem, setSelectedItem] = useState<ReconciliationItem | null>(null);
  const [showNewItem, setShowNewItem] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    const mockData: ReconciliationItem[] = [
      {
        id: "REC-001",
        claimId: "CLM-2025-001",
        patientId: "P-12345",
        patientName: "Ahmed Al-Rashid",
        serviceDate: "2025-08-25",
        expectedAmount: 850,
        actualAmount: 850,
        variance: 0,
        varianceType: "correct",
        status: "resolved",
        payer: "Oman Insurance Company",
        paymentDate: "2025-08-30",
        notes: ["Payment matches expected amount"],
        aiScore: 100
      },
      {
        id: "REC-002",
        claimId: "CLM-2025-002",
        patientId: "P-12346",
        patientName: "Fatima Al-Zahra",
        serviceDate: "2025-08-24",
        expectedAmount: 1200,
        actualAmount: 1080,
        variance: -120,
        varianceType: "underpayment",
        status: "reviewed",
        payer: "Takaful Insurance",
        paymentDate: "2025-08-29",
        notes: ["Underpayment due to deductible", "Patient responsibility: $120"],
        aiScore: 85
      },
      {
        id: "REC-003",
        claimId: "CLM-2025-003",
        patientId: "P-12347",
        patientName: "Omar Al-Hassan",
        serviceDate: "2025-08-23",
        expectedAmount: 650,
        actualAmount: 715,
        variance: 65,
        varianceType: "overpayment",
        status: "pending",
        payer: "Gulf Insurance Group",
        paymentDate: "2025-08-28",
        notes: ["Overpayment detected", "Requires refund processing"],
        aiScore: 92
      },
      {
        id: "REC-004",
        claimId: "CLM-2025-004",
        patientId: "P-12348",
        patientName: "Aisha Al-Mansouri",
        serviceDate: "2025-08-22",
        expectedAmount: 1800,
        actualAmount: 1620,
        variance: -180,
        varianceType: "underpayment",
        status: "escalated",
        payer: "Oman Insurance Company",
        paymentDate: "2025-08-27",
        notes: ["Significant underpayment", "Appeal required", "Medical necessity review"],
        aiScore: 45
      }
    ];
    setReconciliationItems(mockData);
  }, []);

  const filteredItems = reconciliationItems.filter(item => {
    const matchesSearch = item.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.claimId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.patientId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || item.status === filterStatus;
    const matchesVariance = filterVariance === "all" || item.varianceType === filterVariance;
    return matchesSearch && matchesStatus && matchesVariance;
  });

  const summary: ReconciliationSummary = {
    totalClaims: reconciliationItems.length,
    totalExpected: reconciliationItems.reduce((sum, item) => sum + item.expectedAmount, 0),
    totalActual: reconciliationItems.reduce((sum, item) => sum + item.actualAmount, 0),
    totalVariance: reconciliationItems.reduce((sum, item) => sum + item.variance, 0),
    overpayments: reconciliationItems.filter(item => item.varianceType === 'overpayment').reduce((sum, item) => sum + item.variance, 0),
    underpayments: Math.abs(reconciliationItems.filter(item => item.varianceType === 'underpayment').reduce((sum, item) => sum + item.variance, 0)),
    accuracyRate: reconciliationItems.filter(item => item.varianceType === 'correct').length / reconciliationItems.length * 100
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { class: "badge-warning", text: "Pending" },
      reviewed: { class: "badge-info", text: "Reviewed" },
      resolved: { class: "badge-success", text: "Resolved" },
      escalated: { class: "badge-error", text: "Escalated" }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getVarianceBadge = (varianceType: string) => {
    const varianceConfig = {
      overpayment: { class: "badge-success", text: "Overpayment" },
      underpayment: { class: "badge-error", text: "Underpayment" },
      correct: { class: "badge-info", text: "Correct" }
    };
    const config = varianceConfig[varianceType as keyof typeof varianceConfig] || varianceConfig.correct;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getAIScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-error";
  };

  const getVarianceColor = (variance: number) => {
    if (variance === 0) return "text-success";
    if (variance > 0) return "text-success";
    return "text-error";
  };

  const resolveItem = (id: string) => {
    setReconciliationItems(prev => 
      prev.map(item => 
        item.id === id 
          ? { ...item, status: 'resolved' as any }
          : item
      )
    );
  };

  const escalateItem = (id: string) => {
    setReconciliationItems(prev => 
      prev.map(item => 
        item.id === id 
          ? { ...item, status: 'escalated' as any }
          : item
      )
    );
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Financial Reconciliation</h1>
          <p className="text-secondary mt-2">Payment posting, variance analysis, and financial close</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowNewItem(true)} className="btn btn-primary">
            📝 New Reconciliation
          </button>
          <button className="btn btn-success">
            💰 Run Reconciliation
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary mb-2">
            {summary.totalClaims}
          </div>
          <div className="text-secondary">Total Claims</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-success mb-2">
            ${summary.totalExpected.toLocaleString()}
          </div>
          <div className="text-secondary">Expected Amount</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-info mb-2">
            ${summary.totalActual.toLocaleString()}
          </div>
          <div className="text-secondary">Actual Amount</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-warning mb-2">
            ${summary.totalVariance.toLocaleString()}
          </div>
          <div className="text-secondary">Total Variance</div>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-success mb-2">
            ${summary.overpayments.toLocaleString()}
          </div>
          <div className="text-secondary">Overpayments</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-error mb-2">
            ${summary.underpayments.toLocaleString()}
          </div>
          <div className="text-secondary">Underpayments</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary mb-2">
            {summary.accuracyRate.toFixed(1)}%
          </div>
          <div className="text-secondary">Payment Accuracy</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex gap-4 items-end flex-wrap">
          <div className="form-group flex-1 min-w-64">
            <label className="form-label">Search Claims/Patients</label>
            <input
              type="text"
              className="form-input"
              placeholder="Search by claim ID, patient name, or patient ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Status Filter</label>
            <select
              className="form-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
              <option value="escalated">Escalated</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Variance Filter</label>
            <select
              className="form-select"
              value={filterVariance}
              onChange={(e) => setFilterVariance(e.target.value)}
            >
              <option value="all">All Variances</option>
              <option value="overpayment">Overpayments</option>
              <option value="underpayment">Underpayments</option>
              <option value="correct">Correct</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Time Range</label>
            <select
              className="form-select"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <option value="30">Last 30 Days</option>
              <option value="60">Last 60 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="365">Last Year</option>
            </select>
          </div>
          <div className="form-group">
            <button 
              onClick={() => {
                setSearchQuery("");
                setFilterStatus("all");
                setFilterVariance("all");
                setTimeRange("30");
              }}
              className="btn btn-outline"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mb-4 p-4 bg-surface rounded-lg border">
        <strong>Results:</strong> {filteredItems.length} reconciliation item{filteredItems.length !== 1 ? 's' : ''} found
        {(searchQuery || filterStatus !== 'all' || filterVariance !== 'all') && (
          <span className="text-muted ml-2">
            (filtered by {[searchQuery && 'Search', filterStatus !== 'all' && 'Status', filterVariance !== 'all' && 'Variance'].filter(Boolean).join(', ')})
          </span>
        )}
      </div>

      {/* Reconciliation Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Claim</th>
              <th>Patient</th>
              <th>Payment Details</th>
              <th>Variance</th>
              <th>Status</th>
              <th>AI Score</th>
              <th>Payer</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map(item => (
              <tr key={item.id} className="hover:bg-surface-hover">
                <td>
                  <div>
                    <div className="font-semibold">{item.claimId}</div>
                    <div className="text-sm text-muted">{item.id}</div>
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{item.patientName}</div>
                    <div className="text-sm text-muted">{item.patientId}</div>
                    <div className="text-xs text-muted">{item.serviceDate}</div>
                  </div>
                </td>
                <td>
                  <div className="text-sm space-y-1">
                    <div><strong>Expected:</strong> ${item.expectedAmount.toLocaleString()}</div>
                    <div><strong>Actual:</strong> ${item.actualAmount.toLocaleString()}</div>
                    <div><strong>Date:</strong> {new Date(item.paymentDate).toLocaleDateString()}</div>
                  </div>
                </td>
                <td>
                  <div>
                    {getVarianceBadge(item.varianceType)}
                    <div className={`font-semibold ${getVarianceColor(item.variance)}`}>
                      ${item.variance.toLocaleString()}
                    </div>
                  </div>
                </td>
                <td>{getStatusBadge(item.status)}</td>
                <td>
                  <div className={`font-semibold ${getAIScoreColor(item.aiScore)}`}>
                    {item.aiScore}%
                  </div>
                  <div className="text-xs text-muted">Confidence</div>
                </td>
                <td>
                  <div className="text-sm text-muted">{item.payer}</div>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setSelectedItem(item)}
                      className="btn btn-sm btn-outline"
                    >
                      📋 Details
                    </button>
                    {item.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => resolveItem(item.id)}
                          className="btn btn-sm btn-success"
                        >
                          ✅ Resolve
                        </button>
                        <button 
                          onClick={() => escalateItem(item.id)}
                          className="btn btn-sm btn-warning"
                        >
                          ⚠️ Escalate
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-8 text-muted">
                  No reconciliation items found matching the current filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Reconciliation Details</h3>
              <button onClick={() => setSelectedItem(null)} className="btn btn-outline">
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-semibold mb-2">Claim Information</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>Claim ID:</strong> {selectedItem.claimId}</div>
                  <div><strong>Service Date:</strong> {selectedItem.serviceDate}</div>
                  <div><strong>Status:</strong> {getStatusBadge(selectedItem.status)}</div>
                  <div><strong>Variance Type:</strong> {getVarianceBadge(selectedItem.varianceType)}</div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Patient Information</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>Patient:</strong> {selectedItem.patientName}</div>
                  <div><strong>Patient ID:</strong> {selectedItem.patientId}</div>
                  <div><strong>Payer:</strong> {selectedItem.payer}</div>
                  <div><strong>Payment Date:</strong> {new Date(selectedItem.paymentDate).toLocaleDateString()}</div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">Financial Details</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="font-semibold text-blue-800">Expected</div>
                  <div className="text-xl font-bold text-blue-600">${selectedItem.expectedAmount.toLocaleString()}</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="font-semibold text-green-800">Actual</div>
                  <div className="text-xl font-bold text-green-600">${selectedItem.actualAmount.toLocaleString()}</div>
                </div>
                <div className={`text-center p-3 rounded-lg ${
                  selectedItem.variance === 0 ? 'bg-gray-50' : 
                  selectedItem.variance > 0 ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  <div className={`font-semibold ${
                    selectedItem.variance === 0 ? 'text-gray-800' : 
                    selectedItem.variance > 0 ? 'text-green-800' : 'text-red-800'
                  }`}>Variance</div>
                  <div className={`text-xl font-bold ${
                    selectedItem.variance === 0 ? 'text-gray-600' : 
                    selectedItem.variance > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>${selectedItem.variance.toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">Notes & Analysis</h4>
              <div className="space-y-2 text-sm">
                {selectedItem.notes.map((note, idx) => (
                  <div key={idx} className="p-2 bg-gray-50 rounded">• {note}</div>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">AI Analysis</h4>
              <div className="space-y-2 text-sm">
                <div><strong>Confidence Score:</strong> <span className={getAIScoreColor(selectedItem.aiScore)}>{selectedItem.aiScore}%</span></div>
                <div><strong>Recommendation:</strong> 
                  {selectedItem.variance === 0 ? ' No action required' :
                   selectedItem.variance > 0 ? ' Process refund' : ' Investigate underpayment'}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              {selectedItem.status === 'pending' && (
                <>
                  <button 
                    onClick={() => {
                      resolveItem(selectedItem.id);
                      setSelectedItem(null);
                    }}
                    className="btn btn-success flex-1"
                  >
                    ✅ Resolve
                  </button>
                  <button 
                    onClick={() => {
                      escalateItem(selectedItem.id);
                      setSelectedItem(null);
                    }}
                    className="btn btn-warning flex-1"
                  >
                    ⚠️ Escalate
                  </button>
                </>
              )}
              <button className="btn btn-outline flex-1">
                📊 Similar Cases
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">🤖 AI Reconciliation Insights</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3 text-success">✅ Optimization Opportunities</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Payment accuracy rate: {summary.accuracyRate.toFixed(1)}%</li>
              <li>• Overpayment recovery potential: ${summary.overpayments.toLocaleString()}</li>
              <li>• Underpayment investigation value: ${summary.underpayments.toLocaleString()}</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ Risk Alerts</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• {filteredItems.filter(i => i.status === 'escalated').length} items require escalation</li>
              <li>• {filteredItems.filter(i => i.status === 'pending').length} items pending review</li>
              <li>• Consider automated variance detection</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Reconciliation Analytics */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">📈 Reconciliation Analytics</h3>
        <div className="grid grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-success mb-2">
              {Math.round(summary.accuracyRate)}%
            </div>
            <div className="text-secondary">Payment Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-info mb-2">
              {reconciliationItems.filter(i => i.status === 'resolved').length}
            </div>
            <div className="text-secondary">Resolved Items</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-warning mb-2">
              {reconciliationItems.filter(i => i.status === 'pending').length}
            </div>
            <div className="text-secondary">Pending Review</div>
          </div>
        </div>
      </div>
    </div>
  );
}
