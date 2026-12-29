import { z } from "zod";

export const MEMEXCORP = {
  name: "MEMEXCORP",
  slug: "memexcorp",
  chain: "polygon",
  chainId: 137,
  contract: "0xa41992Ad661E48C06931493e94f25816C3f1b4dD",
  standard: "erc1155",
  openseaUrl: "https://opensea.io/collection/memexcorp",
} as const;

export const memexcorpInput = z
  .object({
    cursor: z.string().min(1).max(2048).nullable().optional(),
    limit: z.number().int().min(1).max(50).default(20),
  })
  .strict();

export function isMemexcorp(query: string) {
  const normalized = query.trim().toLowerCase();
  return (
    normalized === MEMEXCORP.slug ||
    normalized === MEMEXCORP.contract.toLowerCase() ||
    normalized === MEMEXCORP.openseaUrl
  );
}

export function memexcorpNftsPath(limit: number, cursor?: string | null) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("next", cursor);
  return `/chain/${MEMEXCORP.chain}/contract/${MEMEXCORP.contract.toLowerCase()}/nfts?${params}`;
}

export function memexcorpTokenUrl(tokenId: string) {
  return `https://opensea.io/assets/${MEMEXCORP.chain}/${MEMEXCORP.contract.toLowerCase()}/${encodeURIComponent(tokenId)}`;
}
