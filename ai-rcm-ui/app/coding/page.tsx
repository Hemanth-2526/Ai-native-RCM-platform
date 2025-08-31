// app/coding/page.tsx
"use client";
import { useState, useEffect } from "react";

interface CodingCase {
  id: string;
  patientId: string;
  patientName: string;
  serviceDate: string;
  providerId: string;
  providerName: string;
  status: 'pending' | 'in_progress' | 'reviewed' | 'approved' | 'rejected';
  priority: 'routine' | 'urgent' | 'expedited';
  diagnosisCodes: string[];
  procedureCodes: string[];
  aiCodingScore: number;
  manualReviewRequired: boolean;
  codingIssues: string[];
  estimatedReimbursement: number;
  lastUpdated: string;
  assignedCoder?: string;
}

interface CodingMetrics {
  totalCases: number;
  averageCodingScore: number;
  casesPendingCoding: number;
  casesUnderReview: number;
  averageReimbursement: number;
  aiAccuracyRate: number;
}

export default function CodingPage() {
  const [codingCases, setCodingCases] = useState<CodingCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [selectedCase, setSelectedCase] = useState<CodingCase | null>(null);
  const [showNewCase, setShowNewCase] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    const mockData: CodingCase[] = [
      {
        id: "COD-001",
        patientId: "P-12345",
        patientName: "Ahmed Al-Rashid",
        serviceDate: "2025-08-25",
        providerId: "DR-001",
        providerName: "Dr. Sarah Al-Mansouri",
        status: "approved",
        priority: "routine",
        diagnosisCodes: ["I10", "E11.9", "Z51.11"],
        procedureCodes: ["99213", "G0008"],
        aiCodingScore: 94,
        manualReviewRequired: false,
        codingIssues: [],
        estimatedReimbursement: 125.00,
        lastUpdated: "2025-08-26",
        assignedCoder: "Coder-001"
      },
      {
        id: "COD-002",
        patientId: "P-12346",
        patientName: "Fatima Al-Zahra",
        serviceDate: "2025-08-24",
        providerId: "DR-002",
        providerName: "Dr. Omar Al-Hassan",
        status: "in_progress",
        priority: "urgent",
        diagnosisCodes: ["M79.3", "M79.4"],
        procedureCodes: ["99214", "20610"],
        aiCodingScore: 78,
        manualReviewRequired: true,
        codingIssues: ["Procedure code specificity needed", "Diagnosis code validation required"],
        estimatedReimbursement: 245.00,
        lastUpdated: "2025-08-25",
        assignedCoder: "Coder-002"
      },
      {
        id: "COD-003",
        patientId: "P-12347",
        patientName: "Omar Al-Hassan",
        serviceDate: "2025-08-23",
        providerId: "DR-003",
        providerName: "Dr. Aisha Al-Mansouri",
        status: "pending",
        priority: "expedited",
        diagnosisCodes: ["S72.001A", "S72.002A"],
        procedureCodes: ["27236", "27245"],
        aiCodingScore: 65,
        manualReviewRequired: true,
        codingIssues: ["Complex fracture coding", "Multiple procedure codes", "Trauma coding review"],
        estimatedReimbursement: 1850.00,
        lastUpdated: "2025-08-24"
      },
      {
        id: "COD-004",
        patientId: "P-12348",
        patientName: "Aisha Al-Mansouri",
        serviceDate: "2025-08-22",
        providerId: "DR-004",
        providerName: "Dr. Khalid Al-Rashid",
        status: "reviewed",
        priority: "routine",
        diagnosisCodes: ["N18.1", "I12.9"],
        procedureCodes: ["90935", "90937"],
        aiCodingScore: 89,
        manualReviewRequired: false,
        codingIssues: [],
        estimatedReimbursement: 320.00,
        lastUpdated: "2025-08-23",
        assignedCoder: "Coder-003"
      }
    ];
    setCodingCases(mockData);
  }, []);

  const filteredCases = codingCases.filter(case_ => {
    const matchesSearch = case_.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         case_.providerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         case_.patientId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || case_.status === filterStatus;
    const matchesPriority = filterPriority === "all" || case_.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const metrics: CodingMetrics = {
    totalCases: codingCases.length,
    averageCodingScore: Math.round(codingCases.reduce((sum, case_) => sum + case_.aiCodingScore, 0) / codingCases.length),
    casesPendingCoding: codingCases.filter(case_ => case_.status === 'pending').length,
    casesUnderReview: codingCases.filter(case_ => case_.status === 'in_progress' || case_.status === 'reviewed').length,
    averageReimbursement: Math.round(codingCases.reduce((sum, case_) => sum + case_.estimatedReimbursement, 0) / codingCases.length),
    aiAccuracyRate: Math.round((codingCases.filter(case_ => !case_.manualReviewRequired).length / codingCases.length) * 100)
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { class: "badge-warning", text: "Pending" },
      in_progress: { class: "badge-info", text: "In Progress" },
      reviewed: { class: "badge-primary", text: "Reviewed" },
      approved: { class: "badge-success", text: "Approved" },
      rejected: { class: "badge-error", text: "Rejected" }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      routine: { class: "badge-info", text: "Routine" },
      urgent: { class: "badge-warning", text: "Urgent" },
      expedited: { class: "badge-error", text: "Expedited" }
    };
    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.routine;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getCodingScoreColor = (score: number) => {
    if (score >= 90) return "text-success";
    if (score >= 70) return "text-warning";
    return "text-error";
  };

  const assignCoder = (id: string, coderId: string) => {
    setCodingCases(prev => 
      prev.map(case_ => 
        case_.id === id 
          ? { ...case_, assignedCoder: coderId, status: 'in_progress' as any }
          : case_
      )
    );
  };

  const approveCoding = (id: string) => {
    setCodingCases(prev => 
      prev.map(case_ => 
        case_.id === id 
          ? { ...case_, status: 'approved' as any }
          : case_
      )
    );
  };

  const rejectCoding = (id: string) => {
    setCodingCases(prev => 
      prev.map(case_ => 
        case_.id === id 
          ? { ...case_, status: 'rejected' as any }
          : case_
      )
    );
  };

  const startCoding = (id: string) => {
    setCodingCases(prev => 
      prev.map(case_ => 
        case_.id === id 
          ? { ...case_, status: 'in_progress' as any }
          : case_
      )
    );
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Medical Coding</h1>
          <p className="text-secondary mt-2">ICD-10 & CPT coding management with AI assistance</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowNewCase(true)} className="btn btn-primary">
            📝 New Coding Case
          </button>
          <button className="btn btn-success">
            🤖 AI Coding Review
          </button>
        </div>
      </div>

      {/* Metrics Summary Cards */}
      <div className="grid grid-cols-6 gap-4 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary mb-2">
            {metrics.totalCases}
          </div>
          <div className="text-secondary">Total Cases</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-success mb-2">
            {metrics.averageCodingScore}%
          </div>
          <div className="text-secondary">Avg AI Score</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-warning mb-2">
            {metrics.casesPendingCoding}
          </div>
          <div className="text-secondary">Pending</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-info mb-2">
            {metrics.casesUnderReview}
          </div>
          <div className="text-secondary">Under Review</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-success mb-2">
            ${metrics.averageReimbursement}
          </div>
          <div className="text-secondary">Avg Reimbursement</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary mb-2">
            {metrics.aiAccuracyRate}%
          </div>
          <div className="text-secondary">AI Accuracy</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex gap-4 items-end flex-wrap">
          <div className="form-group flex-1 min-w-64">
            <label className="form-label">Search Patients/Providers</label>
            <input
              type="text"
              className="form-input"
              placeholder="Search by patient name, provider name, or patient ID..."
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
              <option value="in_progress">In Progress</option>
              <option value="reviewed">Reviewed</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="form-select"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <option value="all">All Priorities</option>
              <option value="routine">Routine</option>
              <option value="urgent">Urgent</option>
              <option value="expedited">Expedited</option>
            </select>
          </div>
          <div className="form-group">
            <button 
              onClick={() => {
                setSearchQuery("");
                setFilterStatus("all");
                setFilterPriority("all");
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
        <strong>Results:</strong> {filteredCases.length} coding case{filteredCases.length !== 1 ? 's' : ''} found
        {(searchQuery || filterStatus !== 'all' || filterPriority !== 'all') && (
          <span className="text-muted ml-2">
            (filtered by {[searchQuery && 'Search', filterStatus !== 'all' && 'Status', filterPriority !== 'all' && 'Priority'].filter(Boolean).join(', ')})
          </span>
        )}
      </div>

      {/* Coding Cases Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Case</th>
              <th>Patient</th>
              <th>Provider</th>
              <th>Codes</th>
              <th>AI Score</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Reimbursement</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCases.map(case_ => (
              <tr key={case_.id} className="hover:bg-surface-hover">
                <td>
                  <div>
                    <div className="font-semibold">{case_.id}</div>
                    <div className="text-sm text-muted">{case_.serviceDate}</div>
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{case_.patientName}</div>
                    <div className="text-sm text-muted">{case_.patientId}</div>
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{case_.providerName}</div>
                    <div className="text-sm text-muted">{case_.providerId}</div>
                  </div>
                </td>
                <td>
                  <div className="text-sm space-y-1">
                    <div><strong>DX:</strong> {case_.diagnosisCodes.join(", ")}</div>
                    <div><strong>CPT:</strong> {case_.procedureCodes.join(", ")}</div>
                  </div>
                </td>
                <td>
                  <div className={`font-semibold ${getCodingScoreColor(case_.aiCodingScore)}`}>
                    {case_.aiCodingScore}%
                  </div>
                  {case_.manualReviewRequired && (
                    <div className="text-xs text-warning">Manual Review</div>
                  )}
                </td>
                <td>{getStatusBadge(case_.status)}</td>
                <td>{getPriorityBadge(case_.priority)}</td>
                <td>
                  <div className="font-semibold text-success">
                    ${case_.estimatedReimbursement.toLocaleString()}
                  </div>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setSelectedCase(case_)}
                      className="btn btn-sm btn-outline"
                    >
                      📋 Details
                    </button>
                    {case_.status === 'pending' && (
                      <button 
                        onClick={() => assignCoder(case_.id, 'Coder-001')}
                        className="btn btn-sm btn-info"
                      >
                        👤 Assign
                      </button>
                    )}
                    {case_.status === 'pending' && (
                      <button 
                        onClick={() => startCoding(case_.id)}
                        className="btn btn-sm btn-primary"
                      >
                        🚀 Start
                      </button>
                    )}
                    {case_.status === 'reviewed' && (
                      <>
                        <button 
                          onClick={() => approveCoding(case_.id)}
                          className="btn btn-sm btn-success"
                        >
                          ✅ Approve
                        </button>
                        <button 
                          onClick={() => rejectCoding(case_.id)}
                          className="btn btn-sm btn-error"
                        >
                          ❌ Reject
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredCases.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center py-8 text-muted">
                  No coding cases found matching the current filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Case Detail Modal */}
      {selectedCase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Coding Case Details</h3>
              <button onClick={() => setSelectedCase(null)} className="btn btn-outline">
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-semibold mb-2">Case Information</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>Case ID:</strong> {selectedCase.id}</div>
                  <div><strong>Status:</strong> {getStatusBadge(selectedCase.status)}</div>
                  <div><strong>Priority:</strong> {getPriorityBadge(selectedCase.priority)}</div>
                  <div><strong>Service Date:</strong> {selectedCase.serviceDate}</div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Patient & Provider</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>Patient:</strong> {selectedCase.patientName} ({selectedCase.patientId})</div>
                  <div><strong>Provider:</strong> {selectedCase.providerName} ({selectedCase.providerId})</div>
                  {selectedCase.assignedCoder && (
                    <div><strong>Assigned Coder:</strong> {selectedCase.assignedCoder}</div>
                  )}
                  <div><strong>Last Updated:</strong> {selectedCase.lastUpdated}</div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">Coding Details</h4>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h5 className="font-semibold mb-2 text-primary">Diagnosis Codes (ICD-10)</h5>
                  <div className="space-y-1">
                    {selectedCase.diagnosisCodes.map((code, idx) => (
                      <div key={idx} className="p-2 bg-blue-50 rounded text-sm">
                        {code}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h5 className="font-semibold mb-2 text-success">Procedure Codes (CPT)</h5>
                  <div className="space-y-1">
                    {selectedCase.procedureCodes.map((code, idx) => (
                      <div key={idx} className="p-2 bg-green-50 rounded text-sm">
                        {code}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">Quality Assessment</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="font-semibold text-blue-800">AI Coding Score</div>
                  <div className={`text-2xl font-bold ${getCodingScoreColor(selectedCase.aiCodingScore)}`}>
                    {selectedCase.aiCodingScore}%
                  </div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="font-semibold text-green-800">Estimated Reimbursement</div>
                  <div className="text-2xl font-bold text-green-600">
                    ${selectedCase.estimatedReimbursement.toLocaleString()}
                  </div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="font-semibold text-orange-800">Manual Review</div>
                  <div className="text-2xl font-bold text-orange-600">
                    {selectedCase.manualReviewRequired ? "Required" : "Not Required"}
                  </div>
                </div>
              </div>
            </div>

            {selectedCase.codingIssues.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold mb-2 text-warning">⚠️ Coding Issues</h4>
                <div className="space-y-2 text-sm">
                  {selectedCase.codingIssues.map((issue, idx) => (
                    <div key={idx} className="p-2 bg-yellow-50 rounded border-l-4 border-yellow-400">
                      • {issue}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-6">
              <h4 className="font-semibold mb-2">AI Recommendations</h4>
              <div className="space-y-2 text-sm">
                {selectedCase.aiCodingScore >= 90 && (
                  <div className="p-2 bg-green-50 rounded border-l-4 border-green-400">
                    <strong>High Confidence:</strong> AI coding appears accurate and complete
                  </div>
                )}
                {selectedCase.aiCodingScore < 70 && (
                  <div className="p-2 bg-red-50 rounded border-l-4 border-red-400">
                    <strong>Low Confidence:</strong> Manual review strongly recommended
                  </div>
                )}
                {selectedCase.priority === 'expedited' && selectedCase.status !== 'approved' && (
                  <div className="p-2 bg-red-50 rounded border-l-4 border-red-400">
                    <strong>Expedited Case:</strong> Requires immediate attention and priority coding
                  </div>
                )}
                {selectedCase.estimatedReimbursement > 1000 && (
                  <div className="p-2 bg-blue-50 rounded border-l-4 border-blue-400">
                    <strong>High-Value Case:</strong> Consider additional review for accuracy
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              {selectedCase.status === 'pending' && (
                <>
                  <button 
                    onClick={() => {
                      assignCoder(selectedCase.id, 'Coder-001');
                      setSelectedCase(null);
                    }}
                    className="btn btn-info flex-1"
                  >
                    👤 Assign Coder
                  </button>
                  <button 
                    onClick={() => {
                      startCoding(selectedCase.id);
                      setSelectedCase(null);
                    }}
                    className="btn btn-primary flex-1"
                  >
                    🚀 Start Coding
                  </button>
                </>
              )}
              {selectedCase.status === 'reviewed' && (
                <>
                  <button 
                    onClick={() => {
                      approveCoding(selectedCase.id);
                      setSelectedCase(null);
                    }}
                    className="btn btn-success flex-1"
                  >
                    ✅ Approve Coding
                  </button>
                  <button 
                    onClick={() => {
                      rejectCoding(selectedCase.id);
                      setSelectedCase(null);
                    }}
                    className="btn btn-error flex-1"
                  >
                    ❌ Reject Coding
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
        <h3 className="text-xl font-semibold mb-4">🤖 AI Coding Insights</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3 text-success">✅ Coding Trends</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Average AI coding score: {metrics.averageCodingScore}%</li>
              <li>• AI accuracy rate: {metrics.aiAccuracyRate}%</li>
              <li>• {codingCases.filter(c => c.aiCodingScore >= 90).length} high-confidence cases</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ Areas for Improvement</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• {metrics.casesPendingCoding} cases pending coding</li>
              <li>• {codingCases.filter(c => c.manualReviewRequired).length} cases require manual review</li>
              <li>• Focus on complex procedures and trauma cases</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Coding Analytics */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">📈 Coding Analytics</h3>
        <div className="grid grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-success mb-2">
              {Math.round(metrics.averageCodingScore)}%
            </div>
            <div className="text-secondary">Avg AI Score</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-info mb-2">
              {metrics.aiAccuracyRate}%
            </div>
            <div className="text-secondary">AI Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-warning mb-2">
              {metrics.casesPendingCoding}
            </div>
            <div className="text-secondary">Pending Cases</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-2">
              ${metrics.averageReimbursement}
            </div>
            <div className="text-secondary">Avg Reimbursement</div>
          </div>
        </div>
      </div>
    </div>
  );
}
