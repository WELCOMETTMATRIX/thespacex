import { createFileRoute } from "@tanstack/react-router";
import { GalleryCanvas } from "@/components/gallery/GalleryCanvas";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "THE SPACE — 3D NFT Gallery, Walk Through OpenSea Collections" },
      {
        name: "description",
        content:
          "Step inside an endless white-museum metaverse where live OpenSea collections hang on the walls. Walk, look and inspect any NFT in 3D.",
      },
      {
        property: "og:title",
        content: "THE SPACE — 3D NFT Gallery, Walk Through OpenSea Collections",
      },
      {
        property: "og:description",
        content:
          "An infinite 3D museum of live OpenSea NFT collections. Explore with WASD, inspect any piece, open it on OpenSea.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: GalleryCanvas,
});
