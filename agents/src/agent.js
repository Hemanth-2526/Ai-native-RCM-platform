const axios = require("axios");
const { writeFile, mkdir } = require("node:fs/promises");
const { join } = require("node:path");
const { randomUUID } = require("node:crypto");

const HAPI = process.env.HAPI_BASE ?? "http://localhost:8080/fhir"; // FHIR CRUD base. [2]
const RAILS = process.env.RAILS_BASE ?? "http://localhost:9090";    // Mock rails base. [5]

const api = axios.create({ timeout: 15000 }); // HTTP client. [6]

// Robust selector: try several Encounter queries, then fall back to any Patient. [1][7]
async function selectPatientAndEncounter() {
  const encounterQueries = [
    `${HAPI}/Encounter?_count=1&_sort=-date`,
    `${HAPI}/Encounter?_count=1&_sort=-_lastUpdated`,
    `${HAPI}/Encounter?_count=1`
  ];
  for (const url of encounterQueries) {
    const enc = await api.get(url);
    const entries = Array.isArray(enc.data?.entry) ? enc.data.entry : [];
    const eEntry = entries;
    const ref = eEntry?.resource?.subject?.reference; // "Patient/{id}" [8]
    if (ref && ref.includes("/")) {
      const patientId = ref.split("/")[9];
      const pat = await api.get(`${HAPI}/Patient/${patientId}`);
      return { patient: pat.data, encounter: eEntry.resource };
    }
  }

  // Fallback: pick any Patient (robust entry handling). [7]
  const pats = await api.get(`${HAPI}/Patient?_count=1&_sort=_lastUpdated`);
  const pEntries = Array.isArray(pats.data?.entry) ? pats.data.entry : [];
  const first = pEntries.find(e => e?.resource?.resourceType === "Patient");
  if (first && first.resource) return { patient: first.resource, encounter: null };

  // Last-resort: query without sort in case server ignores it. [7]
  const pats2 = await api.get(`${HAPI}/Patient?_count=1`);
  const pEntries2 = Array.isArray(pats2.data?.entry) ? pats2.data.entry : [];
  const first2 = pEntries2.find(e => e?.resource?.resourceType === "Patient");
  if (first2 && first2.resource) return { patient: first2.resource, encounter: null };

  throw new Error("No Patient found"); // Defensive error. [7]
}

// Prior auth for MRI (mock rails rule). [5]
async function ensurePriorAuth(memberId, needsMRI) {
  if (!needsMRI) return null; // Skip if not needed. [5]
  const priorReq = {
    transactionType: "PriorRequest",
    memberId: String(memberId),     // force string. [10]
    providerId: "P001",
    serviceCode: "MRI",
    diagnosisCodes: ["M54.2"],      // array of strings. [10]
    requestedDate: new Date().toISOString(),
  };
  const { data } = await api.post(`${RAILS}/gateway/prior-request`, priorReq, {
    headers: { "Content-Type": "application/json" },
  });
  if (!data || data.ack !== "ACK") throw new Error("Prior auth failed"); // Rails respond with ack codes. [5]
  return data.priorAuthId; // Use as priorAuthRef. [5]
}

// Build minimal claim payload and force exact types expected by the rails schema. [5][10]
function buildClaimPayload(opts) {
  const amount = 500;

  const claimId = String(opts.claimId);                                // string. [10]
  const memberId = String(opts.memberId);                              // string. [10]
  const providerId = String(opts.providerId);                          // string. [10]
  const dos = String(new Date().toISOString().slice(0, 10));           // string. [10]
  const diagnosisCodes = Array.isArray(opts.diagnosis) ? opts.diagnosis.map(String) : [String(opts.diagnosis)];     // array of strings. [10]
  const procedureCodes = Array.isArray(opts.procedures) ? opts.procedures.map(String) : [String(opts.procedures)];  // array of strings. [10]
  const priorAuthRef = opts.priorAuthRef == null ? undefined : String(opts.priorAuthRef); // optional string. [10]

  const lines = Array.isArray(opts.procedures) && opts.procedures.length
    ? [{ lineNo: 1, code: String(opts.procedures), qty: 1, price: amount }]
    : [{ lineNo: 1, code: "MRI", qty: 1, price: amount }];

  return {
    transactionType: "ClaimSubmission",
    claimId,
    memberId,
    providerId,
    dos,
    diagnosisCodes,
    procedureCodes,
    priorAuthRef,
    amount,
    lines
  };
}

// Create EOB in HAPI from remittance. [3][2]
async function postEOB({ hapi, patientId, claimId, ra, encounter }) {
  const eob = {
    resourceType: "ExplanationOfBenefit",
    status: "active",
    type: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/claim-type", code: "professional" }] },
    use: "claim",
    patient: { reference: `Patient/${patientId}` },
    created: new Date().toISOString(),
    insurer: { display: "Mock Payer" },
    provider: { display: "Mock Provider" },
    outcome: "complete",
    disposition: "Paid per demo rails",
    claim: { identifier: { system: "urn:demo:claim", value: claimId } },
    insurance: [{ focal: true, coverage: { display: "Demo Coverage" } }],
    total: [
      { category: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/adjudication", code: "submitted" }] }, amount: { value: 500, currency: "USD" } },
      { category: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/adjudication", code: "benefit" }] }, amount: { value: ra.paidAmount, currency: "USD" } }
    ],
    payment: {
      amount: { value: ra.paidAmount, currency: "USD" },
      date: new Date().toISOString().slice(0,10),
      identifier: { system: "urn:demo:payment", value: ra.paymentRef }
    },
    item: (ra.adjudications || []).map(a => ({
      sequence: a.lineNo,
      productOrService: { coding: [{ system: "http://www.ama-assn.org/go/cpt", code: "70551", display: "MRI" }] }, // demo coding. [11]
      adjudication: [{
        category: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/adjudication", code: "benefit" }] },
        amount: { value: a.paid, currency: "USD" }
      }]
    }))
  };

  // Map Encounter.period if present. [3]
  if (encounter?.period) {
    eob.billablePeriod = { start: encounter.period.start, end: encounter.period.end };
  }

  const { data: created } = await api.post(`${hapi}/ExplanationOfBenefit`, eob, {
    headers: { "Content-Type": "application/fhir+json" },
  });
  return created; // Should include created id. [2]
}

async function main() {
  console.log(`HAPI ${HAPI} | RAILS ${RAILS}`); // Context log. [6]

  // 1) Select Patient and optionally Encounter. [1][7]
  const { patient, encounter } = await selectPatientAndEncounter();
  const pid = patient.id;

  // 2) Demo codes (MRI requires auth; M54.2 passes necessity in rails). [5]
  const dxCodes = ["M54.2"];
  const procCodes = ["MRI"];

  // 3) Prior auth if needed. [5]
  const priorAuthRef = await ensurePriorAuth(`M-${pid}`, procCodes.includes("MRI"));

  // 4) Submit claim with hardened types and detailed diagnostics. [5][10]
  const claimId = randomUUID();
  const claim = buildClaimPayload({
    claimId,
    memberId: `M-${pid}`,
    providerId: "P001",
    diagnosis: dxCodes,
    procedures: procCodes,
    priorAuthRef,
  });

  // Diagnostics: preview shapes and assert no accidental arrays in scalars. [10]
  console.log("DEBUG claim payload preview:", {
    claimId: claim.claimId,
    memberId: claim.memberId,
    providerId: claim.providerId,
    dos: claim.dos,
    priorAuthRef: claim.priorAuthRef,
    diagnosisCodes: claim.diagnosisCodes,
    procedureCodes: claim.procedureCodes
  });
  console.log("DEBUG scalar arrays? (must all be false):", {
    claimId: Array.isArray(claim.claimId),
    memberId: Array.isArray(claim.memberId),
    providerId: Array.isArray(claim.providerId),
    dos: Array.isArray(claim.dos),
    priorAuthRef: Array.isArray(claim.priorAuthRef)
  });

  let submit;
  try {
    submit = await api.post(`${RAILS}/gateway/claim`, claim, { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    const body = e && e.response && e.response.data ? e.response.data : e;
    console.error("Claim POST failed:", JSON.stringify(body, null, 2)); // Zod issues with path pinpoint the field. [10]
    return;
  }
  console.log("Claim submit:", submit.data); // Expect ACK RECEIVED. [5]
  if (!submit.data || submit.data.ack !== "ACK") {
    console.error("Claim not accepted:", submit.data);
    return;
  }

  // 5) Generate remittance. [5]
  let ra;
  try {
    const resp = await api.post(`${RAILS}/gateway/remit`, { claimId }, { headers: { "Content-Type": "application/json" } });
    ra = resp.data;
  } catch (e) {
    const body = e && e.response && e.response.data ? e.response.data : e;
    console.error("Remit POST failed:", JSON.stringify(body, null, 2));
    return;
  }
  console.log("Remit:", ra);

  // 6) Create EOB in HAPI. [2][3]
  try {
    const createdEOB = await postEOB({ hapi: HAPI, patientId: pid, claimId, ra, encounter });
    console.log("Created EOB id:", createdEOB.id);
  } catch (e) {
    const body = e && e.response && e.response.data ? e.response.data : e;
    console.error("EOB POST failed:", JSON.stringify(body, null, 2));
  }

  // 7) Save RA to disk. [4]
  const outDir = join(process.cwd(), "out");
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, `RA-${claimId}.json`), JSON.stringify(ra, null, 2), "utf8");
  console.log(`Saved ${join(outDir, `RA-${claimId}.json`)}`);
}

main().catch((e) => {
  // Print rails/HAPI error payloads if available. [2]
  console.error(e && e.response && e.response.data ? e.response.data : e);
  process.exit(1);
});
