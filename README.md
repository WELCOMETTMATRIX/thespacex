# 🌌 THE SPACE
### Infinite 3D NFT Gallery • OpenSea Integration • Digital Art Exploration

**Enter the museum. Discover digital art. Explore the NFT universe.**

[![THE SPACE](https://img.shields.io/badge/THE%20SPACE-NFT%20UNIVERSE-7957FF)](https://v0-thespacex.vercel.app/)
[![Platform](https://img.shields.io/badge/Platform-3D%20NFT%20Gallery-00BFFF)](https://v0-thespacex.vercel.app/)
[![Integration](https://img.shields.io/badge/Integration-OpenSea-2081E2)](https://opensea.io/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

🌐 **Live Platform:** https://v0-thespacex.vercel.app/

🚀 **Alternative Deployment:** https://thespacex.lovable.app/

---

# 🌠 ABOUT THE SPACE

**THE SPACE** is an immersive 3D NFT gallery designed to transform how people discover, explore, and interact with digital collectibles.

Instead of browsing traditional NFT marketplaces through static lists and thumbnails, visitors enter an infinite virtual museum where digital artwork is displayed throughout procedurally generated exhibition spaces.

Powered by live OpenSea collection data, THE SPACE brings NFT discovery, artwork inspection, market information, and interactive 3D exploration into one environment.

Every gallery wall becomes an opportunity to discover something new.

---

# 🎯 PROJECT OBJECTIVES

- Transform traditional NFT browsing into an immersive 3D experience.
- Connect directly with OpenSea collection data.
- Make NFT discovery more interactive and accessible.
- Display real-time available NFT pricing information.
- Provide artwork inspection and price-history visualization.
- Build an expandable digital exhibition environment.
- Support exploration across desktop and mobile devices.
- Connect independent NFT projects and collections to a shared gallery experience.

---

# 🖼️ CORE PLATFORM FEATURES

## 1. INFINITE 3D MUSEUM

Explore a procedurally generated digital museum with continuously expanding exhibition wings.

- Interactive 3D environments.
- White-cube museum architecture.
- NFT artwork displayed throughout the gallery.
- Dynamically streamed exhibition sections.
- First-person exploration.

## 2. NFT EXPLORER

Discover NFT collections through OpenSea integration.

- Search collections using OpenSea slugs.
- Search using supported collection URLs.
- MEMEXCORP collection and contract-address lookup.
- Retrieve NFT metadata.
- Explore individual digital artworks.

## 3. NFT INSPECTION SYSTEM

Get closer to individual digital collectibles.

- Detailed artwork inspection.
- Collection information.
- NFT metadata.
- Available listing information.
- Floor-price information.
- Best listing price.
- Price-trend visualization.

## 4. LIVE MARKET DATA

Explore available NFT market information through OpenSea API v2.

The gallery displays supported market information, including:

- Collection floor prices.
- Best listing prices.
- NFT pricing information.
- Historical price trends where data is available.

Market information depends on OpenSea API availability and collection coverage.

## 5. FIRST-PERSON NAVIGATION

Walk through the digital museum using interactive controls.

**Desktop controls:**

| Control | Action |
|---|---|
| WASD | Move around |
| Arrow keys | Navigate |
| Mouse | Look around |
| Shift | Sprint |
| E | Inspect artwork |
| Click | Inspect artwork |
| ESC | Return to entrance |

**Mobile:**

- Touch joysticks.
- Mobile-friendly navigation.
- Interactive artwork inspection.

## 6. MEMEXCORP INTEGRATION

THE SPACE includes dedicated MEMEXCORP NFT collection support.

The integration provides:

- Collection identification.
- Polygon contract lookup.
- NFT metadata retrieval.
- OpenSea collection information.
- Public read-only JSON endpoint.
- AI tool manifest infrastructure.

Documentation: [`docs/memexcorp-tool.md`](docs/memexcorp-tool.md)

---

# 🏗️ PLATFORM ARCHITECTURE

THE SPACE combines modern web technologies with real-time NFT data and interactive 3D rendering.

```text
THE SPACE
│
├── 3D MUSEUM ENGINE
│   ├── Procedural Museum Generation
│   ├── Exhibition Wings
│   ├── NFT Artwork Placement
│   └── Interactive Environments
│
├── PLAYER SYSTEM
│   ├── First-Person Movement
│   ├── Mouse Navigation
│   ├── Sprint Controls
│   └── Mobile Touch Controls
│
├── NFT EXPLORER
│   ├── Collection Search
│   ├── NFT Metadata
│   ├── Artwork Inspection
│   └── Collection Information
│
├── OPENSEA INTEGRATION
│   ├── OpenSea API v2
│   ├── Floor Prices
│   ├── Best Listings
│   └── Price Information
│
├── MARKET VISUALIZATION
│   ├── NFT Price Charts
│   ├── Historical Trends
│   └── Listing Information
│
├── MEMEXCORP INTEGRATION
│   ├── Polygon Collection Lookup
│   ├── Public NFT Endpoint
│   └── AI Tool Manifest
│
└── PLATFORM INFRASTRUCTURE
    ├── TanStack Start
    ├── Vite
    ├── Server Functions
    └── Vercel Deployment
```

---

# ⚙️ TECHNOLOGY STACK

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| TanStack Start | Full-stack application |
| TanStack Router | Application routing |
| TanStack Query | Data management |
| React Three Fiber | 3D rendering |
| Three.js | 3D graphics engine |
| Drei | 3D utilities |
| Tailwind CSS v4 | Styling |
| shadcn/ui | Interface components |
| Vite | Development and build |
| Nitro | Server deployment |
| OpenSea API v2 | NFT data integration |
| Zod | Input validation |
| Supabase | Optional session integration |

---

# 🚀 GETTING STARTED

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/thespacex.git
cd thespacex
```

Install dependencies:

```bash
bun install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure your OpenSea API key.

Start the development server:

```bash
bun run dev
```

The development server runs at:

```text
http://localhost:8080
```

---

# 🔑 ENVIRONMENT CONFIGURATION

THE SPACE uses server-side OpenSea integration.

| Variable | Required | Purpose |
|---|---|---|
| `OPENSEA_API_KEY` | Yes | OpenSea API v2 access |
| `VITE_SUPABASE_URL` | Optional | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Optional | Browser publishable key |
| `VITE_SUPABASE_PROJECT_ID` | Optional | Supabase project ID |
| `SUPABASE_URL` | Optional | Server Supabase URL |
| `SUPABASE_PUBLISHABLE_KEY` | Optional | Server publishable key |
| `SUPABASE_PROJECT_ID` | Optional | Server project ID |
| `OPENSEA_TOOL_OWNER_ADDRESS` | Optional | Public Base owner wallet |
| `PUBLIC_SITE_URL` | Optional | Public application origin |

**Important:** Never expose `OPENSEA_API_KEY` through client-side code or a `VITE_` variable.

Supabase is optional. The gallery can operate without Supabase session integration.

---

# 📦 AVAILABLE SCRIPTS

| Command | Description |
|---|---|
| `bun run dev` | Start development server |
| `bun run build` | Create production build |
| `bun run build:dev` | Development-mode build |
| `bun run preview` | Preview production build |
| `bun run lint` | Run ESLint |
| `bun run format` | Format project files |

---

# ☁️ DEPLOYMENT

THE SPACE supports deployment through Vercel.

### Vercel deployment

1. Import the GitHub repository into Vercel.
2. Set the project root to the repository root.
3. Configure Bun as the package manager.
4. Use `bun install --frozen-lockfile` for installation.
5. Use `bun run build` for production builds.
6. Add `OPENSEA_API_KEY` to server environment variables.
7. Configure optional Supabase variables if session support is needed.
8. Deploy and verify the production application.

**Live deployment:**

https://v0-thespacex.vercel.app/

---

# 🔐 SECURITY

THE SPACE follows server-side integration practices to protect application infrastructure.

- OpenSea API requests are performed through server functions and server routes.
- API credentials are intended to remain server-side.
- Server-function inputs are validated using Zod.
- Upstream API paths use controlled URL construction.
- NFT image and external link protocols are validated before rendering.
- The MEMEXCORP public endpoint is read-only.
- The public endpoint supports bounded pagination.
- Supabase service-role credentials must never be exposed to browser code.
- Environment files are excluded through Git ignore rules.

Rate limiting and request-size protections should be verified against the deployed source version before being described as production guarantees.

Security reporting: [`SECURITY.md`](SECURITY.md)

---

# 🗺️ DEVELOPMENT ROADMAP

THE SPACE is designed to grow as an expandable digital NFT environment.

- [x] Interactive 3D museum.
- [x] Procedural exhibition generation.
- [x] First-person navigation.
- [x] Mobile touch controls.
- [x] OpenSea API v2 integration.
- [x] NFT collection search.
- [x] Artwork inspection.
- [x] NFT price information.
- [x] Price-trend visualization.
- [x] MEMEXCORP collection integration.
- [x] Public read-only MEMEXCORP endpoint.
- [x] AI tool manifest infrastructure.
- [ ] Complete Base tool registration.
- [ ] Expand supported NFT integrations.
- [ ] Expand exhibition customization.
- [ ] Introduce additional interactive museum experiences.

---

# 🤝 CONTRIBUTING

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your modifications.
5. Submit a pull request.

Help expand the possibilities of immersive digital art exploration.

---

# 📜 LICENSE

THE SPACE is released under the MIT License.

See [`LICENSE`](LICENSE) for details.

---

# 🌌 EXPLORE THE SPACE

**Enter a new dimension of NFT discovery.**

🌐 **Live Platform:** https://v0-thespacex.vercel.app/

🚀 **Alternative Deployment:** https://thespacex.lovable.app/

**THE SPACE — Where Digital Art Meets Infinite Exploration.**
