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
};

export type Room = {
  slug: string;
  name: string;
  description: string;
  bannerImage: string;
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
