import { MEMEXCORP, memexcorpInput, memexcorpNftsPath, memexcorpTokenUrl } from "./memexcorp";
import { z } from "zod";

const nftSchema = z.object({
  identifier: z.string(),
  contract: z.string(),
  name: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  display_image_url: z.string().nullable().optional(),
  traits: z.array(z.unknown()).optional(),
});

async function readOpenSea(path: string, key: string) {
  const response = await fetch(`https://api.opensea.io/api/v2${path}`, {
    headers: { accept: "application/json", "x-api-key": key },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`OpenSea returned ${response.status}`);
  return response.json();
}

// Public, read-only and fixed to the user's contract. No arbitrary upstream URLs.
export async function readMemexcorp(input: unknown, key: string) {
  const { limit, cursor } = memexcorpInput.parse(input);
  const [rawCollection, rawPage] = await Promise.all([
    readOpenSea(`/collections/${MEMEXCORP.slug}`, key),
    readOpenSea(memexcorpNftsPath(limit, cursor), key),
  ]);
  const collection = z
    .object({
      name: z.string(),
      description: z.string().optional(),
      total_supply: z.number().optional(),
      unique_item_count: z.number().optional(),
      project_url: z.string().optional(),
    })
    .parse(rawCollection);
  const page = z
    .object({ nfts: z.array(nftSchema), next: z.string().nullable().optional() })
    .parse(rawPage);
  return {
    collection: {
      ...MEMEXCORP,
      description: collection.description ?? "",
      descriptionSource: "OpenSea collection metadata (creator supplied)",
      totalSupply: collection.total_supply ?? null,
      uniqueItems: collection.unique_item_count ?? null,
      website: collection.project_url ?? null,
    },
    nfts: page.nfts
      .filter((n) => n.contract.toLowerCase() === MEMEXCORP.contract.toLowerCase())
      .slice(0, limit)
      .map((n) => ({
        tokenId: n.identifier,
        name: n.name || `#${n.identifier}`,
        description: n.description || collection.description || "",
        image: n.display_image_url || n.image_url || null,
        traits: n.traits ?? [],
        openseaUrl: memexcorpTokenUrl(n.identifier),
      })),
    next: page.next ?? null,
    fetchedAt: new Date().toISOString(),
  };
}
