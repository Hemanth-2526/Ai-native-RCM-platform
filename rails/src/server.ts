import express from "express";
import cors from "cors";
import morgan from "morgan";
import { v4 as uuid } from "uuid";
import { PriorRequest, ClaimSubmission } from "./schemas";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

// Health endpoint
app.get("/health", (_req, res) => res.json({ ok: true }));

// In-memory stores
const priorAuths = new Map<string, any>();
const claims = new Map<string, any>();

// Payer profiles
const payers = {
  PAYER_A: { requireAuthFor: new Set(["MRI", "CT"]), strictMedicalNec: true },
  PAYER_B: { requireAuthFor: new Set(["MRI"]), strictMedicalNec: false },
};

function validateMedicalNec(dxs: string[], procs: string[]) {
  const hasRelevantDx = dxs.some((d) => d.toUpperCase().startsWith("M"));
  const needs = procs.some((p) => ["MRI", "CT"].includes(p.toUpperCase()));
  return needs && !hasRelevantDx ? "MNEC-007" : null;
}

app.post("/gateway/prior-request", (req, res) => {
  const parsed = PriorRequest.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ack: "ERR", errors: parsed.error.issues });

  const { serviceCode } = parsed.data;
  const payer = serviceCode.toUpperCase().includes("MRI") ? "PAYER_A" : "PAYER_B";
  const id = uuid();
  const status = serviceCode.toUpperCase().includes("MRI") ? "PARTIAL" : "APPROVED";
  const expiresOn = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();

  const pa = { id, payer, status, expiresOn, approvedCodes: status === "PARTIAL" ? [serviceCode] : undefined };
  priorAuths.set(id, pa);
  return res.json({ ack: "ACK", priorAuthId: id, ...pa });
});

app.post("/gateway/claim", (req, res) => {
  const parsed = ClaimSubmission.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ack: "ERR", errors: parsed.error.issues });

  const claim = parsed.data;
  claims.set(claim.claimId, claim);

  const usesMRI = claim.procedureCodes.map((p) => p.toUpperCase()).includes("MRI");
  const payer = usesMRI ? payers.PAYER_A : payers.PAYER_B;

  if (usesMRI && payer.requireAuthFor.has("MRI") && !claim.priorAuthRef) {
    return res.status(200).json({ ack: "ERR", code: "AUTH-002", message: "Prior authorization required" });
  }

  const mnec = validateMedicalNec(claim.diagnosisCodes, claim.procedureCodes);
  if (mnec && payer.strictMedicalNec) {
    return res.status(200).json({ ack: "ERR", code: mnec, message: "Medical necessity not met" });
  }

  return res.json({ ack: "ACK", claimId: claim.claimId, status: "RECEIVED" });
});

app.post("/gateway/remit", (req, res) => {
  const { claimId } = req.body || {};
  const claim = claims.get(claimId);
  if (!claim) return res.status(404).json({ error: "Unknown claimId" });

  const total = claim.lines.reduce((s: any, l: any) => s + l.qty * l.price, 0);
  const paid = Math.round(total * 0.8);
  const ra = {
    transactionType: "RemittanceAdvice",
    claimId,
    paymentRef: uuid(),
    paidAmount: paid,
    adjudications: claim.lines.map((l: any) => ({
      lineNo: l.lineNo,
      status: "PAID",
      paid: Math.round(l.qty * l.price * 0.8),
    })),
  };
  return res.json(ra);
});

const port = 9090;
app.listen(port, () => console.log(`DHPO Gateway mock on http://localhost:${port}`));
