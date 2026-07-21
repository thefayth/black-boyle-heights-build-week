# Build and launch receipt

Recorded July 21, 2026.

## Public surface

- Production site: https://black-boyle-heights.indigo-iris-5804.chatgpt.site
- Access policy: public; verified without a sign-in wall
- Source repository: https://github.com/thefayth/black-boyle-heights-build-week — public, `AGPL-3.0-or-later`, with a separate commercial-license path
- Public demo: https://youtu.be/eQC3RsbYLhg — 2:44 on the existing XXYYZZ Society Team channel; YouTube copyright checks completed with no issues
- Public contact and press route: https://thefayth.net/
- Primary Build Week Codex session: `019f72db-546c-7372-9d54-767029d8564f`

## Validation

- `npm run lint`: passed
- `npm test`: passed, including production build and three server tests
- Public HTTP check: 200 with the expected Black Boyle Heights title and hero
- Browser checks: desktop visual render, Draft Builder fallback, local evidence save/export controls, and evidence removal
- Secret scan: no committed credential value; `.env*` remains ignored except the empty `.env.example`
- Production dependency audit: no high or critical findings; one moderate PostCSS advisory is nested in the current Next package and has no non-breaking package fix reported by npm

## Privacy and model status

- No accounts, analytics, database, D1, R2, document uploads, or automatic agency submissions
- Evidence Locker uses browser `localStorage` and can be exported or removed by the resident
- The GPT-5.6 Responses path is implemented with strict structured output, `store: false`, low reasoning, and a one-way safety identifier
- The existing OpenAI API key reached the API but returned `insufficient_quota`; the production site therefore ships in deterministic fallback mode until quota is restored and the secret is configured in Sites

## Artifact hashes

- Launch/Open Graph image SHA-256: `B2253D4106C8865BEFB2593DF69453AE5E85E875D56F042F5ED68C83D5F55D8A`
- Public Sites v2 package SHA-256: `D0930D5299E913B322D545DB70CA0964D34BD77162DE6F04CFCD5DAB3848B219`
- 2:44 YouTube demo MP4 SHA-256: `7466DE8103CEEC67F3CD70CFABC817E1C7309F5E420A7D87830342083B76B1DF`

## External-gate status

- Completed: uploaded the prepared MP4 to the existing XXYYZZ Society Team channel and published it publicly
- Completed: recorded the public YouTube URL in the submission packet
- Completed: added the standard GNU AGPL v3 text, documented commercial licensing, and authorized public repository visibility
- Remaining: complete the Devpost submission before 5:00 PM Pacific Time on July 21, 2026
