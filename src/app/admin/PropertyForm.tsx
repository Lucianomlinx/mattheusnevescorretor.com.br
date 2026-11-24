"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import type { Property } from "@/db/schema";
import { propertyTypes, purposes, tagOptions } from "@/lib/catalog";
import { btn } from "@/components/ui";
import { saveProperty, type FormState } from "./actions";
import { ImageManager } from "./ImageManager";

const initial: FormState = { error: "" };

const input =
  "min-w-0 w-full rounded-xl border border-navy-900/15 bg-white px-4 py-3 text-[15px] outline-none transition-colors focus:border-gold-500";

function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-navy-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-navy-400">{hint}</span>}
    </label>
  );
}

function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-navy-700">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 accent-[#b8975a]" />
      {label}
    </label>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded-3xl bg-white p-4 ring-1 ring-navy-900/6 sm:p-8">
      <legend className="-ml-1 px-1 font-serif text-xl">{title}</legend>
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

export function PropertyForm({ property }: { property?: Property }) {
  const [state, action, pending] = useActionState(saveProperty, initial);
  const p = property;
  const [highlights, setHighlights] = useState<{ title: string; description: string }[]>(
    p?.highlights ?? [],
  );
  const n = (v: number | null | undefined) => (v === null || v === undefined ? "" : String(v));

  return (
    <form action={action} className="min-w-0 space-y-6">
      {p && <input type="hidden" name="id" value={p.id} />}

      <Section title="Informações principais">
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Título do imóvel" className="sm:col-span-2">
            <input name="title" defaultValue={p?.title} required className={input} placeholder="Ex.: Apartamento de 3 suítes com varanda gourmet" />
          </Field>
          <Field label="Subtítulo do card" hint="Texto curto exibido abaixo do título no card.">
            <input name="cardSubtitle" defaultValue={p?.cardSubtitle ?? ""} className={input} placeholder="Ex.: Frente mar e vista panorâmica" />
          </Field>
          <Field label="Badge personalizado do card" hint="Deixe em branco para usar somente a finalidade do imóvel.">
            <input name="cardBadge" defaultValue={p?.cardBadge ?? ""} className={input} placeholder="Ex.: Exclusivo · Última unidade" />
          </Field>
          <Field label="Tipo">
            <select name="type" defaultValue={p?.type ?? "apartamento"} className={input}>
              {propertyTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Finalidade">
            <select name="purpose" defaultValue={p?.purpose ?? "venda"} className={input}>
              {purposes.map((t) => (
                <option key={t.value} value={t.value}>{t.badge}</option>
              ))}
            </select>
          </Field>
          <Field label="Valor (R$)" hint="Para aluguel, informe o valor mensal.">
            <input name="price" defaultValue={n(p?.price)} required inputMode="numeric" className={input} placeholder="2.190.000" />
          </Field>
          <div className="flex items-end pb-3">
            <Check name="priceFrom" label='Exibir "A partir de" (lançamentos)' defaultChecked={p?.priceFrom} />
          </div>
          <Field label="Condomínio (R$/mês)">
            <input name="condoFee" defaultValue={n(p?.condoFee)} inputMode="numeric" className={input} />
          </Field>
          <Field label="IPTU (R$/mês)">
            <input name="iptu" defaultValue={n(p?.iptu)} inputMode="numeric" className={input} />
          </Field>
        </div>
      </Section>

      <Section title="Localização">
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-[1.4fr_1.4fr_0.6fr]">
          <Field label="Bairro">
            <input name="neighborhood" defaultValue={p?.neighborhood} required className={input} />
          </Field>
          <Field label="Cidade">
            <input name="city" defaultValue={p?.city} required className={input} />
          </Field>
          <Field label="UF">
            <input name="state" defaultValue={p?.state ?? "PE"} maxLength={2} required className={`${input} uppercase`} />
          </Field>
          <Field
            label="Endereço completo / Localização exata no mapa"
            hint="Opcional. Se preencher, o pino do mapa marcará o local exato. Se deixar em branco, o mapa exibirá apenas o bairro."
            className="sm:col-span-3"
          >
            <input
              name="exactAddress"
              defaultValue={p?.exactAddress ?? ""}
              maxLength={500}
              className={input}
              placeholder="Ex.: Av. Bernardo Vieira de Melo, 2500 - Candeias, Jaboatão dos Guararapes - PE  ou  -8.1982, -34.9185"
            />
          </Field>
        </div>
      </Section>

      <Section title="Características">
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Field label="Área (m²)">
            <input name="area" defaultValue={n(p?.area)} required inputMode="numeric" className={input} />
          </Field>
          <Field label="Terreno (m²)">
            <input name="landArea" defaultValue={n(p?.landArea)} inputMode="numeric" className={input} />
          </Field>
          <Field label="Quartos">
            <input name="bedrooms" defaultValue={n(p?.bedrooms ?? 0)} inputMode="numeric" className={input} />
          </Field>
          <Field label="Suítes">
            <input name="suites" defaultValue={n(p?.suites ?? 0)} inputMode="numeric" className={input} />
          </Field>
          <Field label="Banheiros">
            <input name="bathrooms" defaultValue={n(p?.bathrooms ?? 0)} inputMode="numeric" className={input} />
          </Field>
          <Field label="Vagas">
            <input name="parking" defaultValue={n(p?.parking ?? 0)} inputMode="numeric" className={input} />
          </Field>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-600">Categorias:</span>
          {tagOptions.map((t) => (
            <label key={t.value} className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-navy-700">
              <input type="checkbox" name="tags" value={t.value} defaultChecked={p?.tags.includes(t.value)} className="h-4 w-4 accent-[#b8975a]" />
              {t.label}
            </label>
          ))}
        </div>
        <div className="mt-5">
          <Field label="Tags personalizadas" hint="Separe por vírgulas. Ex.: Vista mar, Frente para praça, Pet friendly">
            <input
              name="customTags"
              defaultValue={p?.customTags.join(", ") ?? ""}
              className={input}
              placeholder="Vista mar, Frente para praça, Pet friendly"
            />
          </Field>
        </div>
      </Section>

      <Section title="Descrição">
        <div className="grid gap-4">
          <Field label="Descrição curta do card" hint="Resumo específico exibido no card da página inicial e da listagem.">
            <textarea name="cardSummary" defaultValue={p?.cardSummary ?? p?.summary} rows={2} maxLength={220} className={input} />
          </Field>
          <Field label="Resumo (aparece nos cards e nos resultados do Google)">
            <textarea name="summary" defaultValue={p?.summary} required rows={2} maxLength={220} className={input} />
          </Field>
          <Field label="Descrição completa" hint="Separe os parágrafos com uma linha em branco.">
            <textarea name="description" defaultValue={p?.description} required rows={8} className={input} />
          </Field>
          <Field label="Diferenciais" hint="Um por linha. Ex.: Varanda gourmet">
            <textarea name="features" defaultValue={p?.features.join("\n")} rows={6} className={input} />
          </Field>
        </div>
      </Section>

      <Section title="Blocos personalizados de destaque">
        <input type="hidden" name="highlights" value={JSON.stringify(highlights)} />
        <div className="space-y-3">
          {highlights.map((item, index) => (
            <div key={index} className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-navy-900/10 p-4 sm:grid-cols-[1fr_1.5fr_auto]">
              <input
                value={item.title}
                onChange={(e) => setHighlights((prev) => prev.map((h, i) => i === index ? { ...h, title: e.target.value } : h))}
                className={input}
                placeholder="Título do destaque"
              />
              <input
                value={item.description}
                onChange={(e) => setHighlights((prev) => prev.map((h, i) => i === index ? { ...h, description: e.target.value } : h))}
                className={input}
                placeholder="Descrição ou informação"
              />
              <button
                type="button"
                onClick={() => setHighlights((prev) => prev.filter((_, i) => i !== index))}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Remover
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setHighlights((prev) => [...prev, { title: "", description: "" }])}
          className="mt-4 rounded-xl border border-navy-900/20 px-4 py-2.5 text-sm font-semibold hover:bg-navy-50"
        >
          + Adicionar bloco
        </button>
      </Section>

      <Section title="Fotos">
        <ImageManager initial={p?.images ?? []} />
      </Section>

      <Section title="Vídeo">
        <Field
          label="Link do vídeo"
          hint="Opcional. Aceita links do YouTube (inclusive Shorts/youtu.be) e do Vimeo."
        >
          <input
            name="videoUrl"
            type="url"
            defaultValue={p?.videoUrl ?? ""}
            className={input}
            placeholder="https://youtube.com/watch?v=... ou https://vimeo.com/..."
          />
        </Field>
      </Section>

      <Section title="Publicação">
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Código de referência" hint="Deixe em branco para gerar automaticamente.">
            <input name="code" defaultValue={p?.code} className={input} placeholder="Ex.: AP-0102" />
          </Field>
          <Field label="Endereço da página (slug)" hint="Deixe em branco para gerar a partir do título.">
            <input name="slug" defaultValue={p?.slug} className={input} />
          </Field>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
          <Check name="published" label="Publicado no site" defaultChecked={p?.published ?? true} />
          <Check name="featured" label="Destacar na página inicial" defaultChecked={p?.featured} />
          <Check name="isDemo" label="Imóvel demonstrativo (exemplo)" defaultChecked={p?.isDemo} />
        </div>
      </Section>

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={btn("navy", "lg")}>
          {pending ? "Salvando..." : p ? "Salvar alterações" : "Cadastrar imóvel"}
        </button>
        <Link href="/admin?tab=imoveis" className="text-sm font-semibold text-navy-500 hover:text-navy-900">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
