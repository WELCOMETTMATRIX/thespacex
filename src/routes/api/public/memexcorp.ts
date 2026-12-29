import { createFileRoute } from "@tanstack/react-router";
import { memexcorpInput } from "@/lib/memexcorp";

export const Route = createFileRoute("/api/public/memexcorp")({
  server: { handlers: {
    POST: async ({ request }) => {
      if (Number(request.headers.get("content-length")) > 8192) {
        return Response.json({ error: "Request too large" }, { status: 413 });
      }
      let input: unknown;
      try { input = JSON.parse((await request.text()).slice(0, 8193)); }
      catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
      const parsed = memexcorpInput.safeParse(input);
      if (!parsed.success) return Response.json({ error: "Use an optional cursor and a limit from 1 to 50" }, { status: 400 });
      const key = process.env["OPENSEA_API_KEY"];
      if (!key) return Response.json({ error: "OpenSea is not configured" }, { status: 503 });
      try {
        const { readMemexcorp } = await import("@/lib/memexcorp.server");
        // Public read-only data: let the CDN absorb repeat lookups to protect the API key quota.
        return Response.json(await readMemexcorp(parsed.data, key), {
          headers: {
            "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
          },
        });
      } catch {
        return Response.json({ error: "MEMEXCORP information is temporarily unavailable from OpenSea" }, { status: 502 });
      }
    },
  } },
});
