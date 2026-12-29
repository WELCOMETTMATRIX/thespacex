import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/memexcorp")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleMemexcorpRequest } = await import("@/lib/memexcorp-api.server");
        return handleMemexcorpRequest(request);
      },
    },
  },
});
