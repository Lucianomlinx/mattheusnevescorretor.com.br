import Link from "next/link";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db } from "@/db";
import { leads, properties, testimonials } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";
import { formatBRL, formatPhone } from "@/lib/format";
import { purposeBadge, typeLabel } from "@/lib/catalog";
import { btn } from "@/components/ui";
import { Stars } from "@/components/Stars";
import {
  deleteDemoProperties,
  deleteLead,
  deleteProperty,
  deleteTestimonial,
  togglePropertyFlag,
  toggleTestimonial,
} from "./actions";
import { ConfirmButton } from "./ConfirmButton";
import { TestimonialForm } from "./TestimonialForm";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ tab?: string; saved?: string; edit?: string }>;

const tabs = [
  { id: "imoveis", label: "Imóveis" },
  { id: "contatos", label: "Contatos recebidos" },
  { id: "depoimentos", label: "Depoimentos" },
];

const small =
  "rounded-full border border-navy-900/15 px-3 py-1.5 text-xs font-semibold text-navy-700 transition hover:bg-navy-900 hover:text-white";

function Hidden({ id, flag, next }: { id: number; flag?: string; next?: boolean }) {
  return (
    <>
      <input type="hidden" name="id" value={id} />
      {flag && <input type="hidden" name="flag" value={flag} />}
      {next !== undefined && <input type="hidden" name="next" value={String(next)} />}
    </>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { tab = "imoveis", saved, edit } = await searchParams;

  const [props, leadList, testimonialList] = await Promise.all([
    db.select().from(properties).orderBy(desc(properties.createdAt), desc(properties.id)),
    db.select().from(leads).orderBy(desc(leads.createdAt)).limit(200),
    db.select().from(testimonials).orderBy(desc(testimonials.createdAt)),
  ]);

  const hasDemo = props.some((p) => p.isDemo);
  const editId = Number(edit);
  const editing = Number.isInteger(editId) ? testimonialList.find((t) => t.id === editId) : undefined;

  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Gerenciar site</h1>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Seções do painel">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === t.id ? "bg-navy-900 text-white" : "bg-white text-navy-600 ring-1 ring-navy-900/10 hover:bg-navy-50"
            }`}
          >
            {t.label}
            <span className="ml-2 opacity-60">
              {t.id === "imoveis" ? props.length : t.id === "contatos" ? leadList.length : testimonialList.length}
            </span>
          </Link>
        ))}
      </nav>

      {saved && (
        <p role="status" className="mt-6 rounded-xl bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800">
          {tab === "depoimentos" ? "Depoimento salvo com sucesso." : "Imóvel salvo com sucesso."} As alterações já estão no site.
        </p>
      )}

      {tab === "imoveis" && (
        <section className="mt-8">
          <div className="mb-5 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/admin/imoveis/novo" className={`${btn("gold")} w-full sm:w-auto`}>
              <Plus className="h-4 w-4" /> Novo imóvel
            </Link>
            {hasDemo && (
              <form action={deleteDemoProperties} className="text-center sm:text-left">
                <ConfirmButton
                  message="Remover todos os imóveis demonstrativos? Esta ação não pode ser desfeita."
                  className="text-sm font-semibold text-red-600 underline-offset-4 hover:underline"
                >
                  Remover imóveis demonstrativos
                </ConfirmButton>
              </form>
            )}
          </div>

          <div className="space-y-3 md:hidden">
            {props.length === 0 && (
              <p className="rounded-2xl bg-white px-5 py-10 text-center text-sm text-navy-500 ring-1 ring-navy-900/6">
                Nenhum imóvel cadastrado. Clique em &ldquo;Novo imóvel&rdquo; para começar.
              </p>
            )}
            {props.map((p) => (
              <article key={p.id} className="min-w-0 rounded-2xl bg-white p-4 ring-1 ring-navy-900/6">
                <div className="flex min-w-0 gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0]} alt="" className="h-16 w-20 shrink-0 rounded-xl bg-navy-100 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-navy-900">{p.title}</p>
                    <p className="mt-1 truncate text-xs text-navy-500">
                      {p.code} · {p.neighborhood}, {p.city}
                    </p>
                    <p className="mt-1 text-xs text-navy-600">{typeLabel(p.type)} · {purposeBadge(p.purpose)}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold uppercase tracking-wide">
                    <span className={`rounded-full px-2.5 py-1 ${p.published ? "bg-emerald-100 text-emerald-800" : "bg-navy-100 text-navy-600"}`}>
                      {p.published ? "Publicado" : "Oculto"}
                    </span>
                    {p.featured && <span className="rounded-full bg-gold-200 px-2.5 py-1 text-gold-700">Destaque</span>}
                    {p.isDemo && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">Demo</span>}
                  </div>
                  <p className="shrink-0 text-right text-sm font-bold text-navy-900">{formatBRL(p.price)}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-navy-900/6 pt-3">
                  <Link href={`/imoveis/${p.slug}`} target="_blank" className={small}>Ver</Link>
                  <Link href={`/admin/imoveis/${p.id}`} className={small}>Editar</Link>
                  <form action={togglePropertyFlag}>
                    <Hidden id={p.id} flag="published" next={!p.published} />
                    <button className={small}>{p.published ? "Ocultar" : "Publicar"}</button>
                  </form>
                  <form action={togglePropertyFlag}>
                    <Hidden id={p.id} flag="featured" next={!p.featured} />
                    <button className={small}>{p.featured ? "Remover destaque" : "Destacar"}</button>
                  </form>
                  <form action={deleteProperty}>
                    <Hidden id={p.id} />
                    <ConfirmButton message={`Excluir "${p.title}"? Esta ação não pode ser desfeita.`} className={`${small} !text-red-600 hover:!bg-red-600 hover:!text-white`}>
                      Excluir
                    </ConfirmButton>
                  </form>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-3xl bg-white ring-1 ring-navy-900/6 md:block">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-navy-900/8 text-xs uppercase tracking-wider text-navy-400">
                <tr>
                  <th className="px-5 py-4 font-semibold">Imóvel</th>
                  <th className="px-3 py-4 font-semibold">Tipo</th>
                  <th className="px-3 py-4 font-semibold">Valor</th>
                  <th className="px-3 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-900/6">
                {props.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-navy-500">
                      Nenhum imóvel cadastrado. Clique em &ldquo;Novo imóvel&rdquo; para começar.
                    </td>
                  </tr>
                )}
                {props.map((p) => (
                  <tr key={p.id} className="align-middle">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.images[0]} alt="" className="h-12 w-16 shrink-0 rounded-lg bg-navy-100 object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy-900">{p.title}</p>
                          <p className="truncate text-xs text-navy-500">
                            {p.code} · {p.neighborhood}, {p.city}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-navy-600">
                      {typeLabel(p.type)} · {purposeBadge(p.purpose)}
                    </td>
                    <td className="px-3 py-4 font-semibold text-navy-900">{formatBRL(p.price)}</td>
                    <td className="px-3 py-4">
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-bold uppercase tracking-wide">
                        <span className={`rounded-full px-2.5 py-1 ${p.published ? "bg-emerald-100 text-emerald-800" : "bg-navy-100 text-navy-600"}`}>
                          {p.published ? "Publicado" : "Oculto"}
                        </span>
                        {p.featured && <span className="rounded-full bg-gold-200 px-2.5 py-1 text-gold-700">Destaque</span>}
                        {p.isDemo && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">Demo</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Link href={`/imoveis/${p.slug}`} target="_blank" className={small}>
                          Ver
                        </Link>
                        <Link href={`/admin/imoveis/${p.id}`} className={small}>
                          Editar
                        </Link>
                        <form action={togglePropertyFlag}>
                          <Hidden id={p.id} flag="published" next={!p.published} />
                          <button className={small}>{p.published ? "Ocultar" : "Publicar"}</button>
                        </form>
                        <form action={togglePropertyFlag}>
                          <Hidden id={p.id} flag="featured" next={!p.featured} />
                          <button className={small}>{p.featured ? "Remover destaque" : "Destacar"}</button>
                        </form>
                        <form action={deleteProperty}>
                          <Hidden id={p.id} />
                          <ConfirmButton message={`Excluir "${p.title}"? Esta ação não pode ser desfeita.`} className={`${small} !text-red-600 hover:!bg-red-600 hover:!text-white`}>
                            Excluir
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "contatos" && (
        <section className="mt-8">
          <div className="space-y-3 md:hidden">
            {leadList.length === 0 && (
              <p className="rounded-2xl bg-white px-5 py-10 text-center text-sm text-navy-500 ring-1 ring-navy-900/6">
                Os contatos enviados pelos formulários do site aparecerão aqui.
              </p>
            )}
            {leadList.map((l) => {
              const digits = l.phone.replace(/\D/g, "");
              const wa = `https://wa.me/${digits.length <= 11 ? `55${digits}` : digits}`;
              return (
                <article key={l.id} className="min-w-0 rounded-2xl bg-white p-4 ring-1 ring-navy-900/6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900">{l.name}</p>
                      <a href={wa} target="_blank" rel="noopener noreferrer" className="text-xs text-navy-500 underline-offset-2 hover:underline">
                        {digits.length > 11 ? formatPhone(digits) : l.phone}
                      </a>
                    </div>
                    <time className="shrink-0 text-right text-xs text-navy-500">
                      {l.createdAt.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                    </time>
                  </div>
                  <p className="mt-3 text-xs font-semibold capitalize text-navy-700">
                    {l.interest}
                    {l.propertyCode && <span className="font-normal text-navy-400"> · Imóvel {l.propertyCode}</span>}
                  </p>
                  {l.source && <p className="mt-1 text-xs text-navy-400">Origem: {l.source}</p>}
                  <p className="mt-3 break-words text-sm text-navy-600">{l.message || "—"}</p>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-navy-900/6 pt-3">
                    <form action={deleteLead}>
                      <Hidden id={l.id} />
                      <ConfirmButton message="Excluir este contato?" className={`${small} !text-red-600 hover:!bg-red-600 hover:!text-white`}>
                        Excluir
                      </ConfirmButton>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="hidden overflow-x-auto rounded-3xl bg-white ring-1 ring-navy-900/6 md:block">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-navy-900/8 text-xs uppercase tracking-wider text-navy-400">
                <tr>
                  <th className="px-5 py-4 font-semibold">Data</th>
                  <th className="px-3 py-4 font-semibold">Contato</th>
                  <th className="px-3 py-4 font-semibold">Interesse</th>
                  <th className="px-3 py-4 font-semibold">Mensagem</th>
                  <th className="px-5 py-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-900/6">
                {leadList.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-navy-500">
                      Os contatos enviados pelos formulários do site aparecerão aqui.
                    </td>
                  </tr>
                )}
                {leadList.map((l) => {
                  const digits = l.phone.replace(/\D/g, "");
                  const wa = `https://wa.me/${digits.length <= 11 ? `55${digits}` : digits}`;
                  return (
                    <tr key={l.id} className="align-top">
                      <td className="px-5 py-4 whitespace-nowrap text-navy-500">
                        {l.createdAt.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                      </td>
                      <td className="px-3 py-4">
                        <p className="font-semibold text-navy-900">{l.name}</p>
                        <a href={wa} target="_blank" rel="noopener noreferrer" className="text-navy-500 underline-offset-2 hover:underline">
                          {digits.length > 11 ? formatPhone(digits) : l.phone}
                        </a>
                      </td>
                      <td className="px-3 py-4 text-navy-600">
                        <span className="capitalize">{l.interest}</span>
                        {l.propertyCode && <span className="block text-xs text-navy-400">Imóvel {l.propertyCode}</span>}
                        {l.source && <span className="block text-xs text-navy-400">Origem: {l.source}</span>}
                      </td>
                      <td className="max-w-xs px-3 py-4 text-navy-600">{l.message || "—"}</td>
                      <td className="px-5 py-4 text-right">
                        <form action={deleteLead}>
                          <Hidden id={l.id} />
                          <ConfirmButton message="Excluir este contato?" className={`${small} !text-red-600 hover:!bg-red-600 hover:!text-white`}>
                            Excluir
                          </ConfirmButton>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "depoimentos" && (
        <section className="mt-8 space-y-8">
          <TestimonialForm key={editing?.id ?? "novo"} testimonial={editing} />
          <div className="grid gap-4 lg:grid-cols-2">
            {testimonialList.length === 0 && (
              <p className="rounded-3xl bg-white p-8 text-center text-navy-500 ring-1 ring-navy-900/6 lg:col-span-2">
                Nenhum depoimento cadastrado. Enquanto não houver depoimentos ativos, a seção fica oculta no site.
              </p>
            )}
            {testimonialList.map((t) => (
              <article
                key={t.id}
                className={`flex flex-col gap-4 rounded-3xl bg-white p-6 ring-1 ${
                  editing?.id === t.id ? "ring-2 ring-gold-500" : "ring-navy-900/6"
                }`}
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Stars rating={t.rating} />
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
                        t.active ? "bg-emerald-100 text-emerald-800" : "bg-navy-100 text-navy-600"
                      }`}
                    >
                      {t.active ? "Ativo" : "Oculto"}
                    </span>
                  </div>
                  <p className="mt-3 text-navy-600">“{t.quote}”</p>
                  <p className="mt-4 font-semibold text-navy-900">{t.name}</p>
                  {t.role && <p className="text-sm text-navy-500">{t.role}</p>}
                </div>
                <div className="flex flex-wrap gap-2 border-t border-navy-900/6 pt-4">
                  <Link href={`/admin?tab=depoimentos&edit=${t.id}`} className={small}>
                    Editar
                  </Link>
                  <form action={toggleTestimonial}>
                    <Hidden id={t.id} next={!t.active} />
                    <button className={small}>{t.active ? "Ocultar" : "Ativar"}</button>
                  </form>
                  <form action={deleteTestimonial}>
                    <Hidden id={t.id} />
                    <ConfirmButton
                      message={`Excluir o depoimento de "${t.name}"? Esta ação não pode ser desfeita.`}
                      className={`${small} !text-red-600 hover:!bg-red-600 hover:!text-white`}
                    >
                      Excluir
                    </ConfirmButton>
                  </form>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
