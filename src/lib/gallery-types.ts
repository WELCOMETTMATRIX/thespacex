export type PricePoint = { label: string; value: number };

export type Artwork = {
  id: string;
  name: string;
  image: string;
  collection: string;
  collectionName: string;
  contract: string;
  tokenId: string;
  openseaUrl: string;
  description: string;
  /** Listing price in ETH, falls back to the collection floor. */
  price: number | null;
  currency: string;
  /** true when price comes from an active listing rather than the floor */
  listed: boolean;
  /** price trend points used for the sparkline chart */
  history: PricePoint[];
};

export type Room = {
  slug: string;
  name: string;
  description: string;
  bannerImage: string;
  floorPrice: number | null;
  history: PricePoint[];
  artworks: Artwork[];
};

export type GalleryPage = {
  rooms: Room[];
  next: string | null;
  error?: string;
};

export const ROOM_DEPTH = 18;
export const HALL_HALF_WIDTH = 6;
export const PER_WALL = 4;
