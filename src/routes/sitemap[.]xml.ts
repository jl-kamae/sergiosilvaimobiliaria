import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function siteOrigin(request: Request) {
  const env = process.env["PUBLIC_SITE_URL"] || process.env["VITE_SITE_URL"];
  if (env) return env.replace(/\/$/, "");
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = siteOrigin(request);
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        const url = process.env["SUPABASE_URL"];
        const staticPaths = ["/", "/vender", "/privacidade", "/termos", "/cookies", "/blog"];
        const urls = staticPaths.map(
          (path) =>
            `<url><loc>${origin}${path}</loc><changefreq>${path === "/" ? "daily" : "monthly"}</changefreq><priority>${path === "/" ? "1.0" : "0.6"}</priority></url>`,
        );

        if (key && url) {
          const client = createClient<Database>(url, key, {
            auth: { persistSession: false },
            global: {
              fetch: (input, init) => {
                const headers = new Headers(init?.headers);
                if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
                  headers.delete("Authorization");
                }
                headers.set("apikey", key);
                return fetch(input, { ...init, headers });
              },
            },
          });
          const [properties, posts, pages] = await Promise.all([
            client.from("properties").select("slug,updated_at").eq("status", "publicado"),
            client.from("blog_posts").select("slug,updated_at,published_at").eq("published", true),
            client.from("content_pages").select("slug,updated_at").eq("published", true),
          ]);
          for (const row of properties.data ?? []) {
            urls.push(
              `<url><loc>${origin}/imoveis/${row.slug}</loc><lastmod>${row.updated_at.slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
            );
          }
          for (const row of posts.data ?? []) {
            const last = (row.published_at ?? row.updated_at).slice(0, 10);
            urls.push(
              `<url><loc>${origin}/blog/${row.slug}</loc><lastmod>${last}</lastmod><changefreq>monthly</changefreq><priority>0.5</priority></url>`,
            );
          }
          for (const row of pages.data ?? []) {
            urls.push(
              `<url><loc>${origin}/conteudos/${row.slug}</loc><lastmod>${row.updated_at.slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.4</priority></url>`,
            );
          }
        }

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
