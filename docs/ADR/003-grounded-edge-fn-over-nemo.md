# ADR-003: Grounded Supabase Edge Function Instead of NVIDIA NeMo Guardrails

- **Status:** Accepted (2026-12-29)
- **Context:** Preventing AI hallucination in the Phase 2 Socratic Copilot is critical for scientific credibility. An external AI review suggested deploying NVIDIA NeMo Guardrails.
- **Decision:**
  - **Wave 1 (`249.000đ`):** Use pre-authored, teacher-verified `socratic_json` scripts (**0% hallucination, `$0` API cost**).
  - **Phase 2 (Live AI Copilot subscription):** Implement inside a single **Supabase Edge Function** (TypeScript/Deno) strictly grounded on the question's `audit_source`, `distractors_json`, and `glossary_terms`, enforced by strict JSON schema validation and refusal prompts. **Do NOT deploy a separate Python NeMo Guardrails server.**
- **Rationale:** Keeps the entire repository single-language (TypeScript + SQL), zero GPU/Python ops overhead, fast cold starts, and safe for multi-agent handoff.
- **Consequences:** Revisit only if regulated scale exceeds >50k AI tutoring calls/month.
