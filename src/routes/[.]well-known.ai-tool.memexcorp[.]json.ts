import { createFileRoute } from "@tanstack/react-router";
import { createMemexcorpManifest } from "@/lib/memexcorp-manifest";

export const Route = createFileRoute("/.well-known/ai-tool/memexcorp.json")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const creator = process.env["OPENSEA_TOOL_OWNER_ADDRESS"];
        if (!creator)
          return Response.json(
            { error: "Tool registration pending owner wallet configuration" },
            { status: 503 },
          );
        const siteOrigin = process.env["PUBLIC_SITE_URL"] ?? new URL(request.url).origin;
        try {
          return Response.json(createMemexcorpManifest(creator, siteOrigin));
        } catch {
          return Response.json(
            { error: "Tool owner wallet configuration is invalid" },
            { status: 503 },
          );
        }
      },
    },
  },
});
