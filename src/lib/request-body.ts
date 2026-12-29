export const MAX_JSON_REQUEST_BYTES = 8_192;

export type BoundedReadResult =
  { ok: true; text: string } | { ok: false; reason: "too-large" | "unreadable" };

/**
 * Reads a request body while enforcing a hard byte limit on the stream itself,
 * so a missing or lying Content-Length cannot force a large allocation.
 */
export async function readBoundedText(
  request: Request,
  maxBytes = MAX_JSON_REQUEST_BYTES,
): Promise<BoundedReadResult> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    await request.body?.cancel().catch(() => {});
    return { ok: false, reason: "too-large" };
  }
  if (!request.body) return { ok: true, text: "" };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value?.byteLength) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        return { ok: false, reason: "too-large" };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, reason: "unreadable" };
  }

  const buffer = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(buffer) };
}
