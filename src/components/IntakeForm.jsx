import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  FileText,
  Zap,
  AlertCircle,
  UploadCloud,
  X,
  CheckCircle,
} from "lucide-react";
import { api } from "../api";

const BASE = import.meta.env.VITE_API_URL || "/api";

const DISPUTE_TYPES = [
  "MSME Supply Dispute",
  "Consumer Product Defect",
  "Service Failure",
  "Contract Breach",
  "Payment Default",
  "Property Dispute",
];

async function readFileAsText(file) {
  // TXT / CSV: fast local read
  if (
    file.type === "text/plain" ||
    file.name.endsWith(".txt") ||
    file.name.endsWith(".csv")
  ) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }
  // PDF / DOCX: send to backend parser
  try {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${BASE}/extract-document`, {
      method: "POST",
      body: form,
    });
    const json = await res.json();
    if (json.success && json.data.text) return json.data.text;
    return `[${file.name}: extraction failed]`;
  } catch {
    return `[${file.name}: could not reach server]`;
  }
}

export default function IntakeForm({
  caseData,
  setCaseData,
  onNext,
  setIntakeResult,
  setBoundaryData,
  setPrecedents,
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [boundarySummary, setBoundarySummary] = useState(null);
  const fileInputRef = useRef();

  const handleFiles = async (files) => {
    const newFiles = Array.from(files);
    const processed = await Promise.all(
      newFiles.map(async (f) => ({
        name: f.name,
        size: f.size,
        type: f.type,
        text: await readFileAsText(f),
      })),
    );
    setUploadedFiles((prev) => [...prev, ...processed]);
    // Append document context to key facts
    const docFacts = processed.map(
      (f) => `Document uploaded: "${f.name}" — key reference for AI analysis`,
    );
    setCaseData((d) => ({ ...d, keyFacts: [...d.keyFacts, ...docFacts] }));
  };

  const removeFile = (name) => {
    setUploadedFiles((prev) => prev.filter((f) => f.name !== name));
    setCaseData((d) => ({
      ...d,
      keyFacts: d.keyFacts.filter((fact) => !fact.includes(`"${name}"`)),
    }));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleAnalyze = async () => {
    if (!caseData.party1.trim() || !caseData.party2.trim())
      return setError("Both party names are required.");
    if (!caseData.amount || caseData.amount <= 0)
      return setError("Please enter a valid dispute amount above ₹0.");
    if (
      !caseData.keyFacts.join("").trim() ||
      caseData.keyFacts.join("").length < 20
    )
      return setError("Please describe the facts in more detail.");

    setLoading(true);
    setError(null);
    try {
      // Build raw text — include any uploaded document text
      const docContext = uploadedFiles
        .filter((f) => !f.text.includes("[Document attached:"))
        .map((f) => `\n\n--- Document: ${f.name} ---\n${f.text.slice(0, 2000)}`)
        .join("");

      const rawText = [
        `Dispute between ${caseData.party1} and ${caseData.party2}.`,
        `Type: ${caseData.disputeType}.`,
        `Amount claimed: ₹${caseData.amount}.`,
        `Disputed clause: ${caseData.disputedClause}.`,
        "Facts:",
        ...caseData.keyFacts,
        docContext,
      ].join("\n");

      // 1. Run Intake Agent
      const intakeData = await api.intake(
        rawText,
        caseData.party1,
        caseData.party2,
        caseData.amount,
      );

      // 2. Fetch ML negotiation boundaries for round-1 guidance
      let boundaries = null;
      let boundarySource = "fallback";
      try {
        boundaries = await api.negotiationBoundaries(intakeData);
        const hasAllNumbers =
          typeof boundaries?.predicted_settlement === "number" &&
          typeof boundaries?.boundary_low === "number" &&
          typeof boundaries?.boundary_high === "number";
        if (hasAllNumbers) {
          boundarySource = "ml";
        } else {
          boundaries = null;
        }
      } catch {
        boundaries = null;
      }

      // 3. Immediately run RAG for precedents
      const ragQuery = `${intakeData.key_facts?.join(" ")} ${intakeData.disputed_clauses?.join(" ")}`;
      const precData = await api.precedents(ragQuery, intakeData.dispute_type);

      setResult(intakeData);
      setIntakeResult(intakeData);
      setBoundaryData({
        predictedSettlement: boundaries?.predicted_settlement ?? null,
        boundaryLow: boundaries?.boundary_low ?? null,
        boundaryHigh: boundaries?.boundary_high ?? null,
        boundarySource,
      });
      setBoundarySummary({
        predictedSettlement: boundaries?.predicted_settlement ?? null,
        boundaryLow: boundaries?.boundary_low ?? null,
        boundaryHigh: boundaries?.boundary_high ?? null,
        boundarySource,
      });
      setPrecedents(precData);
      setCaseData((d) => ({ ...d, caseId: intakeData.case_id || d.caseId }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div style={{ marginBottom: 32 }}>
        <p
          className="font-mono text-muted"
          style={{
            fontSize: 11,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          Step 01 — Dispute Intake
        </p>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 36,
            lineHeight: 1.1,
            marginBottom: 12,
          }}
        >
          Describe Your <span className="text-gold">Dispute</span>
        </h1>
        <p
          style={{
            color: "var(--text-secondary)",
            lineHeight: 1.7,
            maxWidth: 560,
          }}
        >
          The NyayBot Intake Agent extracts structured facts and runs RAG over
          20+ Indian judgments.
        </p>
      </div>

      {/* Case Details */}
      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        <h3
          style={{
            marginBottom: 20,
            fontSize: 16,
            fontFamily: "var(--font-display)",
          }}
        >
          Case Details
        </h3>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
        >
          <div>
            <label className="label">Your Name (Party 1)</label>
            <input
              id="party1-input"
              className="input"
              value={caseData.party1}
              onChange={(e) =>
                setCaseData((d) => ({ ...d, party1: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="label">Opposing Party</label>
            <input
              id="party2-input"
              className="input"
              value={caseData.party2}
              onChange={(e) =>
                setCaseData((d) => ({ ...d, party2: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="label">Dispute Type</label>
            <select
              id="dispute-type-select"
              className="input"
              value={caseData.disputeType}
              style={{ cursor: "pointer" }}
              onChange={(e) =>
                setCaseData((d) => ({ ...d, disputeType: e.target.value }))
              }
            >
              {DISPUTE_TYPES.map((t) => (
                <option key={t} style={{ background: "#1a1a24" }}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Disputed Amount (₹)</label>
            <input
              id="amount-input"
              className="input font-mono"
              value={caseData.amount}
              type="number"
              onChange={(e) =>
                setCaseData((d) => ({
                  ...d,
                  amount: parseInt(e.target.value) || 0,
                }))
              }
            />
          </div>
        </div>
      </div>

      {/* Dispute Description */}
      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        <h3
          style={{
            marginBottom: 20,
            fontSize: 16,
            fontFamily: "var(--font-display)",
          }}
        >
          Dispute Description
        </h3>
        <div style={{ marginBottom: 16 }}>
          <label className="label">Key Facts — one per line</label>
          <textarea
            id="facts-textarea"
            className="textarea"
            style={{ minHeight: 140 }}
            value={caseData.keyFacts.join("\n")}
            onChange={(e) =>
              setCaseData((d) => ({
                ...d,
                keyFacts: e.target.value.split("\n"),
              }))
            }
          />
        </div>
        <div>
          <label className="label">Disputed Clause / Section</label>
          <input
            id="clause-input"
            className="input"
            value={caseData.disputedClause}
            onChange={(e) =>
              setCaseData((d) => ({ ...d, disputedClause: e.target.value }))
            }
          />
        </div>
      </div>

      {/* Document Upload — real */}
      <div className="card" style={{ padding: 28, marginBottom: 24 }}>
        <h3
          style={{
            marginBottom: 16,
            fontSize: 16,
            fontFamily: "var(--font-display)",
          }}
        >
          Supporting Documents{" "}
          <span
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              fontWeight: 400,
              fontFamily: "var(--font-body)",
            }}
          >
            (optional)
          </span>
        </h3>

        {/* Drop zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
          style={{
            border: `2px dashed ${dragOver ? "var(--gold)" : "var(--border)"}`,
            borderRadius: "var(--radius)",
            padding: "28px 24px",
            textAlign: "center",
            cursor: "pointer",
            transition: "border-color 0.2s, background 0.2s",
            background: dragOver ? "var(--gold-dim)" : "transparent",
          }}
        >
          <UploadCloud
            size={28}
            color={dragOver ? "var(--gold)" : "var(--text-muted)"}
            style={{ marginBottom: 10, transition: "color 0.2s" }}
          />
          <p
            style={{
              color: dragOver ? "var(--gold)" : "var(--text-muted)",
              fontSize: 13,
              transition: "color 0.2s",
            }}
          >
            Click to browse or drag & drop contracts, invoices, correspondence
          </p>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: 11,
              marginTop: 4,
              fontFamily: "var(--font-mono)",
            }}
          >
            PDF · DOCX · TXT · CSV — metadata extracted and sent to AI
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          id="doc-upload-input"
          multiple
          accept=".pdf,.docx,.txt,.csv,.doc"
          style={{ display: "none" }}
          onChange={(e) => handleFiles(e.target.files)}
        />

        {/* Uploaded file list */}
        {uploadedFiles.length > 0 && (
          <div
            style={{
              marginTop: 16,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {uploadedFiles.map((f) => (
              <div
                key={f.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: "rgba(0,201,167,0.06)",
                  border: "1px solid var(--teal-border)",
                  borderRadius: 8,
                  padding: "8px 12px",
                }}
              >
                <CheckCircle
                  size={14}
                  color="var(--teal)"
                  style={{ flexShrink: 0 }}
                />
                <span
                  style={{
                    fontSize: 12,
                    color: "var(--text-secondary)",
                    flex: 1,
                  }}
                >
                  {f.name}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontFamily: "var(--font-mono)",
                    color: "var(--text-muted)",
                  }}
                >
                  {(f.size / 1024).toFixed(1)} KB
                </span>
                <button
                  onClick={() => removeFile(f.name)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 2,
                    color: "var(--text-muted)",
                  }}
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
            background: "rgba(255,92,92,0.08)",
            border: "1px solid rgba(255,92,92,0.3)",
            borderRadius: 8,
            padding: "12px 16px",
            marginBottom: 16,
          }}
        >
          <AlertCircle
            size={16}
            color="#FF5C5C"
            style={{ flexShrink: 0, marginTop: 1 }}
          />
          <span style={{ fontSize: 13, color: "#FF5C5C" }}>{error}</span>
        </motion.div>
      )}

      {/* AI Result */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card card-teal"
          style={{ padding: 24, marginBottom: 24 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <span className="dot-live"></span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                color: "var(--teal)",
              }}
            >
              INTAKE AGENT · NYAYBOT AI · ANALYSIS COMPLETE
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginBottom: 12,
            }}
          >
            {[
              { label: "Case ID", val: result.case_id },
              { label: "Recommended Forum", val: result.forum_recommendation },
              { label: "Dispute Type", val: result.dispute_type },
              { label: "Case Strength", val: result.strength_assessment },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  background: "rgba(0,201,167,0.06)",
                  borderRadius: 8,
                  padding: "10px 14px",
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontFamily: "var(--font-mono)",
                    color: "var(--text-muted)",
                    marginBottom: 4,
                    textTransform: "uppercase",
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    fontFamily: "var(--font-mono)",
                    color: "var(--teal)",
                  }}
                >
                  {item.val}
                </div>
              </div>
            ))}
          </div>
          <div
            style={{
              background: "rgba(0,201,167,0.06)",
              borderRadius: 8,
              padding: "10px 14px",
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontFamily: "var(--font-mono)",
                color: "var(--text-muted)",
                marginBottom: 6,
                textTransform: "uppercase",
              }}
            >
              AI Strength Assessment
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--text-secondary)",
                lineHeight: 1.65,
              }}
            >
              {result.strength_reasoning}
            </p>
          </div>
          {result.key_facts?.length > 0 && (
            <div
              style={{
                background: "rgba(0,201,167,0.06)",
                borderRadius: 8,
                padding: "10px 14px",
                marginTop: 12,
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontFamily: "var(--font-mono)",
                  color: "var(--text-muted)",
                  marginBottom: 8,
                  textTransform: "uppercase",
                }}
              >
                Extracted Key Facts
              </div>
              <ul style={{ margin: 0, paddingLeft: 16 }}>
                {result.key_facts.map((f, i) => (
                  <li
                    key={i}
                    style={{
                      fontSize: 13,
                      color: "var(--text-secondary)",
                      lineHeight: 1.65,
                    }}
                  >
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div
            style={{
              background: "rgba(245,174,28,0.08)",
              borderRadius: 8,
              padding: "10px 14px",
              marginTop: 12,
              border: "1px solid var(--gold-border)",
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontFamily: "var(--font-mono)",
                color: "var(--text-muted)",
                marginBottom: 6,
                textTransform: "uppercase",
              }}
            >
              Negotiation Boundaries
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--text-secondary)",
                margin: 0,
                lineHeight: 1.6,
              }}
            >
              Suggested range: {boundarySummary?.boundaryLow ?? "—"} to{" "}
              {boundarySummary?.boundaryHigh ?? "—"} · Predicted settlement:{" "}
              {boundarySummary?.predictedSettlement ?? "—"} · Source:{" "}
              {boundarySummary?.boundarySource || "fallback"}
            </p>
          </div>
        </motion.div>
      )}

      <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
        {!result ? (
          <button
            id="analyze-btn"
            className="btn btn-gold"
            onClick={handleAnalyze}
            disabled={loading}
            style={{ minWidth: 200 }}
          >
            {loading ? (
              <>
                <span
                  className="dot-live"
                  style={{ width: 9, height: 9 }}
                ></span>{" "}
                Analyzing Dispute…
              </>
            ) : (
              <>
                <Zap size={15} /> Analyze with NyayBot
              </>
            )}
          </button>
        ) : (
          <button
            id="next-precedents-btn"
            className="btn btn-gold"
            onClick={onNext}
          >
            View Precedents <ArrowRight size={15} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
