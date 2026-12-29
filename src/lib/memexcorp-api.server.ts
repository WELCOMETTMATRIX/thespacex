import { memexcorpInput } from "./memexcorp";
import { RATE_LIMIT_RULES } from "./rate-limit";
import { enforceRequestRateLimit } from "./rate-limit.server";
import { MAX_JSON_REQUEST_BYTES, readBoundedText } from "./request-body";

export async function handleMemexcorpRequest(request: Request): Promise<Response> {
  const limit = enforceRequestRateLimit(
    request,
    "public-api:memexcorp",
    RATE_LIMIT_RULES.publicApi,
  );
  if (!limit.allowed) {
    return Response.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const body = await readBoundedText(request, MAX_JSON_REQUEST_BYTES);
  if (!body.ok) {
    return body.reason === "too-large"
      ? Response.json({ error: "Request too large" }, { status: 413 })
      : Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  let input: unknown;
  try {
    input = JSON.parse(body.text);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = memexcorpInput.safeParse(input);
  if (!parsed.success) {
    return Response.json(
      { error: "Use an optional cursor and a limit from 1 to 50" },
      { status: 400 },
    );
  }

  const key = process.env["OPENSEA_API_KEY"];
  if (!key) return Response.json({ error: "OpenSea is not configured" }, { status: 503 });

  try {
    const { readMemexcorp } = await import("./memexcorp.server");
    // Public read-only data: let the CDN absorb repeat lookups to protect the API key quota.
    return Response.json(await readMemexcorp(parsed.data, key), {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch {
    return Response.json(
      { error: "MEMEXCORP information is temporarily unavailable from OpenSea" },
      { status: 502 },
    );
  }
}
