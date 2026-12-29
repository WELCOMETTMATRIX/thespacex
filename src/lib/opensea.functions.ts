import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Artwork, GalleryPage, PricePoint, Room } from "./gallery-types";
import { PER_WALL } from "./gallery-types";
import { MEMEXCORP, isMemexcorp, memexcorpNftsPath, memexcorpTokenUrl } from "./memexcorp";
import { RATE_LIMIT_RULES } from "./rate-limit";
import { enforceServerFnRateLimit } from "./rate-limit.server";

const API = "https://api.opensea.io/api/v2";
const ROOMS_PER_PAGE = 4;
const NFTS_PER_ROOM = PER_WALL * 2;
const UPSTREAM_TIMEOUT_MS = 20_000;
const MISSING_KEY_ERROR = "OpenSea is not configured — set OPENSEA_API_KEY on the server.";
const UNAVAILABLE_ERROR = "OpenSea is temporarily unavailable — try again shortly.";

/** Only https URLs from upstream metadata may reach the DOM or the texture loader. */
function safeHttpsUrl(value: string | undefined | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function resolveTokenUrl(
  collection: string,
  contract: string,
  tokenId: string,
  upstreamUrl?: string,
): string {
  const fallback = isMemexcorp(collection)
    ? memexcorpTokenUrl(tokenId)
    : `https://opensea.io/assets/ethereum/${encodeURIComponent(contract)}/${encodeURIComponent(tokenId)}`;
  const safe = safeHttpsUrl(upstreamUrl);
  if (!safe) return fallback;
  return new URL(safe).hostname.endsWith("opensea.io") ? safe : fallback;
}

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

type RawListing = {
  price?: { current?: { currency?: string; decimals?: number; value?: string } };
  protocol_data?: {
    parameters?: { offer?: { identifierOrCriteria?: string }[] };
  };
};

type Stats = {
  floor: number | null;
  symbol: string;
  history: PricePoint[];
};

async function osFetch(path: string, key: string) {
  const res = await fetch(`${API}${path}`, {
    headers: { accept: "application/json", "x-api-key": key },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`OpenSea ${res.status}`);
  return res.json() as Promise<Record<string, unknown>>;
}

/** Collection floor price plus a short price-trend series for the chart. */
async function getStats(slug: string, key: string): Promise<Stats> {
  try {
    const res = await osFetch(`/collections/${encodeURIComponent(slug)}/stats`, key);
    const total = (res["total"] ?? {}) as { floor_price?: number; floor_price_symbol?: string };
    const intervals = (res["intervals"] ?? []) as {
      interval?: string;
      average_price?: number;
    }[];
    const pick = (name: string) =>
      intervals.find((i) => i.interval === name)?.average_price ?? null;

    const floor = typeof total.floor_price === "number" ? total.floor_price : null;
    const raw: PricePoint[] = [
      { label: "30d", value: pick("thirty_day") ?? 0 },
      { label: "7d", value: pick("seven_day") ?? 0 },
      { label: "24h", value: pick("one_day") ?? 0 },
      { label: "Floor", value: floor ?? 0 },
    ];
    const history = raw.filter((p) => Number.isFinite(p.value) && p.value > 0);
    return { floor, symbol: total.floor_price_symbol || "ETH", history };
  } catch {
    return { floor: null, symbol: "ETH", history: [] };
  }
}

/** Best active listing per token id, in ETH. */
async function getListings(slug: string, key: string): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  try {
    const res = await osFetch(
      `/listings/collection/${encodeURIComponent(slug)}/best?limit=50`,
      key,
    );
    for (const l of (res["listings"] as RawListing[]) ?? []) {
      const cur = l.price?.current;
      const id = l.protocol_data?.parameters?.offer?.[0]?.identifierOrCriteria;
      if (!cur?.value || !id) continue;
      const value = Number(cur.value) / 10 ** (cur.decimals ?? 18);
      if (!Number.isFinite(value) || value <= 0) continue;
      const prev = map.get(id);
      if (prev === undefined || value < prev) map.set(id, value);
    }
  } catch {
    /* listings are optional */
  }
  return map;
}

function scaleHistory(history: PricePoint[], price: number | null, floor: number | null) {
  if (history.length === 0) return [];
  if (!price || !floor || floor <= 0) return history;
  const ratio = price / floor;
  return history.map((p) => ({ label: p.label, value: p.value * ratio }));
}

function toArtworks(
  nfts: RawNft[],
  collection: RawCollection,
  stats: Stats,
  listings: Map<string, number>,
): Artwork[] {
  return nfts
    .slice(0, NFTS_PER_ROOM)
    .map((n): Artwork | null => {
      const rawImage = n.display_image_url || n.image_url || "";
      if (rawImage.endsWith(".mp4")) return null;
      const image = safeHttpsUrl(rawImage);
      if (!image) return null;

      const listed = listings.get(n.identifier);
      const price = listed ?? stats.floor;
      return {
        id: `${n.contract}-${n.identifier}`,
        name: n.name || `#${n.identifier}`,
        image,
        collection: collection.collection,
        collectionName: collection.name || collection.collection,
        contract: n.contract,
        tokenId: n.identifier,
        openseaUrl: resolveTokenUrl(collection.collection, n.contract, n.identifier, n.opensea_url),
        description:
          (isMemexcorp(collection.collection) ? "MEMEXCORP · Polygon · ERC-1155. " : "") +
          (n.description || collection.description || ""),
        price: price ?? null,
        currency: stats.symbol,
        listed: listed !== undefined,
        history: scaleHistory(stats.history, price ?? null, stats.floor),
      };
    })
    .filter((a): a is Artwork => a !== null);
}

async function buildRoom(c: RawCollection, key: string): Promise<Room | null> {
  const [res, stats, listings] = await Promise.all([
    osFetch(
      isMemexcorp(c.collection)
        ? memexcorpNftsPath(30)
        : `/collection/${encodeURIComponent(c.collection)}/nfts?limit=30`,
      key,
    ),
    getStats(c.collection, key),
    getListings(c.collection, key),
  ]);
  const artworks = toArtworks((res["nfts"] as RawNft[]) ?? [], c, stats, listings);
  if (artworks.length === 0) return null;
  return {
    slug: c.collection,
    name: c.name || c.collection,
    description: c.description || "",
    bannerImage: safeHttpsUrl(c.banner_image_url) ?? safeHttpsUrl(c.image_url) ?? "",
    floorPrice: stats.floor,
    history: stats.history,
    artworks,
  };
}

/** Loads the next batch of collections, each becoming a room of the museum. */
export const getGalleryPage = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ cursor: z.string().nullable().optional() }).parse(input ?? {}),
  )
  .handler(async ({ data }): Promise<GalleryPage> => {
    const rate = enforceServerFnRateLimit("gallery-page", RATE_LIMIT_RULES.galleryPage);
    if (!rate.allowed) {
      return {
        rooms: [],
        next: null,
        error: `Too many requests — try again in ${rate.retryAfterSeconds}s.`,
      };
    }

    const key = process.env["OPENSEA_API_KEY"];
    if (!key) return { rooms: [], next: null, error: MISSING_KEY_ERROR };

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
        collections.map(async (c) => {
          try {
            return await buildRoom(c, key);
          } catch {
            return null;
          }
        }),
      );

      return { rooms: rooms.filter((r): r is Room => r !== null), next };
    } catch (e) {
      console.error("[opensea] gallery page failed:", e);
      return { rooms: [], next: null, error: UNAVAILABLE_ERROR };
    }
  });

/** Loads one specific collection as a room (used by the search control). */
export const getCollectionRoom = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        slug: z
          .string()
          .trim()
          .min(1)
          .max(200)
          .refine((value) =>
            [...value].every((char) => {
              const code = char.codePointAt(0) ?? 0;
              return code > 0x1f && code !== 0x7f;
            }),
          ),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<GalleryPage> => {
    const rate = enforceServerFnRateLimit("collection-search", RATE_LIMIT_RULES.collectionSearch);
    if (!rate.allowed) {
      return {
        rooms: [],
        next: null,
        error: `Too many requests — try again in ${rate.retryAfterSeconds}s.`,
      };
    }

    const key = process.env["OPENSEA_API_KEY"];
    if (!key) return { rooms: [], next: null, error: MISSING_KEY_ERROR };
    try {
      const slug = isMemexcorp(data.slug) ? MEMEXCORP.slug : data.slug.trim().toLowerCase();
      const c = (await osFetch(`/collections/${encodeURIComponent(slug)}`, key)) as RawCollection;
      const room = await buildRoom({ ...c, collection: c.collection || slug }, key);
      if (!room) return { rooms: [], next: null, error: "No artwork found" };
      return { rooms: [room], next: null };
    } catch (e) {
      console.error("[opensea] collection lookup failed:", e);
      return { rooms: [], next: null, error: "Collection not found" };
    }
  });
