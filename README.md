# THE SPACE

An infinite 3D NFT gallery you can walk through. Live OpenSea collections hang on the walls of a white-cube museum, and every piece can be inspected up close with live pricing and a price-history chart.

**Live app**: https://thespacex.lovable.app · https://v0-thespacex.vercel.app

## Features

- Endless procedurally generated museum wings, streamed in pages as you walk
- First-person controls: WASD / arrow keys to walk, mouse to look, Shift to sprint, E or click to inspect, Esc to return to the entrance
- Touch joysticks on mobile
- Collection search by OpenSea slug (also accepts the MEMEXCORP contract address or collection URL)
- Floor price, best listing price and a price-trend chart per piece
- Public, read-only JSON endpoint for MEMEXCORP NFTs: [`docs/memexcorp-tool.md`](docs/memexcorp-tool.md)

## Tech stack

- [TanStack Start](https://tanstack.com/start) + [TanStack Router](https://tanstack.com/router) + [TanStack Query](https://tanstack.com/query)
- [React Three Fiber](https://r3f.docs.pmnd.rs/) / [three.js](https://threejs.org/) / [drei](https://drei.docs.pmnd.rs/)
- [Tailwind CSS v4](https://tailwindcss.com/) and [shadcn/ui](https://ui.shadcn.com/)
- [Vite](https://vite.dev/) with the Nitro Vercel preset
- [OpenSea API v2](https://docs.opensea.io/)
- [Zod](https://zod.dev/) for input validation

## Getting started

```sh
bun install
cp .env.example .env   # then fill in OPENSEA_API_KEY
bun run dev
```

The dev server listens on http://localhost:8080.

### Environment variables

| Variable                                                                         | Required | Exposure              | Purpose                                                                          |
| -------------------------------------------------------------------------------- | -------- | --------------------- | -------------------------------------------------------------------------------- |
| `OPENSEA_API_KEY`                                                                | yes      | **server only**       | OpenSea API v2 key used by the gallery server functions and the public API route |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` | no       | browser               | Publishable Supabase config; only used to attach a session when one exists       |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_ID`                | no       | server                | Matching server-side publishable Supabase config                                 |
| `OPENSEA_TOOL_OWNER_ADDRESS`                                                     | no       | server (public value) | Public Base wallet that owns the MEMEXCORP AI tool manifest                      |
| `PUBLIC_SITE_URL`                                                                | no       | server                | Public origin for the manifest endpoint; defaults to the request origin          |

Notes:

- Get an OpenSea key at https://docs.opensea.io/reference/api-keys.
- `OPENSEA_API_KEY` is read only via `process.env` inside server functions and server routes. Never rename it with a `VITE_` prefix or reference it from a client component — Vite inlines `VITE_*` variables into the browser bundle.
- The gallery runs without Supabase. If Supabase is not configured, the app simply skips session attachment.
- `.env` and `.env.*` are gitignored. Only `.env.example` (with empty placeholders) is committed.

## Scripts

| Command             | Description                             |
| ------------------- | --------------------------------------- |
| `bun run dev`       | Start the Vite dev server on port 8080  |
| `bun run build`     | Production build (Nitro, Vercel preset) |
| `bun run preview`   | Preview the production build            |
| `bun run test`      | Unit tests (Vitest)                     |
| `bun run typecheck` | TypeScript check (`tsc --noEmit`)       |
| `bun run lint`      | ESLint (includes Prettier)              |
| `bun run format`    | Prettier                                |

## Deploy on Vercel

1. Import this repository into Vercel with the project root at the repository root.
2. Keep the existing Vite scripts: install with `bun install --frozen-lockfile`, build with `bun run build`.
3. Add `OPENSEA_API_KEY` as a server environment variable for Preview and Production, then redeploy. Add the optional Supabase variables only if you want session support.

## Project layout

```
src/
  components/gallery/   Three.js scene, player controller, HUD, price chart
  lib/                  OpenSea server functions, MEMEXCORP helpers, shared types
  integrations/supabase/ Publishable Supabase client (optional)
  routes/               TanStack Start routes, including the public API and AI tool manifest
  server.ts             SSR error-handling entry
docs/                   API and tool-registration notes
```

## Security

- All OpenSea requests happen on the server; the API key never reaches the browser.
- Server-function inputs are validated with Zod and upstream URLs are constructed from a fixed base plus `encodeURIComponent`-escaped segments. Upstream NFT images and links are re-validated to `https:` before rendering.
- The public MEMEXCORP endpoint is read-only, accepts a bounded `limit` (1–50), enforces an 8 KB streaming body limit (rejecting oversized request bodies with `413` even when `Content-Length` is absent), and uses a strict JSON schema.
- Rate limiting by client IP (fixed window, in-memory per server instance): gallery page loads 60/min, collection search 20/min, public MEMEXCORP API 30/min (returns `429` with `Retry-After`). Serverless instances do not share limiter state, so treat this as a per-instance guard rather than a global quota; fronts on Vercel already distribute across instances.
- Supabase service-role credentials are never imported by client code; the app only reads the publishable key in the browser.
- Please report vulnerabilities according to [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE)
