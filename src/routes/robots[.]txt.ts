import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const origin = (process.env["PUBLIC_SITE_URL"] || process.env["VITE_SITE_URL"] || `${url.protocol}//${url.host}`).replace(
          /\/$/,
          "",
        );
        const body = [
          "User-agent: *",
          "Allow: /",
          "Disallow: /backoffice",
          "Disallow: /auth",
          "Disallow: /api/",
          `Sitemap: ${origin}/sitemap.xml`,
          "",
        ].join("\n");
        return new Response(body, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=86400",
          },
        });
      },
    },
  },
});
