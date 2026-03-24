const BASE = import.meta.env.VITE_API_URL || "/api";

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  const json = await res.json();
  return json.data;
}

export const api = {
  health: () => fetch(`${BASE}/health`).then((r) => r.json()),

  intake: (rawText, party1, party2, amount) =>
    post("/intake", { raw_text: rawText, party1, party2, amount }),

  precedents: (query, type, topK = 3) =>
    post("/precedents", { query, dispute_type: type, top_k: topK }),

  batna: (amount, precedents) => post("/batna", { amount, precedents }),

  negotiationBoundaries: (intake) =>
    post("/negotiation-boundaries", { intake }),

  negotiate: (
    intake,
    precedents,
    roundNum,
    party1Pos = null,
    party2Pos = null,
    customStrategy = null,
  ) =>
    post("/negotiate", {
      intake,
      precedents,
      round_num: roundNum,
      party1_position: party1Pos,
      party2_position: party2Pos,
      custom_strategy: customStrategy,
    }),

  draft: (intake, precedents, settlementAmount, party1, party2, caseId) =>
    post("/draft", {
      intake,
      precedents,
      settlement_amount: settlementAmount,
      party1,
      party2,
      case_id: caseId,
    }),

  translate: (text, language) => post("/translate", { text, language }),
};
