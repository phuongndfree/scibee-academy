# ADR-001: Use SQL DAG Prerequisite Graph Instead of Knowledge Graph Embeddings (TransE/RotatE)

- **Status:** Accepted (2026-12-29)
- **Context:** An external AI review suggested using Knowledge Graph Embeddings (`TransE` / `RotatE`) on the `Atomic Skill Graph` to recommend missing prerequisite skills.
- **Decision:** Use an explicit **directed acyclic graph (DAG)** stored in `skill_nodes.prerequisite_ids text[]` queried with plain SQL / TypeScript. **Do NOT introduce PyTorch or KG embedding pipelines.**
- **Rationale:**
  1. K–12 Science has only a few hundred skill nodes with **explicit, deterministic prerequisites** (e.g., *Series Circuit* → *Ohm's Law*).
  2. `TransE`/`RotatE` perform poorly on sparse early student interaction data, require a separate Python/ML ops stack, and are unexplainable to parents.
  3. A SQL DAG is 100% accurate, zero extra infrastructure cost, explainable, and easy for any future AI agent to maintain safely.
- **Consequences:** Ticket `P1-2` adds `prerequisite_ids text[]` in `003_fsrs_and_prereqs.sql` with Vitest tests in `src/domain/`.
