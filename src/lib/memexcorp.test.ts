import { describe, expect, test } from "vitest";
import {
  MEMEXCORP,
  isMemexcorp,
  memexcorpInput,
  memexcorpNftsPath,
  memexcorpTokenUrl,
} from "./memexcorp";
import { createMemexcorpManifest } from "./memexcorp-manifest";
import { validateManifest } from "@opensea/tool-sdk";

describe("MEMEXCORP identity", () => {
  test("uses the supplied Polygon contract", () => {
    expect(MEMEXCORP.contract).toBe("0xa41992Ad661E48C06931493e94f25816C3f1b4dD");
    expect(MEMEXCORP.chainId).toBe(137);
    expect(memexcorpNftsPath(20)).toBe(
      "/chain/polygon/contract/0xa41992ad661e48c06931493e94f25816c3f1b4dd/nfts?limit=20",
    );
    expect(memexcorpTokenUrl("117")).toBe(
      "https://opensea.io/assets/polygon/0xa41992ad661e48c06931493e94f25816c3f1b4dd/117",
    );
  });
  test("resolves the brand or contract without hijacking other collections", () => {
    expect(isMemexcorp(" MEMEXCORP ")).toBe(true);
    expect(isMemexcorp(MEMEXCORP.contract)).toBe(true);
    expect(isMemexcorp("cryptopunks")).toBe(false);
  });
  test("keeps NFT network separate from Base tool registration", () => {
    const manifest = createMemexcorpManifest("0x1234567890abcdef1234567890abcdef12345678");
    expect(manifest["io.memexcorp.registrationChainId"]).toBe(8453);
    expect(manifest["io.memexcorp.nft"].chainId).toBe(137);
    expect(validateManifest(manifest).success).toBe(true);
  });
  test("requires a real owner wallet", () => {
    expect(() => createMemexcorpManifest("0x0000000000000000000000000000000000000000")).toThrow();
  });
  test("points the manifest endpoint at the current deployment origin", () => {
    const manifest = createMemexcorpManifest(
      "0x1234567890abcdef1234567890abcdef12345678",
      "https://v0-thespacex.vercel.app/some/path",
    );
    expect(manifest.endpoint).toBe("https://v0-thespacex.vercel.app/api/public/memexcorp");
    expect(
      createMemexcorpManifest("0x1234567890abcdef1234567890abcdef12345678", "javascript:alert(1)")
        .endpoint,
    ).toBe("https://thespacex.lovable.app/api/public/memexcorp");
  });
  test("bounds requests and preserves pagination cursors", () => {
    expect(memexcorpInput.safeParse({ limit: 51 }).success).toBe(false);
    expect(memexcorpInput.safeParse({ limit: 0 }).success).toBe(false);
    expect(memexcorpNftsPath(2, "a+b/c")).toContain("next=a%2Bb%2Fc");
  });
});
