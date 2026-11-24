"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { leads, properties, testimonials } from "@/db/schema";
import {
  adminEnabled,
  endSession,
  isAdmin,
  passwordMatches,
  startSession,
} from "@/lib/admin-auth";
import { propertyTypes, purposes, tagOptions } from "@/lib/catalog";
import { slugify } from "@/lib/format";

export type FormState = { error: string };

const str = (f: FormData, key: string) => String(f.get(key) ?? "").trim();

function int(f: FormData, key: string): number | null {
  const digits = str(f, key).replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : null;
}

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

function refreshSite() {
  updateTag("properties");
  revalidatePath("/");
  revalidatePath("/imoveis");
  revalidatePath("/imoveis/[slug]", "page");
}

/* ------------------------------ Sessão ------------------------------ */

const attempts = new Map<string, number[]>();

export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const h = await headers();
  // cf-connecting-ip é definido pela Cloudflare; x-forwarded-for pode ser forjado pelo cliente.
  const ip = h.get("cf-connecting-ip") || "local";
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  attempts.set(ip, recent);
  if (recent.length > 6) return { error: "Muitas tentativas. Aguarde um minuto." };

  if (!adminEnabled()) {
    return { error: "Painel desativado. Defina ADMIN_PASSWORD (mín. 8 caracteres) no ambiente." };
  }
  if (!passwordMatches(String(formData.get("password") ?? ""))) {
    return { error: "Senha incorreta." };
  }
  await startSession();
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

/* ------------------------------ Imóveis ----------------------------- */

export async function saveProperty(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = int(formData, "id");
  const title = str(formData, "title");
  const type = str(formData, "type");
  const purpose = str(formData, "purpose");
  const neighborhood = str(formData, "neighborhood");
  const city = str(formData, "city");
  const state = str(formData, "state").toUpperCase().slice(0, 2) || "PE";
  const price = int(formData, "price");
  const area = int(formData, "area");
  const summary = str(formData, "summary");
  // Preserva quebras de linha e parágrafos; só normaliza CRLF/CR para LF.
  const description = str(formData, "description").replace(/\r\n?/g, "\n");
  const videoUrl = str(formData, "videoUrl") || null;
  const exactAddress = str(formData, "exactAddress").slice(0, 500) || null;

  if (title.length < 3) return { error: "Informe o título do imóvel." };
  if (!propertyTypes.some((t) => t.value === type)) return { error: "Selecione o tipo do imóvel." };
  if (!purposes.some((p) => p.value === purpose)) return { error: "Selecione a finalidade (venda ou aluguel)." };
  if (!neighborhood || !city) return { error: "Informe bairro e cidade." };
  if (!price || price <= 0) return { error: "Informe um valor válido." };
  if (!area || area <= 0) return { error: "Informe a área em m²." };
  if (summary.length < 10) return { error: "Escreva um resumo curto do imóvel." };
  if (description.length < 20) return { error: "Escreva a descrição completa do imóvel." };

  const images = formData
    .getAll("images")
    .map((v) => String(v).trim())
    .filter((v) => v.startsWith("/") || /^https?:\/\//i.test(v));
  if (images.length === 0) return { error: "Adicione ao menos uma foto do imóvel." };

  const features = str(formData, "features")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 30);
  const tags = formData
    .getAll("tags")
    .map(String)
    .filter((t) => tagOptions.some((o) => o.value === t));
  const customTags = str(formData, "customTags")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 20);
  let highlights: { title: string; description: string }[] = [];
  try {
    const parsed = JSON.parse(str(formData, "highlights") || "[]");
    if (Array.isArray(parsed)) {
      highlights = parsed
        .filter((item): item is { title: string; description: string } =>
          !!item && typeof item.title === "string" && typeof item.description === "string",
        )
        .map((item) => ({ title: item.title.trim(), description: item.description.trim() }))
        .filter((item) => item.title || item.description)
        .slice(0, 30);
    }
  } catch {
    highlights = [];
  }

  const code = str(formData, "code") || `IM-${Date.now().toString(36).toUpperCase().slice(-5)}`;
  let slug = slugify(str(formData, "slug") || title);
  if (!slug) return { error: "Não foi possível gerar o endereço (slug) do imóvel." };

  const sameCode = await db
    .select({ id: properties.id })
    .from(properties)
    .where(id ? and(eq(properties.code, code), ne(properties.id, id)) : eq(properties.code, code))
    .limit(1);
  if (sameCode.length) return { error: `O código "${code}" já está em uso por outro imóvel.` };

  const sameSlug = await db
    .select({ id: properties.id })
    .from(properties)
    .where(id ? and(eq(properties.slug, slug), ne(properties.id, id)) : eq(properties.slug, slug))
    .limit(1);
  if (sameSlug.length) slug = `${slug}-${slugify(code)}`;

  const values = {
    code,
    slug,
    title,
    type,
    purpose,
    tags,
    customTags,
    cardSubtitle: str(formData, "cardSubtitle") || null,
    cardBadge: str(formData, "cardBadge") || null,
    cardSummary: str(formData, "cardSummary") || null,
    price,
    priceFrom: formData.get("priceFrom") === "on",
    condoFee: int(formData, "condoFee"),
    iptu: int(formData, "iptu"),
    exactAddress,
    neighborhood,
    city,
    state,
    area,
    landArea: int(formData, "landArea"),
    bedrooms: int(formData, "bedrooms") ?? 0,
    suites: int(formData, "suites") ?? 0,
    bathrooms: int(formData, "bathrooms") ?? 0,
    parking: int(formData, "parking") ?? 0,
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    isDemo: formData.get("isDemo") === "on",
    summary,
    description,
    features,
    highlights,
    images,
    videoUrl,
  };

  try {
    if (id) {
      await db
        .update(properties)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(properties.id, id));
    } else {
      await db.insert(properties).values(values);
    }
  } catch (error) {
    console.error("[admin] erro ao salvar imóvel:", error);
    return { error: "Não foi possível salvar o imóvel. Tente novamente." };
  }

  refreshSite();
  redirect("/admin?tab=imoveis&saved=1");
}

export async function deleteProperty(formData: FormData) {
  await requireAdmin();
  const id = int(formData, "id");
  if (id) await db.delete(properties).where(eq(properties.id, id));
  refreshSite();
  redirect("/admin?tab=imoveis");
}

export async function togglePropertyFlag(formData: FormData) {
  await requireAdmin();
  const id = int(formData, "id");
  const flag = str(formData, "flag");
  const next = str(formData, "next") === "true";
  if (id && (flag === "published" || flag === "featured")) {
    await db
      .update(properties)
      .set(flag === "published" ? { published: next } : { featured: next })
      .where(eq(properties.id, id));
  }
  refreshSite();
  redirect("/admin?tab=imoveis");
}

export async function deleteDemoProperties() {
  await requireAdmin();
  await db.delete(properties).where(eq(properties.isDemo, true));
  refreshSite();
  redirect("/admin?tab=imoveis");
}

/* ------------------------------ Contatos ---------------------------- */

export async function deleteLead(formData: FormData) {
  await requireAdmin();
  const id = int(formData, "id");
  if (id) await db.delete(leads).where(eq(leads.id, id));
  redirect("/admin?tab=contatos");
}

/* ----------------------------- Depoimentos -------------------------- */

export async function saveTestimonial(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = int(formData, "id");
  const name = str(formData, "name");
  const role = str(formData, "role");
  const quote = str(formData, "quote");
  const rating = int(formData, "rating") ?? 5;

  if (name.length < 2) return { error: "Informe o nome do cliente." };
  if (name.length > 80) return { error: "O nome pode ter no máximo 80 caracteres." };
  if (role.length > 100) return { error: "O contexto pode ter no máximo 100 caracteres." };
  if (quote.length < 20) return { error: "O depoimento precisa ter ao menos 20 caracteres." };
  if (quote.length > 600) return { error: "O depoimento pode ter no máximo 600 caracteres." };
  if (rating < 1 || rating > 5) return { error: "A nota deve ser de 1 a 5." };

  const values = {
    name,
    role: role || null,
    quote,
    rating,
    active: formData.get("active") === "on",
  };

  try {
    if (id) {
      await db.update(testimonials).set(values).where(eq(testimonials.id, id));
    } else {
      await db.insert(testimonials).values(values);
    }
  } catch (error) {
    console.error("[admin] erro ao salvar depoimento:", error);
    return { error: "Não foi possível salvar o depoimento. Tente novamente." };
  }

  updateTag("testimonials");
  revalidatePath("/");
  redirect("/admin?tab=depoimentos&saved=1");
}

export async function toggleTestimonial(formData: FormData) {
  await requireAdmin();
  const id = int(formData, "id");
  if (id) {
    await db
      .update(testimonials)
      .set({ active: str(formData, "next") === "true" })
      .where(eq(testimonials.id, id));
  }
  updateTag("testimonials");
  revalidatePath("/");
  redirect("/admin?tab=depoimentos");
}

export async function deleteTestimonial(formData: FormData) {
  await requireAdmin();
  const id = int(formData, "id");
  if (id) await db.delete(testimonials).where(eq(testimonials.id, id));
  updateTag("testimonials");
  revalidatePath("/");
  redirect("/admin?tab=depoimentos");
}
