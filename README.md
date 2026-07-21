# Black Boyle Heights

Black Boyle Heights is a Black-centered public-interest navigator created by Faith Cheltenham after the 2026 Lineage cold-storage fire in Boyle Heights. It translates the scale and timeline into sourced public facts, routes residents to the right agencies, helps people preserve their own evidence, and turns dated observations into a complaint they can review and send themselves.

**Live site:** [black-boyle-heights.indigo-iris-5804.chatgpt.site](https://black-boyle-heights.indigo-iris-5804.chatgpt.site)

**2:44 demo:** [Black Boyle Heights | OpenAI Build Week 2026 Demo](https://youtu.be/eQC3RsbYLhg) on the XXYYZZ Society Team channel

The working version is designed for people who live, work, love, organize, or pass through Boyle Heights—especially Black residents whose experiences and displacement can disappear inside neighborhood-wide statistics.

## What works

- **Incident explainer:** distinguishes food stored, burned, spoiled, and removed instead of collapsing them into one claim.
- **Scale translation:** compares the reported 85 million pounds of stored food to about 258 maximum-size blue whales using NOAA's 330,000-pound benchmark.
- **Action router:** connects people to 911, 211, MyLA311, South Coast AQMD, CD14, California Civil Rights, HUD, and DOJ routes.
- **Advocacy Draft Builder:** GPT-5.6 can restructure resident-provided facts into a review copy. If the API is unavailable, a deterministic template keeps the feature usable.
- **Private Evidence Locker:** stores chronological entries only in that browser's `localStorage`, allows deletion, and exports a portable JSON receipt. It has no account, database, analytics, or upload surface.
- **Organizing platform:** clearly separates sourced public facts, Faith's account, open questions, and community demands.

Nothing is submitted automatically. The resident remains the author and sender.

## Privacy boundary

The application does not ask for a name, exact address, child's information, medical record, password, or legal document. Evidence Locker entries never leave the browser. Only text deliberately sent through the Draft Builder reaches the server route. The API route uses `store: false`, a one-way hashed session safety identifier, same-origin checks, input allowlists, length limits, and no-cache responses.

Do not use real private information in a demo or test. This is an organizing and record-building tool, not legal or medical advice.

## Architecture

```text
public source links ----> incident guide + evidence labels
resident browser -------> local-only Evidence Locker ------> JSON export
resident-approved text -> /api/draft -> GPT-5.6 structured draft
                                      -> offline template on any failure
resident review --------> copy/download; never auto-submit
```

The site is a vinext/React application built for OpenAI Sites and Cloudflare Workers. No D1 or R2 resources are used in this privacy-preserving MVP.

## Local setup

Prerequisite: Node.js 22.13 or newer.

```bash
npm ci
npm run dev
npm run lint
npm test
```

Copy `.env.example` to `.env.local` only if testing the optional model path:

```text
OPENAI_API_KEY=your_key_in_your_secret_manager
OPENAI_ADVOCACY_ENABLED=true
```

Never commit the key. Set `OPENAI_ADVOCACY_ENABLED=false` to force the offline drafting path.

## Judging walkthrough

1. Open the home page and inspect the evidence labels and 85-million-pound scale translation.
2. Follow the incident timeline and agency routes.
3. In **Advocacy Draft Builder**, enter synthetic observations, confirm the privacy boundary, and create a review copy.
4. In **Private Evidence Locker**, add a synthetic observation, export the JSON receipt, and remove the entry.
5. Review the comparison cases, community demands, founder position, and source ledger.

See [docs/CONTEST_SUBMISSION.md](docs/CONTEST_SUBMISSION.md) for the submission copy and demo script, [docs/SOURCE_LEDGER.md](docs/SOURCE_LEDGER.md) for claim provenance, and [docs/PRIVACY.md](docs/PRIVACY.md) for the data-flow boundary.

## License

Copyright © 2026 Faith Cheltenham.

The repository is licensed under the **GNU Affero General Public License v3.0 or later** (`AGPL-3.0-or-later`). Faith retains the copyright. Community members may run, study, modify, share, and charge for the software under the license terms; anyone who operates a modified version over a network must offer its corresponding source to those users.

Organizations that need proprietary use, private modifications, embedding, or support without the AGPL obligations may request a separate paid commercial license. See [COMMERCIAL-LICENSING.md](COMMERCIAL-LICENSING.md). No license grants an endorsement or transfers ownership of the Black Boyle Heights identity or Faith Cheltenham's name.
