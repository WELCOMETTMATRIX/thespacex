import { describe, expect, test } from "vitest";
import { readBoundedText } from "./request-body";

function streamedRequest(chunks: string[], headers: Record<string, string> = {}) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  const init = { method: "POST", body: stream, duplex: "half", headers } as unknown as RequestInit;
  return new Request("https://example.test/api", init);
}

describe("readBoundedText", () => {
  test("reads a small body", async () => {
    const result = await readBoundedText(streamedRequest(['{"limit":5}']), 64);
    expect(result).toEqual({ ok: true, text: '{"limit":5}' });
  });

  test("rejects a declared Content-Length above the limit", async () => {
    const result = await readBoundedText(
      streamedRequest(["small"], { "content-length": "9000" }),
      64,
    );
    expect(result).toEqual({ ok: false, reason: "too-large" });
  });

  test("enforces the byte limit on the stream when Content-Length is absent", async () => {
    const result = await readBoundedText(streamedRequest(["a".repeat(40), "b".repeat(40)]), 64);
    expect(result).toEqual({ ok: false, reason: "too-large" });
  });

  test("counts bytes, not characters", async () => {
    const result = await readBoundedText(streamedRequest(["é".repeat(40)]), 64);
    expect(result).toEqual({ ok: false, reason: "too-large" });
  });

  test("handles an empty body", async () => {
    const request = new Request("https://example.test/api", { method: "POST" });
    expect(await readBoundedText(request, 64)).toEqual({ ok: true, text: "" });
  });
});
