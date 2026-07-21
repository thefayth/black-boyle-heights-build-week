# Privacy and safety boundary

Black Boyle Heights is intentionally useful without creating a central repository of vulnerable residents.

## Data flow

| Surface | Where data goes | Persistence | Resident control |
|---|---|---|---|
| Public guide | Browser only | Normal browser cache | Read and leave |
| Evidence Locker | Browser `localStorage` on that device | Until removed or browser storage is cleared | Add, remove, copy, export JSON |
| Draft Builder | Same-origin server route; optional OpenAI Responses request | API request uses `store: false`; route response uses `no-store` | User chooses text, reviews output, copies or downloads |
| Complaints | External agency site or phone line selected by resident | Controlled by that agency | Nothing is auto-submitted by Black Boyle Heights |

## Protective controls

- No login, analytics, database, D1 bucket, R2 bucket, uploads, or background submission.
- No form field for a full name, exact address, child, medical record, password, or legal document.
- Draft API input allowlists, length limits, JSON validation, same-origin rejection, and no-cache responses.
- A random browser session identifier is one-way hashed before it becomes the OpenAI `safety_identifier`.
- Structured output schema and prompt constraints prohibit invented proof, threatening language, and legal or medical advice.
- Deterministic drafting fallback keeps the public tool available without an API key or during model failure.

## Known local-storage boundary

Browser storage is not an encrypted vault. Someone with access to the same device and browser profile may be able to read it. Residents should export what they need, remove entries when appropriate, and use a device profile they control.
