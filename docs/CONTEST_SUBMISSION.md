# OpenAI Build Week submission draft

## Project

**Black Boyle Heights**

**Track:** Apps for Your Life

**Tagline:** Know what happened. Build your record. Press for repair.

## Description

Black Boyle Heights is a Black-centered incident navigator and evidence-preservation tool created from a real family and neighborhood crisis after the 2026 Lineage cold-storage fire in Boyle Heights. Public information was scattered across emergency orders, agency pages, hotlines, civil-rights systems, and changing cleanup updates. Black residents also risk being invisible inside broad relief categories even when they experience odor, pests, housing pressure, infrastructure failures, displacement, or unequal treatment.

The app turns that fragmentation into one resident-owned flow. It distinguishes verified public facts from personal accounts, open questions, and organizing demands. It translates the reported 85 million pounds of stored food into a comprehensible scale, routes people to the correct agency, stores evidence only in the resident's browser, exports a portable receipt, and uses GPT-5.6 to transform resident-provided observations into a structured complaint for the resident to review. If the model is unavailable, the same workflow completes with a deterministic template.

The critical design choice is restraint: no automatic complaint submission, no database of vulnerable residents, no document uploads, and no claim that a legal violation, discriminatory intent, toxicity, or medical causation has been proven. Residents stay the authors; technology helps them preserve sequence, language, and leverage.

## How Codex and GPT-5.6 were used

Codex was the implementation partner for source-backed product definition, Black-inclusive UX review, responsive interface engineering, the privacy boundary, Cloudflare-compatible API design, tests, deployment packaging, and the contest artifacts. GPT-5.6 is the optional drafting engine: it receives only resident-approved text and returns strict structured JSON with chronology, impact, requested remedies, and a closing. The prompt preserves first-person uncertainty and Black voice while refusing to invent proof or provide legal or medical advice.

## Demo script — target 2:35

**0:00–0:20 — Problem**

“I built Black Boyle Heights because my family and neighborhood were navigating a huge warehouse-fire cleanup through fragmented public information. Black residents need to be visible in the facts, relief, and record—not added as an afterthought.”

**0:20–0:50 — Sourced context**

Show the evidence labels, 85-million-pound figure, the 258-whale translation, and the stored/burned/spoiled distinction. Scroll through the timeline.

**0:50–1:10 — Resource router**

Show 911, 211, 311, AQMD, CD14, and civil-rights routes. Explain that each system does a different job and that residents should keep confirmation numbers.

**1:10–1:50 — GPT-5.6 Draft Builder**

Enter synthetic facts, confirm that private identifiers were removed, and generate a review copy. Explain that GPT-5.6 restructures only the resident's words, nothing is submitted, and the offline template preserves the workflow if the API is unavailable.

**1:50–2:15 — Private Evidence Locker**

Add a synthetic dated observation, show that it is stored only on-device, export the JSON receipt, then remove the entry.

**2:15–2:35 — Organizing and Codex**

Show the demands and sources. “Codex helped turn public records and lived experience into a working, tested, privacy-preserving tool in one build sprint. Black Boyle Heights converts memory into dated, resident-owned leverage.”

## Demo data

Use only this synthetic example:

- Date: July 20, 2026
- Approximate area: Soto Street area
- Observation: “At approximately 7:30 AM, I smelled a strong decomposing odor outdoors for about 25 minutes. I filed an AQMD complaint and saved the confirmation number.”
- Requested outcome: “Provide a written cleanup timeline, the responsible agency contact, and information about available air-filtration or relocation support.”

## Submission receipts

- Live URL: https://black-boyle-heights.indigo-iris-5804.chatgpt.site
- Repository: https://github.com/thefayth/black-boyle-heights-build-week (public; `AGPL-3.0-or-later`)
- Public YouTube demo: https://youtu.be/eQC3RsbYLhg (2:44; XXYYZZ Society Team)
- `/feedback` Codex session ID: `019f72db-546c-7372-9d54-767029d8564f`
- Build verification: `npm run lint` and `npm test`
