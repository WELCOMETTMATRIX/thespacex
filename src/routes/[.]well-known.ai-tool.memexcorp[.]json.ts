import { createFileRoute } from "@tanstack/react-router";
import { createMemexcorpManifest } from "@/lib/memexcorp-manifest";

export const Route = createFileRoute("/.well-known/ai-tool/memexcorp.json")({
  server: { handlers: {
    GET: () => {
      const creator = process.env["OPENSEA_TOOL_OWNER_ADDRESS"];
      if (!creator) return Response.json({ error: "Tool registration pending owner wallet configuration" }, { status: 503 });
      try { return Response.json(createMemexcorpManifest(creator)); }
      catch { return Response.json({ error: "Tool owner wallet configuration is invalid" }, { status: 503 }); }
    },
  } },
});