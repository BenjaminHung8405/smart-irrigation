# Deviation-001 — Step 3 written before Approval #1

- **ID:** DEV-001
- **Date:** 2026-11-29
- **Project:** smart-irrigation
- **Status:** Open — remediation in progress (procedure B′)
- **Raised by:** Muse (orchestrator), reported to Ben the same day

## 1. Rule violated

- `docs/spec-freeze.md` §6: "Architecture work (Step 3) starts only after Ben
  signs Approval #1."
- `docs/plan.md`: "No coding starts before Approval #1 (spec freeze) and
  Approval #2 (this plan)." P2 exit = Approval #1 signed by Ben; P3 = Step 3
  architecture.

## 2. Fact

Step 3 was fully drafted **before** Approval #1 was signed (the Approval #1
table in `docs/spec-freeze.md` §6 is still blank):

| Item | Commit | Time (29/11) | Size |
|---|---|---|---|
| Step 1 + Step 2 (SRS, spec-freeze) | `7f80d44` | 19:42 | — |
| Step 3 architecture (C4 + ADR-0003…0008) + Step 4 plan | `7d1a16e` | 19:42 | C4 + ADR-0003…0008 = **317 lines** |
| Spec-freeze amended with traceability table (§4) + execution handoff (§5) | `a168fee` | 19:48 | — |

Scope of the deviation: `docs/architecture/c4.md` + `docs/decisions/ADR-0003`
(gateway architecture), `ADR-0004` (MQTT contract), `ADR-0005` (Flutter
Dual-Path), `ADR-0006` (store-and-forward), `ADR-0007` (hardwired pump
safety), `ADR-0008` (OTA with rollback). ADR-0001/ADR-0002 are NOT in scope
(they belong to Step 0/Step 1 and predate the deviation).

**Anchoring exhibit (verified from git history):** `docs/spec-freeze.md` was
changed AFTER the architecture commit — `a168fee` (19:48) added the §4
traceability table (IN → FR/NFR) after `7d1a16e` (19:42) added the
architecture. The traceability table must therefore be re-derived from the
SRS during the compliance audit, not trusted as-is.

## 3. Cause

Ben asked for the full document set in one pass on 2026-11-29. The request
was read as "produce all the docs", and the Step 3 gate was crossed without a
decision. No code was written; no approval was forged — the Approval #1 table
was left blank.

## 4. Impact — what this does NOT mean

- The Step 3 documents are **Completed – Unapproved**, not Approved. A
  finished document is not an approved phase.
- Signing Approval #1 does **not** retroactively authorise Step 3. Approval
  #1 approves the spec only, at the moment of signing.
- No Step 5 work (code) is open until Approval #1 AND Approval #2 are both
  signed by Ben.

## 5. Decision — procedure B′ (chosen by Ben, 2026-11-29)

Four-model discussion, roles assigned:

| Model | Role | Verdict |
|---|---|---|
| Gemini | Reviewer / auditor | B — sign #1, then traceability audit before #2 |
| ChatGPT | Pragmatic project manager | B + deviation record |
| Claude | Architect / methodologist | C′ — quarantine architecture, review spec as if it did not exist, trace every ADR claim |
| Muse | Orchestrator / synthesiser | **B′ — B plus Claude's anti-anchoring controls** |

- Gemini: <https://gemini.google.com/app/7cc1ead95eb1d348>
- Claude: <https://claude.ai/chat/3e3a9a0b-8a62-4a73-bf18-9b79a6bfe840>
- ChatGPT: <https://chatgpt.com/uc/6b0c247e-8180-83ea-8dea-1031b7284507>

**Ben chose B′ on 2026-11-29.** Procedure:

1. This deviation record (this file). One-time exception, not a precedent.
2. Ben reviews `docs/discovery/srs.md` + `docs/spec-freeze.md` alone, WITHOUT
   opening `docs/architecture/` or `docs/decisions/ADR-0003…0008`, and runs
   the four anti-anchoring tests: scope subtraction ("if the first season ran
   WITHOUT this feature, would a tree die or the pump break?"), physical
   reality check (power loss, long comms outage, manual farmer override),
   jargon purge (technology names in the spec must be rewritten as business
   behaviour), scale fit (is anything over-engineered for one 2 ha garden?).
   Any spec edit needs a source: an SRS ID, a dated statement by Ben, or a
   safety/legal event. "The architecture needs it" is not a valid source.
3. Ben signs Approval #1 if the spec stands on its own — or returns spec
   changes to the BA. The signature note records the §6 violation as a
   one-time exception.
4. Compliance audit of C4 + ADR-0003…0008 against the frozen spec
   (`docs/architecture/architecture-compliance-review.md`): one matrix row per
   ADR claim — ADR + line ↔ IN/NFR/OUT ↔ SRS source — with verdict PASS /
   DERIVED / NEEDS APPROVAL / CONFLICT. Un-sourced claims are cut or labelled
   as architect decisions. Hardwired pump safety (ADR-0007) and OTA rollback
   (ADR-0008) with no matching SRS safety requirement become spec-change
   requests, not architecture details. The §4 traceability table is
   re-derived from the SRS in this step.
5. Blind check: an independent reviewer (or a fresh AI session) receives only
   the SRS + frozen spec — no ADRs, no chat history — and lists spec gaps;
   compare with the author's list.
6. CONFLICT items are fixed; any spec change found goes through a written
   change note + re-freeze (`docs/spec-freeze.md` §5), never a silent edit.
7. Ben signs Approval #2 on the plan (milestone dates set then; cost estimate
   required — budget is still TBD). Only after both signatures is Step 5 open.

## 6. No-precedent statement

Accepting and remediating this deviation applies only to this specific event
on the smart-irrigation project, 2026-11-29. It is not a process change, it
creates no precedent for later projects, and it waives no approval gate.
A future "do it first, approve later" needs its own explicit sponsor
decision before the work starts, not after.

## 7. Standing gate checklist (for every agent, every project)

Before starting a phase, check — a checklist never replaces a signature,
it only stops an agent from accidentally exceeding its authority:

- [ ] Approval #1 exists and is signed by Ben — before Step 3
- [ ] Spec baseline is identified (commit hash)
- [ ] Step 3 compliance review is complete — before Approval #2
- [ ] Architecture blockers are resolved
- [ ] Approval #2 exists and is signed by Ben — before Step 5
- [ ] Plan baseline is identified (commit hash)
- [ ] Step 5 is authorised

An agent must NOT fill in an approval table, sign for Ben, or infer from a
"produce the full doc set" request that any approval gate is waived. A
request that conflicts with the process goes back to the sponsor for an
explicit decision.
