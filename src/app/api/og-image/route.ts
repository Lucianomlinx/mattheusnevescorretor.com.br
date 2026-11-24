import { getCloudflareContext } from "@opennextjs/cloudflare";

const ALLOWED_HOST = "midia.mattheusnevescorretor.com.br";
const MAX_IMAGE_BYTES = 300 * 1024;
const QUALITIES = [75, 60, 45, 30, 20, 10];
const ALLOWED_PATH = /^\/imoveis\/[A-Za-z0-9/_-]+\.(?:jpe?g|png|webp|avif)$/i;

export const dynamic = "force-dynamic";

async function fallbackImage(request: Request): Promise<Response> {
  const { env } = await getCloudflareContext({ async: true });
  const assetUrl = new URL("/og/mattheus-neves-og.jpg", request.url);
  const fallback = await env.ASSETS.fetch(new Request(assetUrl));

  if (!fallback.ok) {
    throw new Error(`Could not load default OpenGraph image: ${fallback.status}`);
  }

  return new Response(fallback.body, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(request: Request) {
  const sourceUrl = new URL(request.url).searchParams.get("url");
  if (!sourceUrl || sourceUrl.length > 2048) {
    return new Response("Invalid image URL", { status: 400 });
  }

  let source: URL;
  try {
    source = new URL(sourceUrl);
  } catch {
    return new Response("Invalid image URL", { status: 400 });
  }

  if (
    source.protocol !== "https:" ||
    source.hostname !== ALLOWED_HOST ||
    source.port ||
    source.username ||
    source.password ||
    source.search ||
    source.hash ||
    !ALLOWED_PATH.test(source.pathname)
  ) {
    return new Response("Image URL is not allowed", { status: 400 });
  }

  try {
    for (const quality of QUALITIES) {
      const transformed = await fetch(source, {
        redirect: "manual",
        cf: {
          cacheTtl: 86400,
          image: {
            format: "jpeg",
            width: 1200,
            height: 630,
            fit: "cover",
            quality,
          },
        },
      });

      if (!transformed.ok || !transformed.headers.get("content-type")?.startsWith("image/jpeg")) {
        console.error("[og-image] Cloudflare did not return a JPEG:", transformed.status);
        return fallbackImage(request);
      }

      const body = await transformed.arrayBuffer();
      if (body.byteLength <= MAX_IMAGE_BYTES) {
        return new Response(body, {
          headers: {
            "Content-Type": "image/jpeg",
            "Content-Length": String(body.byteLength),
            "Cache-Control": "public, max-age=86400",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }

    console.error("[og-image] Transformed image exceeds 300 KB:", source.href);
    return fallbackImage(request);
  } catch (error) {
    console.error("[og-image] Image transformation failed:", error);
    return fallbackImage(request);
  }
}
