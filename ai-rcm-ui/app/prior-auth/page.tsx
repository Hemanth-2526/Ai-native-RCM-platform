// app/prior-auth/page.tsx
"use client";
import { useState, useEffect } from "react";

interface PriorAuth {
  id: string;
  patientId: string;
  patientName: string;
  serviceType: string;
  procedureCode: string;
  diagnosisCode: string;
  requestedDate: string;
  dueDate: string;
  status: 'pending' | 'approved' | 'denied' | 'under_review' | 'expired';
  urgency: 'routine' | 'urgent' | 'expedited';
  insuranceName: string;
  authNumber?: string;
  denialReason?: string;
  aiScore: number;
  estimatedCost: number;
  approvedAmount?: number;
}

export default function PriorAuthPage() {
  const [priorAuths, setPriorAuths] = useState<PriorAuth[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterUrgency, setFilterUrgency] = useState("all");
  const [showNewAuth, setShowNewAuth] = useState(false);
  const [newAuth, setNewAuth] = useState({
    patientId: "",
    serviceType: "",
    procedureCode: "",
    diagnosisCode: "",
    urgency: "routine"
  });

  // Mock data for demonstration
  useEffect(() => {
    const mockData: PriorAuth[] = [
      {
        id: "PA-001",
        patientId: "P-12345",
        patientName: "Ahmed Al-Rashid",
        serviceType: "MRI Scan",
        procedureCode: "CPT-70553",
        diagnosisCode: "ICD10-M54.2",
        requestedDate: "2025-08-28T09:00:00Z",
        dueDate: "2025-09-04T17:00:00Z",
        status: "pending",
        urgency: "routine",
        insuranceName: "Oman Insurance Company",
        aiScore: 87,
        estimatedCost: 850
      },
      {
        id: "PA-002",
        patientId: "P-12346",
        patientName: "Fatima Al-Zahra",
        serviceType: "Cardiac Catheterization",
        procedureCode: "CPT-93458",
        diagnosisCode: "ICD10-I25.10",
        requestedDate: "2025-08-29T14:30:00Z",
        dueDate: "2025-08-31T17:00:00Z",
        status: "under_review",
        urgency: "urgent",
        insuranceName: "Takaful Insurance",
        aiScore: 92,
        estimatedCost: 2500
      },
      {
        id: "PA-003",
        patientId: "P-12347",
        patientName: "Omar Al-Hassan",
        serviceType: "Physical Therapy",
        procedureCode: "CPT-97110",
        diagnosisCode: "ICD10-S83.401A",
        requestedDate: "2025-08-25T11:15:00Z",
        dueDate: "2025-08-30T17:00:00Z",
        status: "approved",
        urgency: "routine",
        insuranceName: "Gulf Insurance Group",
        authNumber: "AUTH-2025-003",
        aiScore: 95,
        estimatedCost: 120,
        approvedAmount: 120
      },
      {
        id: "PA-004",
        patientId: "P-12348",
        patientName: "Aisha Al-Mansouri",
        serviceType: "Colonoscopy",
        procedureCode: "CPT-45378",
        diagnosisCode: "ICD10-Z12.11",
        requestedDate: "2025-08-20T08:45:00Z",
        dueDate: "2025-08-27T17:00:00Z",
        status: "denied",
        urgency: "routine",
        insuranceName: "Oman Insurance Company",
        denialReason: "Medical necessity not established",
        aiScore: 45,
        estimatedCost: 1800
      }
    ];
    setPriorAuths(mockData);
  }, []);

  const filteredAuths = priorAuths.filter(auth => {
    const matchesSearch = auth.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         auth.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         auth.serviceType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || auth.status === filterStatus;
    const matchesUrgency = filterUrgency === "all" || auth.urgency === filterUrgency;
    return matchesSearch && matchesStatus && matchesUrgency;
  });

  const handleNewAuth = () => {
    setShowNewAuth(true);
  };

  const submitNewAuth = () => {
    const newPriorAuth: PriorAuth = {
      id: `PA-${Date.now()}`,
      patientId: newAuth.patientId,
      patientName: `Patient ${newAuth.patientId}`,
      serviceType: newAuth.serviceType,
      procedureCode: newAuth.procedureCode,
      diagnosisCode: newAuth.diagnosisCode,
      requestedDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: "pending",
      urgency: newAuth.urgency as any,
      insuranceName: "Insurance Company",
      aiScore: Math.floor(Math.random() * 40) + 60,
      estimatedCost: Math.floor(Math.random() * 1000) + 200
    };
    
    setPriorAuths([newPriorAuth, ...priorAuths]);
    setNewAuth({ patientId: "", serviceType: "", procedureCode: "", diagnosisCode: "", urgency: "routine" });
    setShowNewAuth(false);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { class: "badge-warning", text: "Pending" },
      approved: { class: "badge-success", text: "Approved" },
      denied: { class: "badge-error", text: "Denied" },
      under_review: { class: "badge-info", text: "Under Review" },
      expired: { class: "badge-error", text: "Expired" }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getUrgencyBadge = (urgency: string) => {
    const urgencyConfig = {
      routine: { class: "badge-info", text: "Routine" },
      urgent: { class: "badge-warning", text: "Urgent" },
      expedited: { class: "badge-error", text: "Expedited" }
    };
    const config = urgencyConfig[urgency as keyof typeof urgencyConfig] || urgencyConfig.routine;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getAIScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-error";
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDueDateColor = (dueDate: string) => {
    const daysUntilDue = getDaysUntilDue(dueDate);
    if (daysUntilDue < 0) return "text-error";
    if (daysUntilDue <= 2) return "text-warning";
    return "text-success";
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Prior Authorization Management</h1>
          <p className="text-secondary mt-2">Automated prior auth workflows and tracking</p>
        </div>
        <button onClick={handleNewAuth} className="btn btn-primary">
          📝 New Prior Auth Request
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary mb-2">
            {priorAuths.length}
          </div>
          <div className="text-secondary">Total Requests</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-warning mb-2">
            {priorAuths.filter(a => a.status === 'pending').length}
          </div>
          <div className="text-secondary">Pending Review</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-success mb-2">
            {priorAuths.filter(a => a.status === 'approved').length}
          </div>
          <div className="text-secondary">Approved</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-error mb-2">
            {priorAuths.filter(a => a.status === 'denied').length}
          </div>
          <div className="text-secondary">Denied</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex gap-4 items-end flex-wrap">
          <div className="form-group flex-1 min-w-64">
            <label className="form-label">Search Patients/Services</label>
            <input
              type="text"
              className="form-input"
              placeholder="Search by patient name, ID, or service type..."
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
              <option value="under_review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="denied">Denied</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Urgency Filter</label>
            <select
              className="form-select"
              value={filterUrgency}
              onChange={(e) => setFilterUrgency(e.target.value)}
            >
              <option value="all">All Urgencies</option>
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
                setFilterUrgency("all");
              }}
              className="btn btn-outline"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* New Prior Auth Modal */}
      {showNewAuth && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">New Prior Authorization Request</h3>
            <div className="form-group">
              <label className="form-label">Patient ID</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter patient ID"
                value={newAuth.patientId}
                onChange={(e) => setNewAuth({...newAuth, patientId: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Service Type</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., MRI Scan, Surgery"
                value={newAuth.serviceType}
                onChange={(e) => setNewAuth({...newAuth, serviceType: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Procedure Code (CPT)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., CPT-70553"
                value={newAuth.procedureCode}
                onChange={(e) => setNewAuth({...newAuth, procedureCode: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Diagnosis Code (ICD-10)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., ICD10-M54.2"
                value={newAuth.diagnosisCode}
                onChange={(e) => setNewAuth({...newAuth, diagnosisCode: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Urgency</label>
              <select
                className="form-select"
                value={newAuth.urgency}
                onChange={(e) => setNewAuth({...newAuth, urgency: e.target.value})}
              >
                <option value="routine">Routine</option>
                <option value="urgent">Urgent</option>
                <option value="expedited">Expedited</option>
              </select>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submitNewAuth} className="btn btn-primary flex-1">
                Submit Request
              </button>
              <button onClick={() => setShowNewAuth(false)} className="btn btn-outline flex-1">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results Summary */}
      <div className="mb-4 p-4 bg-surface rounded-lg border">
        <strong>Results:</strong> {filteredAuths.length} prior authorization request{filteredAuths.length !== 1 ? 's' : ''} found
        {(searchQuery || filterStatus !== 'all' || filterUrgency !== 'all') && (
          <span className="text-muted ml-2">
            (filtered by {[searchQuery && 'Search', filterStatus !== 'all' && 'Status', filterUrgency !== 'all' && 'Urgency'].filter(Boolean).join(', ')})
          </span>
        )}
      </div>

      {/* Prior Auth Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Service</th>
              <th>Status</th>
              <th>Urgency</th>
              <th>Due Date</th>
              <th>Insurance</th>
              <th>AI Score</th>
              <th>Cost</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAuths.map(auth => (
              <tr key={auth.id} className="hover:bg-surface-hover">
                <td>
                  <div>
                    <div className="font-semibold">{auth.patientName}</div>
                    <div className="text-sm text-muted">{auth.patientId}</div>
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{auth.serviceType}</div>
                    <div className="text-sm text-muted">{auth.procedureCode}</div>
                    <div className="text-xs text-muted">{auth.diagnosisCode}</div>
                  </div>
                </td>
                <td>{getStatusBadge(auth.status)}</td>
                <td>{getUrgencyBadge(auth.urgency)}</td>
                <td>
                  <div className={`font-semibold ${getDueDateColor(auth.dueDate)}`}>
                    {new Date(auth.dueDate).toLocaleDateString()}
                  </div>
                  <div className="text-sm text-muted">
                    {getDaysUntilDue(auth.dueDate) >= 0 
                      ? `${getDaysUntilDue(auth.dueDate)} days left`
                      : `${Math.abs(getDaysUntilDue(auth.dueDate))} days overdue`
                    }
                  </div>
                </td>
                <td>
                  <div className="text-sm text-muted">{auth.insuranceName}</div>
                  {auth.authNumber && (
                    <div className="text-xs text-success font-mono">{auth.authNumber}</div>
                  )}
                </td>
                <td>
                  <div className={`font-semibold ${getAIScoreColor(auth.aiScore)}`}>
                    {auth.aiScore}%
                  </div>
                  <div className="text-xs text-muted">Approval Likelihood</div>
                </td>
                <td>
                  <div className="text-sm">
                    <div>Est: ${auth.estimatedCost.toLocaleString()}</div>
                    {auth.approvedAmount && (
                      <div className="text-success">Approved: ${auth.approvedAmount.toLocaleString()}</div>
                    )}
                  </div>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-sm btn-outline">
                      📋 Details
                    </button>
                    {auth.status === 'pending' && (
                      <button className="btn btn-sm btn-warning">
                        ⚡ Expedite
                      </button>
                    )}
                    {auth.status === 'denied' && (
                      <button className="btn btn-sm btn-error">
                        📝 Appeal
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredAuths.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center py-8 text-muted">
                  No prior authorization requests found matching the current filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* AI Insights */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">🤖 AI Insights & Recommendations</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3 text-success">✅ Approval Optimization</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• High approval likelihood for routine procedures (95%+ AI score)</li>
              <li>• Consider expediting urgent cardiac procedures</li>
              <li>• Document quality significantly impacts approval rates</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ Risk Alerts</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• 2 requests approaching due dates - prioritize review</li>
              <li>• Low AI scores may indicate missing documentation</li>
              <li>• Denied requests show pattern in medical necessity criteria</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Workflow Analytics */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">📊 Workflow Analytics</h3>
        <div className="grid grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-2">
              {Math.round(priorAuths.filter(a => a.status === 'approved').length / priorAuths.length * 100)}%
            </div>
            <div className="text-secondary">Approval Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-info mb-2">
              {Math.round(priorAuths.reduce((acc, a) => acc + a.aiScore, 0) / priorAuths.length)}%
            </div>
            <div className="text-secondary">Average AI Score</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-warning mb-2">
              {priorAuths.filter(a => getDaysUntilDue(a.dueDate) <= 2 && a.status === 'pending').length}
            </div>
            <div className="text-secondary">Urgent Pending</div>
          </div>
        </div>
      </div>
    </div>
  );
}
