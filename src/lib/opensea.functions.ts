import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Artwork, GalleryPage, Room } from "./gallery-types";
import { PER_WALL } from "./gallery-types";

const API = "https://api.opensea.io/api/v2";
const ROOMS_PER_PAGE = 4;
const NFTS_PER_ROOM = PER_WALL * 2;

type RawCollection = {
  collection: string;
  name?: string;
  description?: string;
  image_url?: string;
  banner_image_url?: string;
};

type RawNft = {
  identifier: string;
  contract: string;
  name?: string;
  description?: string;
  image_url?: string;
  display_image_url?: string;
  opensea_url?: string;
};

async function osFetch(path: string, key: string) {
  const res = await fetch(`${API}${path}`, {
    headers: { accept: "application/json", "x-api-key": key },
  });
  if (!res.ok) throw new Error(`OpenSea ${res.status}`);
  return res.json() as Promise<Record<string, unknown>>;
}

function toArtworks(nfts: RawNft[], collection: RawCollection): Artwork[] {
  return nfts
    .filter((n) => (n.display_image_url || n.image_url) && !(n.image_url ?? "").endsWith(".mp4"))
    .slice(0, NFTS_PER_ROOM)
    .map((n) => ({
      id: `${n.contract}-${n.identifier}`,
      name: n.name || `#${n.identifier}`,
      image: (n.display_image_url || n.image_url) as string,
      collection: collection.collection,
      collectionName: collection.name || collection.collection,
      contract: n.contract,
      tokenId: n.identifier,
      openseaUrl:
        n.opensea_url || `https://opensea.io/assets/ethereum/${n.contract}/${n.identifier}`,
      description: n.description || collection.description || "",
    }));
}

/** Loads the next batch of collections, each becoming a room of the museum. */
export const getGalleryPage = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ cursor: z.string().nullable().optional() }).parse(input ?? {}),
  )
  .handler(async ({ data }): Promise<GalleryPage> => {
    const key = process.env["OPENSEA_API_KEY"];
    if (!key) return { rooms: [], next: null, error: "Missing OpenSea API key" };

    try {
      const params = new URLSearchParams({
        chain: "ethereum",
        order_by: "market_cap",
        limit: String(ROOMS_PER_PAGE),
      });
      if (data.cursor) params.set("next", data.cursor);

      const page = await osFetch(`/collections?${params.toString()}`, key);
      const collections = (page["collections"] as RawCollection[]) ?? [];
      const next = (page["next"] as string | undefined) ?? null;

      const rooms = await Promise.all(
        collections.map(async (c): Promise<Room | null> => {
          try {
            const res = await osFetch(
              `/collection/${encodeURIComponent(c.collection)}/nfts?limit=30`,
              key,
            );
            const artworks = toArtworks((res["nfts"] as RawNft[]) ?? [], c);
            if (artworks.length === 0) return null;
            return {
              slug: c.collection,
              name: c.name || c.collection,
              description: c.description || "",
              bannerImage: c.banner_image_url || c.image_url || "",
              artworks,
            };
          } catch {
            return null;
          }
        }),
      );

      return { rooms: rooms.filter((r): r is Room => r !== null), next };
    } catch (e) {
      return { rooms: [], next: null, error: e instanceof Error ? e.message : "OpenSea error" };
    }
  });

/** Loads one specific collection as a room (used by the search control). */
export const getCollectionRoom = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ slug: z.string().min(1) }).parse(input))
  .handler(async ({ data }): Promise<GalleryPage> => {
    const key = process.env["OPENSEA_API_KEY"];
    if (!key) return { rooms: [], next: null, error: "Missing OpenSea API key" };
    try {
      const slug = data.slug.trim().toLowerCase();
      const c = (await osFetch(`/collections/${encodeURIComponent(slug)}`, key)) as RawCollection;
      const res = await osFetch(`/collection/${encodeURIComponent(slug)}/nfts?limit=30`, key);
      const artworks = toArtworks((res["nfts"] as RawNft[]) ?? [], c);
      if (artworks.length === 0) return { rooms: [], next: null, error: "No artwork found" };
      return {
        rooms: [
          {
            slug,
            name: c.name || slug,
            description: c.description || "",
            bannerImage: c.banner_image_url || c.image_url || "",
            artworks,
          },
        ],
        next: null,
      };
    } catch {
      return { rooms: [], next: null, error: "Collection not found" };
    }
  });
