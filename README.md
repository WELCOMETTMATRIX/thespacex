# THE SPACE

CREATE A 3D NFT GALLERY OF OPENSEA AND SHOULD LOAD ALL NFTS IN A INFINITY REMEBER SHOUDL BE PRO AND SHOWS ALL NFTS FROM OPENSEA =ADD CONTROLS AND EVERYTHING AND MAKE IT PRO AND USE OPENSEA API

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://thespacex.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/57ef4076-f0bb-478b-9f67-a20370ce88ee).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Deploy on Vercel

This project keeps the Lovable workflow intact and also supports Vercel deployment through the Nitro Vercel preset configured in `vite.config.ts`.

1. Import this GitHub repository into Vercel and keep the project root at the repository root.
2. Set the framework/build settings to the existing Vite scripts: install with `bun install --frozen-lockfile` and build with `bun run build` (or use the equivalent supported Bun commands in project settings).
3. In Vercel Project Settings → Environment Variables, add `OPENSEA_API_KEY` for Preview and Production, then redeploy. Keep this key server-side; do not prefix it with `VITE_` or expose it in client code.

The OpenSea server functions already use `OPENSEA_API_KEY` for requests to OpenSea. Missing keys are reported by the gallery data call, and the app does not require a browser-side API key form. Add or rotate the secret through Vercel's Environment Variables form so it is not stored in the repository.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
