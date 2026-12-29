import { MEMEXCORP } from "./memexcorp";

const DEFAULT_SITE_ORIGIN = "https://thespacex.lovable.app";

function resolveSiteOrigin(origin: string | undefined): string {
  if (!origin) return DEFAULT_SITE_ORIGIN;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : DEFAULT_SITE_ORIGIN;
  } catch {
    return DEFAULT_SITE_ORIGIN;
  }
}

export function createMemexcorpManifest(creatorAddress: string, siteOrigin?: string) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(creatorAddress) || /^0x0{40}$/i.test(creatorAddress)) {
    throw new Error("A real tool-owner wallet address is required");
  }
  return {
    type: "https://ercs.ethereum.org/ERCS/erc-8257#tool-manifest-v1",
    name: "memexcorp",
    description:
      "Read live MEMEXCORP NFT metadata and paginated token information from OpenSea for its Polygon ERC-1155 contract. Tool registration is on Base; NFTs remain on Polygon.",
    version: "1.0.0",
    endpoint: `${resolveSiteOrigin(siteOrigin)}/api/public/memexcorp`,
    creatorAddress: creatorAddress.toLowerCase(),
    inputs: {
      type: "object",
      properties: {
        cursor: { type: ["string", "null"], maxLength: 2048 },
        limit: { type: "integer", minimum: 1, maximum: 50, default: 20 },
      },
      additionalProperties: false,
    },
    outputs: {
      type: "object",
      properties: {
        collection: { type: "object" },
        nfts: { type: "array", items: { type: "object" } },
        next: { type: ["string", "null"] },
        fetchedAt: { type: "string" },
      },
      required: ["collection", "nfts", "next", "fetchedAt"],
    },
    "io.memexcorp.nft": MEMEXCORP,
    "io.memexcorp.registrationChainId": 8453,
  };
}
