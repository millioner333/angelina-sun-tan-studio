import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/telegram/webhook")({
  server: { handlers: {
    POST: async ({ request }) => {
      try {
        const { handleTelegram } = await import("@/lib/telegram-order.server");
        return await handleTelegram(request);
      } catch { return new Response("Please retry", { status: 503 }); }
    },
  } },
});