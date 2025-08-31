// app/denials/page.tsx
"use client";
import { useState, useEffect } from "react";

interface Denial {
  id: string;
  claimId: string;
  patientId: string;
  patientName: string;
  serviceDate: string;
  denialDate: string;
  denialCode: string;
  denialReason: string;
  denialCategory: 'coverage' | 'coding' | 'documentation' | 'administrative' | 'medical_necessity';
  amount: number;
  status: 'new' | 'under_appeal' | 'appealed' | 'resolved' | 'write_off';
  appealDeadline: string;
  aiScore: number;
  preventionAction: string;
  estimatedRecovery: number;
}

interface DenialPattern {
  code: string;
  reason: string;
  category: string;
  count: number;
  totalAmount: number;
  avgAmount: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  preventionActions: string[];
}

export default function DenialsPage() {
  const [denials, setDenials] = useState<Denial[]>([]);
  const [patterns, setPatterns] = useState<DenialPattern[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [timeRange, setTimeRange] = useState("30");
  const [selectedDenial, setSelectedDenial] = useState<Denial | null>(null);

  // Mock data for demonstration
  useEffect(() => {
    const mockDenials: Denial[] = [
      {
        id: "DN-001",
        claimId: "CLM-2025-001",
        patientId: "P-12345",
        patientName: "Ahmed Al-Rashid",
        serviceDate: "2025-08-15",
        denialDate: "2025-08-25",
        denialCode: "CO-4",
        denialReason: "Procedure not covered by plan",
        denialCategory: "coverage",
        amount: 850,
        status: "new",
        appealDeadline: "2025-09-24",
        aiScore: 75,
        preventionAction: "Verify coverage before service",
        estimatedRecovery: 425
      },
      {
        id: "DN-002",
        claimId: "CLM-2025-002",
        patientId: "P-12346",
        patientName: "Fatima Al-Zahra",
        serviceDate: "2025-08-10",
        denialDate: "2025-08-20",
        denialCode: "CO-97",
        denialReason: "Missing or invalid diagnosis code",
        denialCategory: "coding",
        amount: 1200,
        status: "under_appeal",
        appealDeadline: "2025-09-19",
        aiScore: 85,
        preventionAction: "Implement coding validation",
        estimatedRecovery: 960
      },
      {
        id: "DN-003",
        claimId: "CLM-2025-003",
        patientId: "P-12347",
        patientName: "Omar Al-Hassan",
        serviceDate: "2025-08-05",
        denialDate: "2025-08-18",
        denialCode: "CO-16",
        denialReason: "Claim lacks information",
        denialCategory: "documentation",
        amount: 650,
        status: "resolved",
        appealDeadline: "2025-09-17",
        aiScore: 90,
        preventionAction: "Documentation checklist",
        estimatedRecovery: 650
      },
      {
        id: "DN-004",
        claimId: "CLM-2025-004",
        patientId: "P-12348",
        patientName: "Aisha Al-Mansouri",
        serviceDate: "2025-08-12",
        denialDate: "2025-08-22",
        denialCode: "CO-29",
        denialReason: "Service not medically necessary",
        denialCategory: "medical_necessity",
        amount: 1800,
        status: "new",
        appealDeadline: "2025-09-21",
        aiScore: 60,
        preventionAction: "Prior authorization required",
        estimatedRecovery: 720
      }
    ];
    setDenials(mockDenials);

    // Mock patterns
    const mockPatterns: DenialPattern[] = [
      {
        code: "CO-4",
        reason: "Procedure not covered by plan",
        category: "coverage",
        count: 12,
        totalAmount: 10200,
        avgAmount: 850,
        trend: "increasing",
        preventionActions: ["Verify coverage before service", "Update benefit matrix", "Staff training"]
      },
      {
        code: "CO-97",
        reason: "Missing or invalid diagnosis code",
        category: "coding",
        count: 8,
        totalAmount: 9600,
        avgAmount: 1200,
        trend: "decreasing",
        preventionActions: ["Implement coding validation", "Coder training", "Documentation review"]
      },
      {
        code: "CO-16",
        reason: "Claim lacks information",
        category: "documentation",
        count: 15,
        totalAmount: 9750,
        avgAmount: 650,
        trend: "stable",
        preventionActions: ["Documentation checklist", "Staff training", "Process automation"]
      }
    ];
    setPatterns(mockPatterns);
  }, []);

  const filteredDenials = denials.filter(denial => {
    const matchesSearch = denial.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         denial.claimId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         denial.denialCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || denial.denialCategory === filterCategory;
    const matchesStatus = filterStatus === "all" || denial.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      new: { class: "badge-error", text: "New" },
      under_appeal: { class: "badge-warning", text: "Under Appeal" },
      appealed: { class: "badge-info", text: "Appealed" },
      resolved: { class: "badge-success", text: "Resolved" },
      write_off: { class: "badge-secondary", text: "Write-off" }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.new;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getCategoryBadge = (category: string) => {
    const categoryConfig = {
      coverage: { class: "badge-error", text: "Coverage" },
      coding: { class: "badge-warning", text: "Coding" },
      documentation: { class: "badge-info", text: "Documentation" },
      administrative: { class: "badge-secondary", text: "Administrative" },
      medical_necessity: { class: "badge-error", text: "Medical Necessity" }
    };
    const config = categoryConfig[category as keyof typeof categoryConfig] || categoryConfig.administrative;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getAIScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-error";
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'increasing') return '📈';
    if (trend === 'decreasing') return '📉';
    return '➡️';
  };

  const getTrendColor = (trend: string) => {
    if (trend === 'increasing') return 'text-error';
    if (trend === 'decreasing') return 'text-success';
    return 'text-muted';
  };

  const totalDenialAmount = denials.reduce((sum, d) => sum + d.amount, 0);
  const totalEstimatedRecovery = denials.reduce((sum, d) => sum + d.estimatedRecovery, 0);
  const recoveryRate = totalDenialAmount > 0 ? (totalEstimatedRecovery / totalDenialAmount) * 100 : 0;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Denial Management</h1>
          <p className="text-secondary mt-2">AI-powered denial analysis and prevention strategies</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-warning">
            📊 Generate Report
          </button>
          <button className="btn btn-primary">
            🚀 Prevention Actions
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary mb-2">
            {denials.length}
          </div>
          <div className="text-secondary">Total Denials</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-error mb-2">
            ${totalDenialAmount.toLocaleString()}
          </div>
          <div className="text-secondary">Total Denial Amount</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-success mb-2">
            ${totalEstimatedRecovery.toLocaleString()}
          </div>
          <div className="text-secondary">Estimated Recovery</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-info mb-2">
            {recoveryRate.toFixed(1)}%
        </div>
          <div className="text-secondary">Recovery Rate</div>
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
              placeholder="Search by claim ID, patient name, or denial code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Category Filter</label>
            <select
              className="form-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="coverage">Coverage</option>
              <option value="coding">Coding</option>
              <option value="documentation">Documentation</option>
              <option value="administrative">Administrative</option>
              <option value="medical_necessity">Medical Necessity</option>
            </select>
        </div>
          <div className="form-group">
            <label className="form-label">Status Filter</label>
            <select
              className="form-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="under_appeal">Under Appeal</option>
              <option value="appealed">Appealed</option>
              <option value="resolved">Resolved</option>
              <option value="write_off">Write-off</option>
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
                setFilterCategory("all");
                setFilterStatus("all");
                setTimeRange("30");
              }}
              className="btn btn-outline"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

        {/* Denial Patterns */}
      <div className="card mb-8">
        <h3 className="text-xl font-semibold mb-4">🔍 Top Denial Patterns</h3>
        <div className="table-container">
          <table className="table">
                <thead>
              <tr>
                <th>Denial Code</th>
                <th>Reason</th>
                <th>Category</th>
                <th>Count</th>
                <th>Total Amount</th>
                <th>Avg Amount</th>
                <th>Trend</th>
                <th>Prevention Actions</th>
                  </tr>
                </thead>
                <tbody>
              {patterns.map(pattern => (
                <tr key={pattern.code} className="hover:bg-surface-hover">
                  <td>
                    <div className="font-mono font-semibold">{pattern.code}</div>
                  </td>
                  <td>
                    <div className="font-semibold">{pattern.reason}</div>
                  </td>
                  <td>{getCategoryBadge(pattern.category)}</td>
                  <td>
                    <div className="font-semibold">{pattern.count}</div>
                  </td>
                  <td>
                    <div className="font-semibold">${pattern.totalAmount.toLocaleString()}</div>
                  </td>
                  <td>
                    <div className="font-semibold">${pattern.avgAmount.toLocaleString()}</div>
                  </td>
                  <td>
                    <div className={`flex items-center gap-2 ${getTrendColor(pattern.trend)}`}>
                      <span className="text-xl">{getTrendIcon(pattern.trend)}</span>
                      <span className="capitalize">{pattern.trend}</span>
                    </div>
                      </td>
                  <td>
                    <div className="text-sm space-y-1">
                      {pattern.preventionActions.map((action, idx) => (
                        <div key={idx} className="text-muted">• {action}</div>
                      ))}
                    </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        </div>

      {/* Results Summary */}
      <div className="mb-4 p-4 bg-surface rounded-lg border">
        <strong>Results:</strong> {filteredDenials.length} denial{filteredDenials.length !== 1 ? 's' : ''} found
        {(searchQuery || filterCategory !== 'all' || filterStatus !== 'all') && (
          <span className="text-muted ml-2">
            (filtered by {[searchQuery && 'Search', filterCategory !== 'all' && 'Category', filterStatus !== 'all' && 'Status'].filter(Boolean).join(', ')})
                    </span>
        )}
      </div>

      {/* Denials Table */}
      <div className="table-container">
        <table className="table">
              <thead>
            <tr>
              <th>Claim</th>
              <th>Patient</th>
              <th>Denial Details</th>
              <th>Amount</th>
              <th>Status</th>
              <th>AI Score</th>
              <th>Appeal Deadline</th>
              <th>Actions</th>
                </tr>
              </thead>
              <tbody>
            {filteredDenials.map(denial => (
              <tr key={denial.id} className="hover:bg-surface-hover cursor-pointer" onClick={() => setSelectedDenial(denial)}>
                <td>
                  <div>
                    <div className="font-semibold">{denial.claimId}</div>
                    <div className="text-sm text-muted">{denial.serviceDate}</div>
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{denial.patientName}</div>
                    <div className="text-sm text-muted">{denial.patientId}</div>
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{denial.denialCode}</div>
                    <div className="text-sm text-muted">{denial.denialReason}</div>
                    {getCategoryBadge(denial.denialCategory)}
                  </div>
                </td>
                <td>
                  <div className="text-sm">
                    <div className="font-semibold">${denial.amount.toLocaleString()}</div>
                    <div className="text-success">Est. Recovery: ${denial.estimatedRecovery.toLocaleString()}</div>
                  </div>
                </td>
                <td>{getStatusBadge(denial.status)}</td>
                <td>
                  <div className={`font-semibold ${getAIScoreColor(denial.aiScore)}`}>
                    {denial.aiScore}%
                  </div>
                  <div className="text-xs text-muted">Recovery Likelihood</div>
                    </td>
                <td>
                  <div className="text-sm text-muted">
                    {new Date(denial.appealDeadline).toLocaleDateString()}
                  </div>
                    </td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-sm btn-outline">
                      📋 Details
                    </button>
                    {denial.status === 'new' && (
                      <button className="btn btn-sm btn-warning">
                        📝 Appeal
                      </button>
                    )}
                    {denial.status === 'under_appeal' && (
                      <button className="btn btn-sm btn-info">
                        🔄 Update
                      </button>
                    )}
                      </div>
                    </td>
                  </tr>
                ))}
            {filteredDenials.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-8 text-muted">
                  No denials found matching the current filters
                </td>
              </tr>
            )}
              </tbody>
            </table>
          </div>

      {/* Denial Detail Modal */}
      {selectedDenial && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Denial Details</h3>
              <button onClick={() => setSelectedDenial(null)} className="btn btn-outline">
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-semibold mb-2">Claim Information</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>Claim ID:</strong> {selectedDenial.claimId}</div>
                  <div><strong>Service Date:</strong> {selectedDenial.serviceDate}</div>
                  <div><strong>Denial Date:</strong> {selectedDenial.denialDate}</div>
                  <div><strong>Amount:</strong> ${selectedDenial.amount.toLocaleString()}</div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Patient Information</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>Patient:</strong> {selectedDenial.patientName}</div>
                  <div><strong>Patient ID:</strong> {selectedDenial.patientId}</div>
                  <div><strong>Status:</strong> {getStatusBadge(selectedDenial.status)}</div>
                  <div><strong>Category:</strong> {getCategoryBadge(selectedDenial.denialCategory)}</div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">Denial Details</h4>
              <div className="space-y-2 text-sm">
                <div><strong>Code:</strong> {selectedDenial.denialCode}</div>
                <div><strong>Reason:</strong> {selectedDenial.denialReason}</div>
                <div><strong>Appeal Deadline:</strong> {new Date(selectedDenial.appealDeadline).toLocaleDateString()}</div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">AI Analysis</h4>
              <div className="space-y-2 text-sm">
                <div><strong>Recovery Score:</strong> <span className={getAIScoreColor(selectedDenial.aiScore)}>{selectedDenial.aiScore}%</span></div>
                <div><strong>Estimated Recovery:</strong> ${selectedDenial.estimatedRecovery.toLocaleString()}</div>
                <div><strong>Prevention Action:</strong> {selectedDenial.preventionAction}</div>
          </div>
      </div>

            <div className="flex gap-3">
              <button className="btn btn-primary flex-1">
                📝 Start Appeal
          </button>
              <button className="btn btn-warning flex-1">
                🔄 Update Status
          </button>
              <button className="btn btn-outline flex-1">
                📊 Similar Cases
          </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">🤖 AI Insights & Prevention Strategies</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3 text-success">✅ Prevention Opportunities</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Coverage verification could prevent 40% of denials</li>
              <li>• Coding validation would reduce errors by 60%</li>
              <li>• Documentation checklist prevents 75% of missing info denials</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ High-Risk Areas</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• MRI services require prior authorization</li>
              <li>• Complex procedures need detailed documentation</li>
              <li>• New diagnosis codes require validation</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recovery Analytics */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">📈 Recovery Analytics</h3>
        <div className="grid grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-success mb-2">
              {Math.round(recoveryRate)}%
            </div>
            <div className="text-secondary">Overall Recovery Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-info mb-2">
              {denials.filter(d => d.status === 'resolved').length}
            </div>
            <div className="text-secondary">Successfully Resolved</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-warning mb-2">
              {denials.filter(d => d.status === 'under_appeal').length}
            </div>
            <div className="text-secondary">Under Appeal</div>
          </div>
        </div>
      </div>
    </div>
  );
}

