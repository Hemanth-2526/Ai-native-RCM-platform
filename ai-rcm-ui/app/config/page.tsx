// app/config/page.tsx
"use client";
import { useEffect, useState } from "react";
import { FHIR_BASE, getSearchParameters } from "@/lib/fhir";

type ResourceInfo = {
  type: string;
  searchParams: string[];
  loading: boolean;
  error?: string;
};

export default function ConfigPage() {
  const [serverInfo, setServerInfo] = useState<any>(null);
  const [resources, setResources] = useState<ResourceInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resourceTypes = ['Task', 'ExplanationOfBenefit', 'Patient', 'Claim'];

  async function loadServerInfo() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${FHIR_BASE}/metadata`, {
        headers: { Accept: "application/fhir+json" }
      });
      
      if (res.ok) {
        const metadata = await res.json();
        setServerInfo(metadata);
      } else {
        throw new Error(`Failed to load metadata: ${res.status}`);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadResourceInfo() {
    const resourceInfos: ResourceInfo[] = resourceTypes.map(type => ({
      type,
      searchParams: [],
      loading: true
    }));
    
    setResources(resourceInfos);

    // Load search parameters for each resource type
    for (let i = 0; i < resourceTypes.length; i++) {
      try {
        const params = await getSearchParameters(resourceTypes[i]);
        setResources(prev => prev.map((r, idx) => 
          idx === i ? { ...r, searchParams: params, loading: false } : r
        ));
      } catch (e: any) {
        setResources(prev => prev.map((r, idx) => 
          idx === i ? { ...r, searchParams: [], loading: false, error: e.message } : r
        ));
      }
    }
  }

  useEffect(() => {
    loadServerInfo();
    loadResourceInfo();
  }, []);

  function clearError() {
    setError(null);
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>FHIR Server Configuration</h2>
      
      {error && (
        <div style={{ 
          color: "red", 
          padding: 12, 
          backgroundColor: '#f8d7da', 
          borderRadius: 8, 
          border: '1px solid #f5c6cb',
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>❌ {error}</span>
          <button 
            onClick={clearError}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'red', 
              cursor: 'pointer',
              fontSize: '18px'
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Server Information */}
      <div style={{ 
        padding: 16, 
        backgroundColor: '#f8f9fa', 
        borderRadius: 8, 
        marginBottom: 16,
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ marginTop: 0, marginBottom: 12 }}>Server Information</h3>
        <div style={{ marginBottom: 8 }}>
          <strong>FHIR Base URL:</strong> {FHIR_BASE}
        </div>
        {loading ? (
          <div style={{ color: '#6c757d' }}>Loading server metadata...</div>
        ) : serverInfo ? (
          <div>
            <div style={{ marginBottom: 8 }}>
              <strong>Server:</strong> {serverInfo.software?.name || 'Unknown'} {serverInfo.software?.version || ''}
            </div>
            <div style={{ marginBottom: 8 }}>
              <strong>FHIR Version:</strong> {serverInfo.fhirVersion || 'Unknown'}
            </div>
            <div style={{ marginBottom: 8 }}>
              <strong>Status:</strong> 
              <span style={{ 
                color: 'green', 
                marginLeft: 8, 
                fontWeight: 'bold' 
              }}>
                ✅ Connected
              </span>
            </div>
          </div>
        ) : (
          <div style={{ color: '#dc3545' }}>
            ❌ Failed to connect to FHIR server
          </div>
        )}
      </div>

      {/* Resource Types and Search Parameters */}
      <div style={{ 
        padding: 16, 
        backgroundColor: '#f8f9fa', 
        borderRadius: 8, 
        marginBottom: 16,
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ marginTop: 0, marginBottom: 12 }}>Available Resource Types</h3>
        <div style={{ display: 'grid', gap: 16 }}>
          {resources.map(resource => (
            <div key={resource.type} style={{ 
              padding: 12, 
              backgroundColor: 'white', 
              borderRadius: 6, 
              border: '1px solid #dee2e6' 
            }}>
              <h4 style={{ margin: '0 0 8px 0', color: '#495057' }}>
                {resource.type}
              </h4>
              {resource.loading ? (
                <div style={{ color: '#6c757d', fontSize: '14px' }}>Loading search parameters...</div>
              ) : resource.error ? (
                <div style={{ color: '#dc3545', fontSize: '14px' }}>
                  Error: {resource.error}
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '14px', color: '#6c757d', marginBottom: 4 }}>
                    <strong>Search Parameters:</strong>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: 4 
                  }}>
                    {resource.searchParams.map(param => (
                      <span key={param} style={{
                        padding: '2px 6px',
                        backgroundColor: '#e9ecef',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#495057'
                      }}>
                        {param}
                      </span>
                    ))}
                  </div>
                  {resource.searchParams.length === 0 && (
                    <div style={{ color: '#6c757d', fontSize: '14px', fontStyle: 'italic' }}>
                      No search parameters available
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Configuration Tips */}
      <div style={{ 
        padding: 16, 
        backgroundColor: '#fff3cd', 
        borderRadius: 8, 
        border: '1px solid #ffeaa7'
      }}>
        <h3 style={{ marginTop: 0, marginBottom: 12, color: '#856404' }}>Configuration Tips</h3>
        <ul style={{ margin: 0, paddingLeft: 20, color: '#856404' }}>
          <li>Use the search parameters listed above in your FHIR queries</li>
          <li>Avoid using unsupported sort parameters (like <code>-_lastUpdated</code>)</li>
          <li>Check the server logs if you encounter FHIR errors</li>
          <li>Ensure your FHIR server supports the resource types you're querying</li>
        </ul>
      </div>

      {/* Test Connection Button */}
      <div style={{ marginTop: 16 }}>
        <button 
          onClick={loadServerInfo}
          disabled={loading}
          style={{ 
            padding: '12px 24px', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: 6,
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '16px'
          }}
        >
          {loading ? 'Testing...' : 'Test Connection'}
        </button>
      </div>
    </div>
  );
}
