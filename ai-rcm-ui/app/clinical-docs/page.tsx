// app/clinical-docs/page.tsx
"use client";
import { useState, useEffect } from "react";

interface ClinicalDocument {
  id: string;
  patientId: string;
  patientName: string;
  documentType: 'progress_note' | 'consultation' | 'discharge_summary' | 'operative_note' | 'lab_report' | 'imaging_report';
  serviceDate: string;
  providerId: string;
  providerName: string;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'completed';
  completionDate: string;
  qualityScore: number;
  aiScore: number;
  missingElements: string[];
  complianceIssues: string[];
  lastUpdated: string;
  urgency: 'routine' | 'urgent' | 'expedited';
}

interface DocumentQuality {
  totalDocuments: number;
  averageQualityScore: number;
  complianceRate: number;
  pendingReview: number;
  rejectedDocuments: number;
  aiIdentifiedIssues: number;
}

export default function ClinicalDocsPage() {
  const [documents, setDocuments] = useState<ClinicalDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterUrgency, setFilterUrgency] = useState("all");
  const [selectedDocument, setSelectedDocument] = useState<ClinicalDocument | null>(null);
  const [showNewDocument, setShowNewDocument] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    const mockData: ClinicalDocument[] = [
      {
        id: "DOC-001",
        patientId: "P-12345",
        patientName: "Ahmed Al-Rashid",
        documentType: "progress_note",
        serviceDate: "2025-08-25",
        providerId: "DR-001",
        providerName: "Dr. Sarah Al-Mansouri",
        status: "completed",
        completionDate: "2025-08-26",
        qualityScore: 95,
        aiScore: 92,
        missingElements: [],
        complianceIssues: [],
        lastUpdated: "2025-08-26",
        urgency: "routine"
      },
      {
        id: "DOC-002",
        patientId: "P-12346",
        patientName: "Fatima Al-Zahra",
        documentType: "consultation",
        serviceDate: "2025-08-24",
        providerId: "DR-002",
        providerName: "Dr. Omar Al-Hassan",
        status: "pending_review",
        completionDate: "",
        qualityScore: 78,
        aiScore: 75,
        missingElements: ["Vital signs", "Medication list"],
        complianceIssues: ["Missing allergy documentation"],
        lastUpdated: "2025-08-25",
        urgency: "urgent"
      },
      {
        id: "DOC-003",
        patientId: "P-12347",
        patientName: "Omar Al-Hassan",
        documentType: "discharge_summary",
        serviceDate: "2025-08-23",
        providerId: "DR-003",
        providerName: "Dr. Aisha Al-Mansouri",
        status: "draft",
        completionDate: "",
        qualityScore: 45,
        aiScore: 42,
        missingElements: ["Discharge medications", "Follow-up instructions", "Home care plan"],
        complianceIssues: ["Incomplete medication reconciliation", "Missing discharge criteria"],
        lastUpdated: "2025-08-24",
        urgency: "expedited"
      },
      {
        id: "DOC-004",
        patientId: "P-12348",
        patientName: "Aisha Al-Mansouri",
        documentType: "operative_note",
        serviceDate: "2025-08-22",
        providerId: "DR-004",
        providerName: "Dr. Khalid Al-Rashid",
        status: "approved",
        completionDate: "2025-08-23",
        qualityScore: 88,
        aiScore: 85,
        missingElements: ["Post-operative instructions"],
        complianceIssues: [],
        lastUpdated: "2025-08-23",
        urgency: "routine"
      }
    ];
    setDocuments(mockData);
  }, []);

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.providerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.patientId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || doc.status === filterStatus;
    const matchesType = filterType === "all" || doc.documentType === filterType;
    const matchesUrgency = filterUrgency === "all" || doc.urgency === filterUrgency;
    return matchesSearch && matchesStatus && matchesType && matchesUrgency;
  });

  const quality: DocumentQuality = {
    totalDocuments: documents.length,
    averageQualityScore: Math.round(documents.reduce((sum, doc) => sum + doc.qualityScore, 0) / documents.length),
    complianceRate: Math.round((documents.filter(doc => doc.complianceIssues.length === 0).length / documents.length) * 100),
    pendingReview: documents.filter(doc => doc.status === 'pending_review').length,
    rejectedDocuments: documents.filter(doc => doc.status === 'rejected').length,
    aiIdentifiedIssues: documents.reduce((sum, doc) => sum + doc.missingElements.length + doc.complianceIssues.length, 0)
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { class: "badge-warning", text: "Draft" },
      pending_review: { class: "badge-info", text: "Pending Review" },
      approved: { class: "badge-success", text: "Approved" },
      rejected: { class: "badge-error", text: "Rejected" },
      completed: { class: "badge-success", text: "Completed" }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getTypeBadge = (type: string) => {
    const typeConfig = {
      progress_note: { class: "badge-info", text: "Progress Note" },
      consultation: { class: "badge-primary", text: "Consultation" },
      discharge_summary: { class: "badge-success", text: "Discharge Summary" },
      operative_note: { class: "badge-warning", text: "Operative Note" },
      lab_report: { class: "badge-secondary", text: "Lab Report" },
      imaging_report: { class: "badge-secondary", text: "Imaging Report" }
    };
    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.progress_note;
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

  const getQualityColor = (score: number) => {
    if (score >= 90) return "text-success";
    if (score >= 70) return "text-warning";
    return "text-error";
  };

  const getAIScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-error";
  };

  const approveDocument = (id: string) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === id 
          ? { ...doc, status: 'approved' as any, completionDate: new Date().toISOString().split('T')[0] }
          : doc
      )
    );
  };

  const rejectDocument = (id: string) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === id 
          ? { ...doc, status: 'rejected' as any }
          : doc
      )
    );
  };

  const submitForReview = (id: string) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === id 
          ? { ...doc, status: 'pending_review' as any }
          : doc
      )
    );
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Clinical Documentation</h1>
          <p className="text-secondary mt-2">Medical record management, quality assurance, and compliance monitoring</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowNewDocument(true)} className="btn btn-primary">
            📝 New Document
          </button>
          <button className="btn btn-success">
            🔍 Quality Review
          </button>
        </div>
      </div>

      {/* Quality Summary Cards */}
      <div className="grid grid-cols-6 gap-4 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary mb-2">
            {quality.totalDocuments}
          </div>
          <div className="text-secondary">Total Documents</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-success mb-2">
            {quality.averageQualityScore}%
          </div>
          <div className="text-secondary">Avg Quality</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-info mb-2">
            {quality.complianceRate}%
          </div>
          <div className="text-secondary">Compliance</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-warning mb-2">
            {quality.pendingReview}
          </div>
          <div className="text-secondary">Pending Review</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-error mb-2">
            {quality.rejectedDocuments}
          </div>
          <div className="text-secondary">Rejected</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-warning mb-2">
            {quality.aiIdentifiedIssues}
          </div>
          <div className="text-secondary">AI Issues</div>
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
              <option value="draft">Draft</option>
              <option value="pending_review">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Document Type</label>
            <select
              className="form-select"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="progress_note">Progress Note</option>
              <option value="consultation">Consultation</option>
              <option value="discharge_summary">Discharge Summary</option>
              <option value="operative_note">Operative Note</option>
              <option value="lab_report">Lab Report</option>
              <option value="imaging_report">Imaging Report</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Urgency</label>
            <select
              className="form-select"
              value={filterUrgency}
              onChange={(e) => setFilterUrgency(e.target.value)}
            >
              <option value="all">All Urgency</option>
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
                setFilterType("all");
                setFilterUrgency("all");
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
        <strong>Results:</strong> {filteredDocuments.length} document{filteredDocuments.length !== 1 ? 's' : ''} found
        {(searchQuery || filterStatus !== 'all' || filterType !== 'all' || filterUrgency !== 'all') && (
          <span className="text-muted ml-2">
            (filtered by {[searchQuery && 'Search', filterStatus !== 'all' && 'Status', filterType !== 'all' && 'Type', filterUrgency !== 'all' && 'Urgency'].filter(Boolean).join(', ')})
          </span>
        )}
      </div>

      {/* Documents Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Document</th>
              <th>Patient</th>
              <th>Provider</th>
              <th>Quality Scores</th>
              <th>Status</th>
              <th>Urgency</th>
              <th>Service Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocuments.map(doc => (
              <tr key={doc.id} className="hover:bg-surface-hover">
                <td>
                  <div>
                    <div className="font-semibold">{doc.id}</div>
                    {getTypeBadge(doc.documentType)}
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{doc.patientName}</div>
                    <div className="text-sm text-muted">{doc.patientId}</div>
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{doc.providerName}</div>
                    <div className="text-sm text-muted">{doc.providerId}</div>
                  </div>
                </td>
                <td>
                  <div className="space-y-1">
                    <div className="text-sm">
                      <span className="text-muted">Quality:</span> 
                      <span className={`font-semibold ml-1 ${getQualityColor(doc.qualityScore)}`}>
                        {doc.qualityScore}%
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted">AI:</span> 
                      <span className={`font-semibold ml-1 ${getAIScoreColor(doc.aiScore)}`}>
                        {doc.aiScore}%
                      </span>
                    </div>
                  </div>
                </td>
                <td>{getStatusBadge(doc.status)}</td>
                <td>{getUrgencyBadge(doc.urgency)}</td>
                <td>
                  <div className="text-sm">
                    <div>{doc.serviceDate}</div>
                    {doc.completionDate && (
                      <div className="text-muted">Completed: {doc.completionDate}</div>
                    )}
                  </div>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setSelectedDocument(doc)}
                      className="btn btn-sm btn-outline"
                    >
                      📋 Details
                    </button>
                    {doc.status === 'draft' && (
                      <button 
                        onClick={() => submitForReview(doc.id)}
                        className="btn btn-sm btn-info"
                      >
                        📤 Submit
                      </button>
                    )}
                    {doc.status === 'pending_review' && (
                      <>
                        <button 
                          onClick={() => approveDocument(doc.id)}
                          className="btn btn-sm btn-success"
                        >
                          ✅ Approve
                        </button>
                        <button 
                          onClick={() => rejectDocument(doc.id)}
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
            {filteredDocuments.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-8 text-muted">
                  No documents found matching the current filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Document Detail Modal */}
      {selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Document Details</h3>
              <button onClick={() => setSelectedDocument(null)} className="btn btn-outline">
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-semibold mb-2">Document Information</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>Document ID:</strong> {selectedDocument.id}</div>
                  <div><strong>Type:</strong> {getTypeBadge(selectedDocument.documentType)}</div>
                  <div><strong>Status:</strong> {getStatusBadge(selectedDocument.status)}</div>
                  <div><strong>Urgency:</strong> {getUrgencyBadge(selectedDocument.urgency)}</div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Patient & Provider</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>Patient:</strong> {selectedDocument.patientName} ({selectedDocument.patientId})</div>
                  <div><strong>Provider:</strong> {selectedDocument.providerName} ({selectedDocument.providerId})</div>
                  <div><strong>Service Date:</strong> {selectedDocument.serviceDate}</div>
                  {selectedDocument.completionDate && (
                    <div><strong>Completion Date:</strong> {selectedDocument.completionDate}</div>
                  )}
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">Quality Assessment</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="font-semibold text-blue-800">Quality Score</div>
                  <div className={`text-2xl font-bold ${getQualityColor(selectedDocument.qualityScore)}`}>
                    {selectedDocument.qualityScore}%
                  </div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="font-semibold text-green-800">AI Confidence</div>
                  <div className={`text-2xl font-bold ${getAIScoreColor(selectedDocument.aiScore)}`}>
                    {selectedDocument.aiScore}%
                  </div>
                </div>
              </div>
            </div>

            {selectedDocument.missingElements.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold mb-2 text-warning">⚠️ Missing Elements</h4>
                <div className="space-y-2 text-sm">
                  {selectedDocument.missingElements.map((element, idx) => (
                    <div key={idx} className="p-2 bg-yellow-50 rounded border-l-4 border-yellow-400">
                      • {element}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedDocument.complianceIssues.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold mb-2 text-error">❌ Compliance Issues</h4>
                <div className="space-y-2 text-sm">
                  {selectedDocument.complianceIssues.map((issue, idx) => (
                    <div key={idx} className="p-2 bg-red-50 rounded border-l-4 border-red-400">
                      • {issue}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-6">
              <h4 className="font-semibold mb-2">AI Recommendations</h4>
              <div className="space-y-2 text-sm">
                {selectedDocument.qualityScore < 70 && (
                  <div className="p-2 bg-blue-50 rounded border-l-4 border-blue-400">
                    <strong>Quality Improvement:</strong> Consider adding missing elements and addressing compliance issues to improve score
                  </div>
                )}
                {selectedDocument.aiScore < 60 && (
                  <div className="p-2 bg-orange-50 rounded border-l-4 border-orange-400">
                    <strong>AI Confidence:</strong> Document may require manual review due to low AI confidence score
                  </div>
                )}
                {selectedDocument.urgency === 'expedited' && selectedDocument.status !== 'completed' && (
                  <div className="p-2 bg-red-50 rounded border-l-4 border-red-400">
                    <strong>Urgency Alert:</strong> Expedited document requires immediate attention
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              {selectedDocument.status === 'draft' && (
                <button 
                  onClick={() => {
                    submitForReview(selectedDocument.id);
                    setSelectedDocument(null);
                  }}
                  className="btn btn-info flex-1"
                >
                  📤 Submit for Review
                </button>
              )}
              {selectedDocument.status === 'pending_review' && (
                <>
                  <button 
                    onClick={() => {
                      approveDocument(selectedDocument.id);
                      setSelectedDocument(null);
                    }}
                    className="btn btn-success flex-1"
                  >
                    ✅ Approve
                  </button>
                  <button 
                    onClick={() => {
                      rejectDocument(selectedDocument.id);
                      setSelectedDocument(null);
                    }}
                    className="btn btn-error flex-1"
                  >
                    ❌ Reject
                  </button>
                </>
              )}
              <button className="btn btn-outline flex-1">
                📊 Similar Documents
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">🤖 AI Documentation Insights</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3 text-success">✅ Quality Trends</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• Average quality score: {quality.averageQualityScore}%</li>
              <li>• Compliance rate: {quality.complianceRate}%</li>
              <li>• {documents.filter(d => d.qualityScore >= 90).length} high-quality documents</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ Areas for Improvement</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• {quality.pendingReview} documents pending review</li>
              <li>• {quality.aiIdentifiedIssues} AI-identified issues</li>
              <li>• Focus on discharge summaries and operative notes</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Documentation Analytics */}
      <div className="card mt-8">
        <h3 className="text-xl font-semibold mb-4">📈 Documentation Analytics</h3>
        <div className="grid grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-success mb-2">
              {Math.round(quality.averageQualityScore)}%
            </div>
            <div className="text-secondary">Avg Quality</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-info mb-2">
              {quality.complianceRate}%
            </div>
            <div className="text-secondary">Compliance Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-warning mb-2">
              {quality.pendingReview}
            </div>
            <div className="text-secondary">Pending Review</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-2">
              {documents.filter(d => d.status === 'completed').length}
            </div>
            <div className="text-secondary">Completed</div>
          </div>
        </div>
      </div>
    </div>
  );
}
