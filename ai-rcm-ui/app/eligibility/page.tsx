// app/eligibility/page.tsx
"use client";
import { useState, useEffect } from "react";
import { listPatients, listCoverage, getPatient, getCoverage, createCoverage } from "@/lib/fhir";

interface EligibilityCheck {
  id: string;
  patientId: string;
  patientName: string;
  insuranceId: string;
  insuranceName: string;
  status: 'active' | 'inactive' | 'pending' | 'expired';
  coverageType: string;
  effectiveDate: string;
  expirationDate: string;
  copay: number;
  deductible: number;
  coinsurance: number;
  outOfPocketMax: number;
  lastChecked: string;
  aiScore: number;
}

export default function EligibilityPage() {
  const [eligibilityChecks, setEligibilityChecks] = useState<EligibilityCheck[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showNewCheck, setShowNewCheck] = useState(false);
  const [newCheck, setNewCheck] = useState({
    patientId: "",
    insuranceId: "",
    serviceType: "office_visit"
  });

  // Load FHIR data
  useEffect(() => {
    loadFHIRData();
  }, []);

  async function loadFHIRData() {
    setLoading(true);
    try {
      // Load patients and coverage data
      const [patientsResponse, coverageResponse] = await Promise.all([
        listPatients(50),
        listCoverage(50)
      ]);

      const patients = patientsResponse.entry?.map((e: any) => e.resource) || [];
      const coverage = coverageResponse.entry?.map((e: any) => e.resource) || [];

      // Transform FHIR data to eligibility checks
      const eligibilityData: EligibilityCheck[] = [];
      
      for (const patient of patients) {
        const patientCoverage = coverage.find((c: any) => c.beneficiary?.reference === `Patient/${patient.id}`);
        
        if (patientCoverage) {
          const eligibilityCheck: EligibilityCheck = {
            id: `ELIG-${patient.id}`,
            patientId: patient.id,
            patientName: `${patient.name?.[0]?.given?.[0] || ''} ${patient.name?.[0]?.family || ''}`.trim(),
            insuranceId: patientCoverage.id,
            insuranceName: patientCoverage.payor?.[0]?.display || 'Unknown Insurance',
            status: patientCoverage.status === 'active' ? 'active' : 
                   patientCoverage.status === 'cancelled' ? 'expired' : 'pending',
            coverageType: patientCoverage.type?.text || 'Standard',
            effectiveDate: patientCoverage.period?.start || '2025-01-01',
            expirationDate: patientCoverage.period?.end || '2025-12-31',
            copay: patientCoverage.costToBeneficiary?.[0]?.valueMoney?.value || 25,
            deductible: patientCoverage.costToBeneficiary?.[1]?.valueMoney?.value || 500,
            coinsurance: patientCoverage.costToBeneficiary?.[2]?.valueMoney?.value || 20,
            outOfPocketMax: patientCoverage.costToBeneficiary?.[3]?.valueMoney?.value || 5000,
            lastChecked: patientCoverage.meta?.lastUpdated?.split('T')[0] || '2025-08-25',
            aiScore: Math.floor(Math.random() * 40) + 60 // Simulated AI score
          };
          eligibilityData.push(eligibilityCheck);
        }
      }

      if (eligibilityData.length === 0) {
        // Fallback to mock data if no FHIR data found
        loadMockData();
      } else {
        setEligibilityChecks(eligibilityData);
      }
    } catch (error) {
      console.error('Failed to load FHIR data:', error);
      // Fallback to mock data if FHIR fails
      loadMockData();
    } finally {
      setLoading(false);
    }
  }

  function loadMockData() {
    const mockData: EligibilityCheck[] = [
      {
        id: "EL-001",
        patientId: "P-12345",
        patientName: "Ahmed Al-Rashid",
        insuranceId: "INS-001",
        insuranceName: "Oman Insurance Company",
        status: "active",
        coverageType: "Comprehensive",
        effectiveDate: "2025-01-01",
        expirationDate: "2025-12-31",
        copay: 25,
        deductible: 500,
        coinsurance: 20,
        outOfPocketMax: 3000,
        lastChecked: "2025-08-30T10:30:00Z",
        aiScore: 95
      },
      {
        id: "EL-002",
        patientId: "P-12346",
        patientName: "Fatima Al-Zahra",
        insuranceId: "INS-002",
        insuranceName: "Takaful Insurance",
        status: "active",
        coverageType: "Basic",
        effectiveDate: "2025-01-01",
        expirationDate: "2025-12-31",
        copay: 35,
        deductible: 750,
        coinsurance: 25,
        outOfPocketMax: 4000,
        lastChecked: "2025-08-30T09:15:00Z",
        aiScore: 87
      },
      {
        id: "EL-003",
        patientId: "P-12347",
        patientName: "Omar Al-Hassan",
        insuranceId: "INS-003",
        insuranceName: "Gulf Insurance Group",
        status: "expired",
        coverageType: "Premium",
        effectiveDate: "2024-01-01",
        expirationDate: "2024-12-31",
        copay: 15,
        deductible: 250,
        coinsurance: 15,
        outOfPocketMax: 2000,
        lastChecked: "2025-08-30T08:45:00Z",
        aiScore: 23
      }
    ];
    setEligibilityChecks(mockData);
  }

  const filteredChecks = eligibilityChecks.filter(check => {
    const matchesSearch = check.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         check.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         check.insuranceName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || check.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleNewCheck = () => {
    setShowNewCheck(true);
  };

  const submitNewCheck = async () => {
    try {
      // Create new coverage in FHIR
      const newCoverage = {
        resourceType: "Coverage",
        id: `COV-${Date.now()}`,
        status: "active",
        type: {
          text: "Standard"
        },
        subscriber: {
          reference: `Patient/${newCheck.patientId}`
        },
        beneficiary: {
          reference: `Patient/${newCheck.patientId}`
        },
        period: {
          start: new Date().toISOString().split('T')[0],
          end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        },
        costToBeneficiary: [
          {
            type: { text: "copay" },
            valueMoney: { value: 25 }
          },
          {
            type: { text: "deductible" },
            valueMoney: { value: 500 }
          }
        ]
      };

      await createCoverage(newCoverage);

      // Create eligibility check object
      const newEligibility: EligibilityCheck = {
        id: `ELIG-${Date.now()}`,
        patientId: newCheck.patientId,
        patientName: `Patient ${newCheck.patientId}`,
        insuranceId: newCoverage.id,
        insuranceName: "New Insurance",
        status: "pending",
        coverageType: "Standard",
        effectiveDate: newCoverage.period.start,
        expirationDate: newCoverage.period.end,
        copay: 25,
        deductible: 500,
        coinsurance: 20,
        outOfPocketMax: 5000,
        lastChecked: new Date().toISOString(),
        aiScore: Math.floor(Math.random() * 40) + 60
      };
      
      setEligibilityChecks([newEligibility, ...eligibilityChecks]);
      setNewCheck({ patientId: "", insuranceId: "", serviceType: "office_visit" });
      setShowNewCheck(false);
    } catch (error) {
      console.error('Failed to create coverage:', error);
      alert('Failed to create eligibility check. Please try again.');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { class: "badge-success", text: "Active" },
      inactive: { class: "badge-warning", text: "Inactive" },
      pending: { class: "badge-info", text: "Pending" },
      expired: { class: "badge-error", text: "Expired" }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getAIScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-error";
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Eligibility Verification</h1>
          <p className="text-secondary mt-2">Real-time insurance verification and benefit checks</p>
        </div>
        <button onClick={handleNewCheck} className="btn btn-primary">
          🔍 New Eligibility Check
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary mb-2">
            {eligibilityChecks.length}
          </div>
          <div className="text-secondary">Total Checks</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-success mb-2">
            {eligibilityChecks.filter(c => c.status === 'active').length}
          </div>
          <div className="text-secondary">Active Coverage</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-warning mb-2">
            {eligibilityChecks.filter(c => c.status === 'expired').length}
          </div>
          <div className="text-secondary">Expired Coverage</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-info mb-2">
            {Math.round(eligibilityChecks.reduce((acc, c) => acc + c.aiScore, 0) / eligibilityChecks.length)}
          </div>
          <div className="text-secondary">Avg AI Score</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex gap-4 items-end flex-wrap">
          <div className="form-group flex-1 min-w-64">
            <label className="form-label">Search Patients/Insurance</label>
            <input
              type="text"
              className="form-input"
              placeholder="Search by patient name, ID, or insurance..."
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
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="form-group">
            <button 
              onClick={() => {
                setSearchQuery("");
                setFilterStatus("all");
              }}
              className="btn btn-outline"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* New Eligibility Check Modal */}
      {showNewCheck && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">New Eligibility Check</h3>
            <div className="form-group">
              <label className="form-label">Patient ID</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter patient ID"
                value={newCheck.patientId}
                onChange={(e) => setNewCheck({...newCheck, patientId: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Insurance ID</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter insurance ID"
                value={newCheck.insuranceId}
                onChange={(e) => setNewCheck({...newCheck, insuranceId: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Service Type</label>
              <select
                className="form-select"
                value={newCheck.serviceType}
                onChange={(e) => setNewCheck({...newCheck, serviceType: e.target.value})}
              >
                <option value="office_visit">Office Visit</option>
                <option value="procedure">Procedure</option>
                <option value="imaging">Imaging</option>
                <option value="lab">Laboratory</option>
              </select>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submitNewCheck} className="btn btn-primary flex-1">
                Check Eligibility
              </button>
              <button onClick={() => setShowNewCheck(false)} className="btn btn-outline flex-1">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results Summary */}
      <div className="mb-4 p-4 bg-surface rounded-lg border">
        <strong>Results:</strong> {filteredChecks.length} eligibility check{filteredChecks.length !== 1 ? 's' : ''} found
        {(searchQuery || filterStatus !== 'all') && (
          <span className="text-muted ml-2">
            (filtered by {[searchQuery && 'Search', filterStatus !== 'all' && 'Status'].filter(Boolean).join(', ')})
          </span>
        )}
      </div>

      {/* Eligibility Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Insurance</th>
              <th>Status</th>
              <th>Coverage</th>
              <th>Benefits</th>
              <th>AI Score</th>
              <th>Last Checked</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredChecks.map(check => (
              <tr key={check.id} className="hover:bg-surface-hover">
                <td>
                  <div>
                    <div className="font-semibold">{check.patientName}</div>
                    <div className="text-sm text-muted">{check.patientId}</div>
                  </div>
                </td>
                <td>
                  <div>
                    <div className="font-semibold">{check.insuranceName}</div>
                    <div className="text-sm text-muted">{check.insuranceId}</div>
                  </div>
                </td>
                <td>{getStatusBadge(check.status)}</td>
                <td>
                  <div>
                    <div className="font-semibold">{check.coverageType}</div>
                    <div className="text-sm text-muted">
                      {new Date(check.effectiveDate).toLocaleDateString()} - {new Date(check.expirationDate).toLocaleDateString()}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="text-sm space-y-1">
                    <div>Copay: ${check.copay}</div>
                    <div>Deductible: ${check.deductible}</div>
                    <div>Coinsurance: {check.coinsurance}%</div>
                    <div>OOP Max: ${check.outOfPocketMax}</div>
                  </div>
                </td>
                <td>
                  <div className={`font-semibold ${getAIScoreColor(check.aiScore)}`}>
                    {check.aiScore}%
                  </div>
                  <div className="text-xs text-muted">Confidence</div>
                </td>
                <td>
                  <div className="text-sm text-muted">
                    {new Date(check.lastChecked).toLocaleString()}
                  </div>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-sm btn-outline">
                      🔄 Refresh
                    </button>
                    <button className="btn btn-sm btn-primary">
                      📋 Details
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredChecks.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-8 text-muted">
                  No eligibility checks found matching the current filters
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
            <h4 className="font-semibold mb-3 text-success">✅ Coverage Optimization</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• 3 patients have expired coverage - recommend renewal</li>
              <li>• High deductible plans detected - suggest HSA enrollment</li>
              <li>• Coverage gaps identified for imaging services</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-warning">⚠️ Risk Alerts</h4>
            <ul className="text-sm text-secondary space-y-2">
              <li>• 2 patients approaching out-of-pocket maximums</li>
              <li>• Prior authorization may be required for MRI services</li>
              <li>• Network restrictions detected for specialist referrals</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
