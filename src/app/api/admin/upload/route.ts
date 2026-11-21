import sharp from "sharp";
import { db } from "@/db";
import { media } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "Arquivo inválido." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ ok: false, error: "Nenhum arquivo enviado." }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return Response.json({ ok: false, error: "Use imagens JPG, PNG, WebP ou AVIF." }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ ok: false, error: "A imagem excede 8 MB." }, { status: 413 });
  }

  // As imagens ficam no banco: reduz para no máx. 2000px em WebP para mantê-lo leve.
  const original = Buffer.from(await file.arrayBuffer());
  let data = original;
  let mime = file.type;
  try {
    const optimized = await sharp(original)
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    if (optimized.length < original.length) {
      data = optimized;
      mime = "image/webp";
    }
  } catch (error) {
    console.error("[upload] não foi possível otimizar a imagem, salvando o original:", error);
  }

  const [row] = await db.insert(media).values({ mime, data }).returning({ id: media.id });
  return Response.json({ ok: true, url: `/api/media/${row.id}` });
}
