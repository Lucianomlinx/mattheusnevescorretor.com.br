import { generalMessage, contactMessage, interestOptions, waLink, type Interest } from "@/lib/whatsapp";
import { getPropertyByCode, saveLead } from "@/lib/properties";

export const dynamic = "force-dynamic";

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 6;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

const clean = (value: unknown, max: number): string =>
  typeof value === "string"
    ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max)
    : "";

export async function POST(request: Request) {
  // cf-connecting-ip é definido pela Cloudflare; x-forwarded-for pode ser forjado pelo cliente.
  const ip = request.headers.get("cf-connecting-ip") || "local";
  if (rateLimited(ip)) {
    return Response.json(
      { ok: false, error: "Muitas tentativas. Aguarde um instante e tente novamente." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Requisição inválida." }, { status: 400 });
  }

  // Campo isca: robôs costumam preenchê-lo. Respondemos "ok" sem registrar nada.
  if (clean(body.website, 100)) {
    return Response.json({ ok: true, whatsappUrl: waLink(generalMessage) });
  }

  const name = clean(body.name, 80);
  const phone = clean(body.phone, 30);
  const digits = phone.replace(/\D/g, "");
  const message = clean(body.message, 800);
  const source = clean(body.source, 60);
  const propertyCode = clean(body.propertyCode, 40);
  const interest = interestOptions.some((o) => o.value === body.interest)
    ? (body.interest as Interest)
    : "outro";

  if (name.length < 2) {
    return Response.json({ ok: false, error: "Informe seu nome." }, { status: 400 });
  }
  if (digits.length < 10 || digits.length > 13) {
    return Response.json({ ok: false, error: "Informe um WhatsApp válido, com DDD." }, { status: 400 });
  }

  const property = propertyCode ? await getPropertyByCode(propertyCode) : null;

  // O contato é registrado, mas uma falha no banco nunca impede a conversa no WhatsApp.
  await saveLead({
    name,
    phone,
    interest,
    message,
    propertyCode: property?.code ?? null,
    source,
  });

  const whatsappUrl = waLink(
    contactMessage({
      name,
      interest,
      message: [message, `Meu WhatsApp: ${phone}`].filter(Boolean).join("\n"),
      property,
    }),
  );

  return Response.json({ ok: true, whatsappUrl });
}
