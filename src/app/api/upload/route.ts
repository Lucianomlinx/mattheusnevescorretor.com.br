import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { db } from "@/db";
import { media } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MAX_BYTES = 8 * 1024 * 1024;

function extensionFor(type: string): string {
  if (type === "image/jpeg") return "jpg";
  if (type === "image/png") return "png";
  if (type === "image/avif") return "avif";
  return "webp";
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Arquivo inválido." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json({ error: "Use imagens JPG, PNG, WebP ou AVIF." }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "A imagem excede 8 MB." }, { status: 413 });
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    const cloudflareEnv = env as unknown as CloudflareEnv;
    const bucket = cloudflareEnv.R2_BUCKET;

    if (bucket) {
      const publicUrl = (cloudflareEnv.R2_PUBLIC_URL || process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "");
      if (!publicUrl) {
        return NextResponse.json({ error: "A URL pública do R2 não está configurada." }, { status: 500 });
      }

      const ext = extensionFor(file.type);
      const key = `imoveis/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      await bucket.put(key, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type },
      });
      return NextResponse.json({ url: `${publicUrl}/${key}` });
    }

    if (process.env.NODE_ENV === "development") {
      const [row] = await db.insert(media).values({
        mime: file.type,
        data: Buffer.from(await file.arrayBuffer()),
      }).returning({ id: media.id });
      return NextResponse.json({ url: `/api/media/${row.id}` });
    }

    return NextResponse.json({ error: "O armazenamento R2 não está disponível." }, { status: 503 });
  } catch (error) {
    console.error("[upload]", error);
    return NextResponse.json({ error: "Não foi possível enviar a imagem." }, { status: 500 });
  }
}
