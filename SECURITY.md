# Security Policy

## Reporting a vulnerability

Please report security issues privately — do not open a public GitHub issue for an unresolved vulnerability. Use GitHub's private vulnerability reporting ("Report a vulnerability" under the repository's Security tab) or contact the maintainer of this repository directly.

Include the affected route or file, reproduction steps, and impact. We aim to acknowledge reports within a few days and to ship a fix or mitigation as soon as practical.

## Secret handling

- `OPENSEA_API_KEY` is a server-only secret. It is read through `process.env` inside server functions and server routes only and must never be referenced from client code, prefixed with `VITE_`, or committed.
- `SUPABASE_SERVICE_ROLE_KEY` (if ever used) is server-only as well and is only read in `src/integrations/supabase/client.server.ts`, which must never be imported from a client component.
- Public OpenSea-backed endpoints are rate limited per client IP and reject oversized request bodies with a hard streaming byte cap.
- Real credentials belong in environment variables of the hosting platform (for example Vercel Project Settings → Environment Variables) or in a local, untracked `.env` file.
- `.env` and `.env.*` are gitignored; only `.env.example` with empty placeholders is version-controlled.
- If a key is ever exposed (a commit, a screenshot, a log), rotate it immediately in the provider's dashboard.

## Public endpoints

The app exposes read-only endpoints only: the gallery data server functions and `POST /api/public/memexcorp` (fixed contract, bounded pagination, no wallet or purchase access). There is no authentication, payment, or write path to protect.
