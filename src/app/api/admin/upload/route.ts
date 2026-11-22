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

  // A otimização e conversão são feitas no painel antes do envio.
  const original = Buffer.from(await file.arrayBuffer());
  const [row] = await db.insert(media).values({ mime: file.type, data: original }).returning({ id: media.id });
  return Response.json({ ok: true, url: `/api/media/${row.id}` });
}
