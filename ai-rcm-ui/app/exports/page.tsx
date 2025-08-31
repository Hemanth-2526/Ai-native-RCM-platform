// app/exports/page.tsx
"use client";
import { useEffect, useState } from "react";
import { 
  createBulkExport,
  listExportJobs,
  getExportSchedules,
  createExportSchedule,
  updateExportSchedule,
  deleteExportSchedule,
  cancelExportJob,
  deleteExportJob,
  getExportStatistics,
  type BulkExportJob,
  type ExportSchedule,
  DEFAULT_EXPORT_CONFIG
} from "@/lib/bulk-export";

export default function ExportManagement() {
  const [jobs, setJobs] = useState<BulkExportJob[]>([]);
  const [schedules, setSchedules] = useState<ExportSchedule[]>([]);
  const [statistics, setStatistics] = useState(getExportStatistics());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Form states
  const [showNewExport, setShowNewExport] = useState(false);
  const [showNewSchedule, setShowNewSchedule] = useState(false);
  const [selectedResourceTypes, setSelectedResourceTypes] = useState<string[]>(['ExplanationOfBenefit']);
  const [sinceDate, setSinceDate] = useState<string>("");
  const [scheduleName, setScheduleName] = useState<string>("");
  const [scheduleFrequency, setScheduleFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [scheduleTime, setScheduleTime] = useState<string>("02:00");
  const [scheduleRetention, setScheduleRetention] = useState<number>(30);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [jobsData, schedulesData] = await Promise.all([
        listExportJobs(100),
        getExportSchedules()
      ]);
      
      setJobs(jobsData);
      setSchedules(schedulesData);
      setStatistics(getExportStatistics());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { 
    loadData(); 
    
    // Refresh data every 10 seconds for active jobs
    const interval = setInterval(() => {
      if (jobs.some(job => job.status === 'requested' || job.status === 'in-progress')) {
        loadData();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  async function handleCreateExport() {
    try {
      setError(null);
      setSuccess(null);
      
      await createBulkExport(selectedResourceTypes, sinceDate || undefined);
      setSuccess('Export job created successfully');
      setShowNewExport(false);
      setSelectedResourceTypes(['ExplanationOfBenefit']);
      setSinceDate("");
      await loadData();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleCreateSchedule() {
    try {
      setError(null);
      setSuccess(null);
      
      await createExportSchedule({
        name: scheduleName,
        resourceTypes: selectedResourceTypes,
        frequency: scheduleFrequency,
        time: scheduleTime,
        enabled: true,
        retentionDays: scheduleRetention
      });
      
      setSuccess('Export schedule created successfully');
      setShowNewSchedule(false);
      setScheduleName("");
      setSelectedResourceTypes(['ExplanationOfBenefit']);
      setScheduleFrequency('daily');
      setScheduleTime("02:00");
      setScheduleRetention(30);
      await loadData();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleToggleSchedule(scheduleId: string, enabled: boolean) {
    try {
      await updateExportSchedule(scheduleId, { enabled });
      await loadData();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleDeleteSchedule(scheduleId: string) {
    if (confirm('Are you sure you want to delete this schedule?')) {
      try {
        await deleteExportSchedule(scheduleId);
        await loadData();
      } catch (e: any) {
        setError(e.message);
      }
    }
  }

  async function handleCancelJob(jobId: string) {
    if (confirm('Are you sure you want to cancel this export job?')) {
      try {
        await cancelExportJob(jobId);
        await loadData();
      } catch (e: any) {
        setError(e.message);
      }
    }
  }

  async function handleDeleteJob(jobId: string) {
    if (confirm('Are you sure you want to delete this export job?')) {
      try {
        await deleteExportJob(jobId);
        await loadData();
      } catch (e: any) {
        setError(e.message);
      }
    }
  }

  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  function getStatusColor(status: string): string {
    switch (status) {
      case 'completed': return '#28a745';
      case 'in-progress': return '#007bff';
      case 'failed': return '#dc3545';
      case 'requested': return '#ffc107';
      default: return '#6c757d';
    }
  }

  function getStatusIcon(status: string): string {
    switch (status) {
      case 'completed': return '✅';
      case 'in-progress': return '🔄';
      case 'failed': return '❌';
      case 'requested': return '⏳';
      default: return '❓';
    }
  }

  // Auto-clear success messages
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2>Bulk Export Management</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            onClick={() => setShowNewExport(true)}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: 4,
              cursor: 'pointer'
            }}
          >
            📤 New Export
          </button>
          <button 
            onClick={() => setShowNewSchedule(true)}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#28a745', 
              color: 'white', 
              border: 'none', 
              borderRadius: 4,
              cursor: 'pointer'
            }}
          >
            📅 New Schedule
          </button>
          <button 
            onClick={loadData} 
            disabled={loading}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#6c757d', 
              color: 'white', 
              border: 'none', 
              borderRadius: 4,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Loading...' : '🔄 Refresh'}
          </button>
        </div>
      </div>

      {/* Messages */}
      {success && (
        <div style={{ 
          color: "green", 
          padding: 12, 
          backgroundColor: '#d4edda', 
          borderRadius: 8, 
          border: '1px solid #c3e6cb',
          marginBottom: 16
        }}>
          ✅ {success}
        </div>
      )}
      
      {error && (
        <div style={{ 
          color: "red", 
          padding: 12, 
          backgroundColor: '#f8d7da', 
          borderRadius: 8, 
          border: '1px solid #f5c6cb',
          marginBottom: 16
        }}>
          ❌ {error}
        </div>
      )}

      {/* Statistics */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", 
        gap: 16, 
        marginBottom: 32 
      }}>
        <div style={{ 
          padding: 16, 
          backgroundColor: '#e3f2fd', 
          borderRadius: 8, 
          border: '1px solid #bbdefb',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1976d2' }}>
            {statistics.totalJobs}
          </div>
          <div style={{ fontSize: '12px', color: '#424242' }}>Total Jobs</div>
        </div>
        
        <div style={{ 
          padding: 16, 
          backgroundColor: '#fff3e0', 
          borderRadius: 8, 
          border: '1px solid '#ffcc80',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f57c00' }}>
            {statistics.activeJobs}
          </div>
          <div style={{ fontSize: '12px', color: '#424242' }}>Active Jobs</div>
        </div>
        
        <div style={{ 
          padding: 16, 
          backgroundColor: '#e8f5e8', 
          borderRadius: 8, 
          border: '1px solid '#c8e6c9',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#388e3c' }}>
            {statistics.completedJobs}
          </div>
          <div style={{ fontSize: '12px', color: '#424242' }}>Completed</div>
        </div>
        
        <div style={{ 
          padding: 16, 
          backgroundColor: '#fce4ec', 
          borderRadius: 8, 
          border: '1px solid '#f8bbd9',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#c2185b' }}>
            {statistics.totalSchedules}
          </div>
          <div style={{ fontSize: '12px', color: '#424242' }}>Schedules</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 24 }}>
        {/* Export Jobs */}
        <div style={{ flex: 1 }}>
          <h3 style={{ marginBottom: 16 }}>Export Jobs</h3>
          {loading ? (
            <div style={{ padding: 16, textAlign: 'center', color: '#6c757d' }}>Loading jobs...</div>
          ) : jobs.length > 0 ? (
            <div style={{ 
              overflowX: 'auto',
              border: '1px solid #dee2e6',
              borderRadius: 8
            }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{textAlign:"left", padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Status</th>
                    <th style={{padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Resources</th>
                    <th style={{padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Created</th>
                    <th style={{padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Progress</th>
                    <th style={{padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{padding: '12px 8px'}}>
                        <span style={{ 
                          padding: '4px 8px', 
                          borderRadius: '12px', 
                          fontSize: '12px',
                          backgroundColor: getStatusColor(job.status),
                          color: 'white'
                        }}>
                          {getStatusIcon(job.status)} {job.status}
                        </span>
                      </td>
                      <td style={{padding: '12px 8px'}}>
                        <div style={{ fontSize: '12px' }}>
                          {job.resourceTypes.join(', ')}
                        </div>
                        {job.since && (
                          <div style={{ fontSize: '10px', color: '#6c757d' }}>
                            Since: {formatDate(job.since)}
                          </div>
                        )}
                      </td>
                      <td style={{padding: '12px 8px', fontSize: '12px'}}>
                        {formatDate(job.createdAt)}
                      </td>
                      <td style={{padding: '12px 8px'}}>
                        {job.progress !== undefined ? (
                          <div style={{ width: '100px', backgroundColor: '#e9ecef', borderRadius: '4px', overflow: 'hidden' }}>
                            <div 
                              style={{ 
                                width: `${job.progress}%`, 
                                height: '20px', 
                                backgroundColor: getStatusColor(job.status),
                                transition: 'width 0.3s ease'
                              }}
                            />
                          </div>
                        ) : (
                          '-'
                        )}
                        {job.progress !== undefined && (
                          <div style={{ fontSize: '10px', textAlign: 'center', marginTop: '2px' }}>
                            {job.progress}%
                          </div>
                        )}
                      </td>
                      <td style={{padding: '12px 8px'}}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {(job.status === 'requested' || job.status === 'in-progress') && (
                            <button 
                              onClick={() => handleCancelJob(job.id)}
                              style={{ 
                                padding: '4px 8px', 
                                backgroundColor: '#dc3545', 
                                color: 'white', 
                                border: 'none', 
                                borderRadius: 4,
                                cursor: 'pointer',
                                fontSize: '10px'
                              }}
                            >
                              Cancel
                            </button>
                          )}
                          <button 
                            onClick={() => handleDeleteJob(job.id)}
                            style={{ 
                              padding: '4px 8px', 
                              backgroundColor: '#6c757d', 
                              color: 'white', 
                              border: 'none', 
                              borderRadius: 4,
                              cursor: 'pointer',
                              fontSize: '10px'
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ 
              padding: 24, 
              textAlign: 'center', 
              color: '#6c757d',
              backgroundColor: '#f8f9fa',
              borderRadius: 8,
              border: '1px solid #dee2e6'
            }}>
              No export jobs found
            </div>
          )}
        </div>

        {/* Export Schedules */}
        <div style={{ flex: 1 }}>
          <h3 style={{ marginBottom: 16 }}>Export Schedules</h3>
          {loading ? (
            <div style={{ padding: 16, textAlign: 'center', color: '#6c757d' }}>Loading schedules...</div>
          ) : schedules.length > 0 ? (
            <div style={{ 
              overflowX: 'auto',
              border: '1px solid #dee2e6',
              borderRadius: 8
            }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{textAlign:"left", padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Name</th>
                    <th style={{padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Frequency</th>
                    <th style={{padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Next Run</th>
                    <th style={{padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Status</th>
                    <th style={{padding: '12px 8px', borderBottom: '2px solid #dee2e6'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((schedule) => (
                    <tr key={schedule.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{padding: '12px 8px', fontWeight: 'bold'}}>{schedule.name}</td>
                      <td style={{padding: '12px 8px'}}>
                        <div style={{ fontSize: '12px' }}>
                          {schedule.frequency} at {schedule.time}
                        </div>
                        <div style={{ fontSize: '10px', color: '#6c757d' }}>
                          {schedule.resourceTypes.join(', ')}
                        </div>
                      </td>
                      <td style={{padding: '12px 8px', fontSize: '12px'}}>
                        {schedule.nextRun ? formatDate(schedule.nextRun) : 'N/A'}
                      </td>
                      <td style={{padding: '12px 8px'}}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="checkbox"
                            checked={schedule.enabled}
                            onChange={(e) => handleToggleSchedule(schedule.id, e.target.checked)}
                            style={{ cursor: 'pointer' }}
                          />
                          <span style={{ fontSize: '12px' }}>
                            {schedule.enabled ? 'Active' : 'Disabled'}
                          </span>
                        </label>
                      </td>
                      <td style={{padding: '12px 8px'}}>
                        <button 
                          onClick={() => handleDeleteSchedule(schedule.id)}
                          style={{ 
                            padding: '4px 8px', 
                            backgroundColor: '#dc3545', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: 4,
                            cursor: 'pointer',
                            fontSize: '10px'
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ 
              padding: 24, 
              textAlign: 'center', 
              color: '#6c757d',
              backgroundColor: '#f8f9fa',
              borderRadius: 8,
              border: '1px solid #dee2e6'
            }}>
              No export schedules found
            </div>
          )}
        </div>
      </div>

      {/* New Export Modal */}
      {showNewExport && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: 24,
            borderRadius: 8,
            width: '500px',
            maxWidth: '90vw'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: 16 }}>Create New Export</h3>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                Resource Types:
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {DEFAULT_EXPORT_CONFIG.supportedResourceTypes.map((type) => (
                  <label key={type} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <input
                      type="checkbox"
                      checked={selectedResourceTypes.includes(type)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedResourceTypes([...selectedResourceTypes, type]);
                        } else {
                          setSelectedResourceTypes(selectedResourceTypes.filter(t => t !== type));
                        }
                      }}
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                Since Date (optional):
              </label>
              <input
                type="date"
                value={sinceDate}
                onChange={(e) => setSinceDate(e.target.value)}
                style={{ padding: '8px 12px', border: '1px solid #ced4da', borderRadius: 4, width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setShowNewExport(false)}
                style={{ 
                  padding: '8px 16px', 
                  backgroundColor: '#6c757d', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateExport}
                disabled={selectedResourceTypes.length === 0}
                style={{ 
                  padding: '8px 16px', 
                  backgroundColor: '#007bff', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: 4,
                  cursor: selectedResourceTypes.length === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                Create Export
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Schedule Modal */}
      {showNewSchedule && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: 24,
            borderRadius: 8,
            width: '500px',
            maxWidth: '90vw'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: 16 }}>Create New Schedule</h3>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                Schedule Name:
              </label>
              <input
                type="text"
                value={scheduleName}
                onChange={(e) => setScheduleName(e.target.value)}
                placeholder="Daily EOB Export"
                style={{ padding: '8px 12px', border: '1px solid #ced4da', borderRadius: 4, width: '100%' }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                Resource Types:
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {DEFAULT_EXPORT_CONFIG.supportedResourceTypes.map((type) => (
                  <label key={type} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <input
                      type="checkbox"
                      checked={selectedResourceTypes.includes(type)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedResourceTypes([...selectedResourceTypes, type]);
                        } else {
                          setSelectedResourceTypes(selectedResourceTypes.filter(t => t !== type));
                        }
                      }}
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                  Frequency:
                </label>
                <select
                  value={scheduleFrequency}
                  onChange={(e) => setScheduleFrequency(e.target.value as any)}
                  style={{ padding: '8px 12px', border: '1px solid #ced4da', borderRadius: 4, width: '100%' }}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                  Time:
                </label>
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  style={{ padding: '8px 12px', border: '1px solid #ced4da', borderRadius: 4, width: '100%' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                Retention (days):
              </label>
              <input
                type="number"
                value={scheduleRetention}
                onChange={(e) => setScheduleRetention(Number(e.target.value))}
                min="1"
                max="365"
                style={{ padding: '8px 12px', border: '1px solid #ced4da', borderRadius: 4, width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setShowNewSchedule(false)}
                style={{ 
                  padding: '8px 16px', 
                  backgroundColor: '#6c757d', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateSchedule}
                disabled={!scheduleName || selectedResourceTypes.length === 0}
                style={{ 
                  padding: '8px 16px', 
                  backgroundColor: '#28a745', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: 4,
                  cursor: (!scheduleName || selectedResourceTypes.length === 0) ? 'not-allowed' : 'pointer'
                }}
              >
                Create Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

