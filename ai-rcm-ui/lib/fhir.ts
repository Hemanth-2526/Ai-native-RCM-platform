// lib/fhir.ts
export const FHIR_BASE = process.env.NEXT_PUBLIC_FHIR_BASE || "/fhir";

// Enhanced error handling with FHIR-specific error types
class FHIRError extends Error {
  constructor(
    message: string,
    public status: number,
    public resourceType?: string,
    public operationOutcome?: any
  ) {
    super(message);
    this.name = 'FHIRError';
  }
}

async function fhirGet<T>(path: string): Promise<T> {
  const res = await fetch(`${FHIR_BASE}${path}`, { 
    headers: { Accept: "application/fhir+json" }, 
    cache: "no-store" 
  });
  
  if (!res.ok) {
    let errorMessage = `GET ${path} ${res.status}`;
    let operationOutcome;
    
    try {
      const errorBody = await res.json();
      if (errorBody.resourceType === 'OperationOutcome') {
        operationOutcome = errorBody;
        errorMessage = `FHIR Error: ${errorBody.issue?.[0]?.diagnostics || errorMessage}`;
      }
    } catch {
      // Ignore JSON parsing errors for error responses
    }
    
    throw new FHIRError(errorMessage, res.status, undefined, operationOutcome);
  }
  
  return (await res.json()) as T;
}

async function fhirPut<T>(path: string, body: unknown, etag?: string): Promise<T> {
  const headers: Record<string, string> = { 
    "Content-Type": "application/fhir+json", 
    Accept: "application/fhir+json" 
  };
  
  // Add ETag for version-aware updates if available
  if (etag) {
    headers['If-Match'] = etag;
  }
  
  const res = await fetch(`${FHIR_BASE}${path}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  });
  
  if (!res.ok) {
    let errorMessage = `PUT ${path} ${res.status}`;
    let operationOutcome;
    
    try {
      const errorBody = await res.json();
      if (errorBody.resourceType === 'OperationOutcome') {
        operationOutcome = errorBody;
        errorMessage = `FHIR Error: ${errorBody.issue?.[0]?.diagnostics || errorMessage}`;
      }
    } catch {
      // Ignore JSON parsing errors for error responses
    }
    
    throw new FHIRError(errorMessage, res.status, undefined, operationOutcome);
  }
  
  return (await res.json()) as T;
}

// Get available search parameters for a resource type
export async function getSearchParameters(resourceType: string) {
  try {
    const res = await fetch(`${FHIR_BASE}/${resourceType}/_search`, {
      method: "OPTIONS",
      headers: { Accept: "application/fhir+json" }
    });
    
    if (res.ok) {
      const searchParams = res.headers.get('X-Search-Parameters');
      if (searchParams) {
        return searchParams.split(',').map(p => p.trim());
      }
    }
    
    // Fallback: try to get from metadata
    const metadata = await fhirGet('/metadata');
    const resource = (metadata as any).rest?.[0]?.resource?.find((r: any) => r.type === resourceType);
    return resource?.searchParam?.map((p: any) => p.name) || [];
  } catch {
    // Return common search parameters if metadata fails
    if (resourceType === 'Task') {
      return ['_id', '_lastUpdated', 'status', 'patient', 'focus', 'authored-on', 'modified'];
    } else if (resourceType === 'ExplanationOfBenefit') {
      return ['_id', '_lastUpdated', 'patient', 'claim', 'created', 'status'];
    }
    return ['_id', '_lastUpdated'];
  }
}

// Enhanced Task operations with audit trail support
export async function listOpenTasks(count = 50, searchParams?: string) {
  // Remove invalid sort parameter and use valid search parameters
  let path = `/Task?_count=${count}&status=requested,received,accepted,in-progress,on-hold`;
  if (searchParams) {
    path += `&${searchParams}`;
  }
  return fhirGet(path);
}

export async function getTask(id: string) {
  return fhirGet(`/Task/${id}`);
}

export async function updateTask(task: any, etag?: string) {
  // FHIR full update via PUT on the resource id; content type application/fhir+json per FHIR CRUD
  // Add audit note if not present
  if (!task.note) {
    task.note = [];
  }
  
  // Add timestamp to note for audit trail
  const auditNote = {
    text: `Updated via UI at ${new Date().toISOString()}`,
    time: new Date().toISOString(),
    author: { reference: "Device/ai-rcm-ui" }
  };
  
  task.note.push(auditNote);
  
  return fhirPut(`/Task/${task.id}`, task, etag);
}

// Enhanced EOB operations with better filtering
export async function listRecentEOBs(count = 50, searchParams?: string) {
  // Remove invalid sort parameter and use valid search parameters
  let path = `/ExplanationOfBenefit?_count=${count}&_elements=id,patient,claim,total,payment,created,item`;
  if (searchParams) {
    path += `&${searchParams}`;
  }
  return fhirGet(path);
}

export async function getEOB(id: string) {
  return fhirGet(`/ExplanationOfBenefit/${id}`);
}

// New: Denial analytics helper
export async function getDenialAnalytics(since?: string) {
  let path = `/ExplanationOfBenefit?_count=100&_elements=id,item.adjudication.reason,item.adjudication.amount,payment,created`;
  if (since) {
    path += `&_since=${since}`;
  }
  return fhirGet(path);
}

// New: Bulk export support (for future BI integration)
export async function initiateBulkExport(resourceTypes: string[], since?: string) {
  const body = {
    resourceType: "Parameters",
    parameter: [
      {
        name: "_type",
        valueString: resourceTypes.join(',')
      }
    ]
  };
  
  if (since) {
    body.parameter.push({
      name: "_since",
      valueString: since
    });
  }
  
  const res = await fetch(`${FHIR_BASE}/$export`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/fhir+json",
      Accept: "application/fhir+json"
    },
    body: JSON.stringify(body)
  });
  
  if (!res.ok) {
    throw new FHIRError(`Bulk export failed: ${res.status}`, res.status);
  }
  
  return res.json();
}

// Patient operations
export async function listPatients(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Patient?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list patients:', error);
    throw new FHIRError('Failed to list patients', error as any);
  }
}

export async function getPatient(id: string): Promise<any> {
  try {
    const response = await fhirGet(`Patient/${id}`);
    return response;
  } catch (error) {
    console.error('Failed to get patient:', error);
    throw new FHIRError('Failed to get patient', error as any);
  }
}

export async function createPatient(patient: any): Promise<any> {
  try {
    const response = await fhirPut(`Patient/${patient.id || generateId()}`, patient);
    return response;
  } catch (error) {
    console.error('Failed to create patient:', error);
    throw new FHIRError('Failed to create patient', error as any);
  }
}

// Coverage (Insurance) operations
export async function listCoverage(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Coverage?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list coverage:', error);
    throw new FHIRError('Failed to list coverage', error as any);
  }
}

export async function getCoverage(id: string): Promise<any> {
  try {
    const response = await fhirGet(`Coverage/${id}`);
    return response;
  } catch (error) {
    console.error('Failed to get coverage:', error);
    throw new FHIRError('Failed to get coverage', error as any);
  }
}

export async function createCoverage(coverage: any): Promise<any> {
  try {
    const response = await fhirPut(`Coverage/${coverage.id || generateId()}`, coverage);
    return response;
  } catch (error) {
    console.error('Failed to create coverage:', error);
    throw new FHIRError('Failed to create coverage', error as any);
  }
}

// Claim operations
export async function listClaims(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Claim?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list claims:', error);
    throw new FHIRError('Failed to list claims', error as any);
  }
}

export async function getClaim(id: string): Promise<any> {
  try {
    const response = await fhirGet(`Claim/${id}`);
    return response;
  } catch (error) {
    console.error('Failed to get claim:', error);
    throw new FHIRError('Failed to get claim', error as any);
  }
}

export async function createClaim(claim: any): Promise<any> {
  try {
    const response = await fhirPut(`Claim/${claim.id || generateId()}`, claim);
    return response;
  } catch (error) {
    console.error('Failed to create claim:', error);
    throw new FHIRError('Failed to create claim', error as any);
  }
}

// Encounter operations
export async function listEncounters(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Encounter?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list encounters:', error);
    throw new FHIRError('Failed to list encounters', error as any);
  }
}

export async function getEncounter(id: string): Promise<any> {
  try {
    const response = await fhirGet(`Encounter/${id}`);
    return response;
  } catch (error) {
    console.error('Failed to get encounter:', error);
    throw new FHIRError('Failed to get encounter', error as any);
  }
}

export async function createEncounter(encounter: any): Promise<any> {
  try {
    const response = await fhirPut(`Encounter/${encounter.id || generateId()}`, encounter);
    return response;
  } catch (error) {
    console.error('Failed to create encounter:', error);
    throw new FHIRError('Failed to create encounter', error as any);
  }
}

// Practitioner operations
export async function listPractitioners(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Practitioner?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list practitioners:', error);
    throw new FHIRError('Failed to list practitioners', error as any);
  }
}

export async function getPractitioner(id: string): Promise<any> {
  try {
    const response = await fhirGet(`Practitioner/${id}`);
    return response;
  } catch (error) {
    console.error('Failed to get practitioner:', error);
    throw new FHIRError('Failed to get practitioner', error as any);
  }
}

// Organization operations (for insurance companies)
export async function listOrganizations(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Organization?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list organizations:', error);
    throw new FHIRError('Failed to list organizations', error as any);
  }
}

// Observation operations (for clinical data)
export async function listObservations(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Observation?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list observations:', error);
    throw new FHIRError('Failed to list observations', error as any);
  }
}

// Procedure operations
export async function listProcedures(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Procedure?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list procedures:', error);
    throw new FHIRError('Failed to list procedures', error as any);
  }
}

// Condition operations (diagnoses)
export async function listConditions(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`Condition?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list conditions:', error);
    throw new FHIRError('Failed to list conditions', error as any);
  }
}

// MedicationRequest operations
export async function listMedicationRequests(count: number = 25, searchParams?: string): Promise<any> {
  try {
    const params = new URLSearchParams(searchParams);
    params.append('_count', count.toString());
    params.append('_sort', '-_lastUpdated');
    
    const response = await fhirGet(`MedicationRequest?${params.toString()}`);
    return response;
  } catch (error) {
    console.error('Failed to list medication requests:', error);
    throw new FHIRError('Failed to list medication requests', error as any);
  }
}

// Utility function to generate FHIR IDs
function generateId(): string {
  return 'gen-' + Math.random().toString(36).substr(2, 9);
}

export { FHIRError };
