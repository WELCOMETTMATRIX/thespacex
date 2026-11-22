// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Plugin } from "vite";

/**
 * The dev-only devtools plugin injects a `data-tsd-source` prop into every JSX
 * element. React Three Fiber treats unknown props as Three.js object paths and
 * throws on them, which breaks the 3D gallery in dev. Strip the prop from the
 * 3D scene modules only.
 */
function stripSourceTagsFromThreeScene(): Plugin {
  return {
    name: "strip-source-tags-from-three-scene",
    enforce: "post",
    apply: "serve",
    transform(code, id) {
      if (!id.includes("/src/components/gallery/")) return null;
      if (!code.includes("data-tsd-source")) return null;
      return { code: code.replace(/"data-tsd-source":\s*"[^"]*",?/g, ""), map: null };
    },
  };
}

export default defineConfig({
  plugins: [stripSourceTagsFromThreeScene()],
  vite: {
    server: {
      allowedHosts: ["sb-5pafgerknhsq.vercel.run", "sb-1cjnno0wcl35.vercel.run"],
    },
  },
  nitro: { preset: "vercel" },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
