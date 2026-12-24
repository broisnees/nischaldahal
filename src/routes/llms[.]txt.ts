import { createFileRoute } from "@tanstack/react-router";
import { llmsIndex } from "~/server/markdown.server";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(llmsIndex(), {
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        }),
    },
  },
});
