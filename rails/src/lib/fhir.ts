export const FHIR_BASE = process.env.NEXT_PUBLIC_FHIR_BASE || "http://localhost:8080/fhir";

async function fhirGet<T>(path: string) {
  const res = await fetch(`${FHIR_BASE}${path}`, { headers: { Accept: "application/fhir+json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${path} ${res.status}`);
  return (await res.json()) as T;
}

async function fhirPut<T>(path: string, body: unknown) {
  const res = await fetch(`${FHIR_BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/fhir+json", Accept: "application/fhir+json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PUT ${path} ${res.status}`);
  return (await res.json()) as T;
}

export async function listOpenTasks(count = 50) {
  return fhirGet(`/Task?_count=${count}&_sort=-_lastUpdated&status=requested,received,accepted,in-progress,on-hold`);
}

export async function getTask(id: string) {
  return fhirGet(`/Task/${id}`);
}

export async function updateTask(task: any) {
  return fhirPut(`/Task/${task.id}`, task);
}

export async function listRecentEOBs(count = 50) {
  return fhirGet(`/ExplanationOfBenefit?_count=${count}&_sort=-_lastUpdated&_elements=id,patient,claim,total,payment,created`);
}

export async function getEOB(id: string) {
  return fhirGet(`/ExplanationOfBenefit/${id}`);
}
