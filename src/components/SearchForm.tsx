"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { MapPin, Search } from "lucide-react";
import {
  bedroomOptions,
  categories,
  priceBands,
  propertyTypes,
  purposes,
  sortOptions,
  type Purpose,
} from "@/lib/catalog";
import { btn } from "@/components/ui";

type Defaults = {
  local?: string;
  tipo?: string;
  finalidade?: string;
  preco?: string;
  quartos?: string;
  categoria?: string;
  ordem?: string;
};

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label
      className={`group flex min-w-0 flex-col gap-1 rounded-2xl px-4 py-3 transition-colors hover:bg-mist focus-within:bg-mist ${className}`}
    >
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-navy-400">{label}</span>
      {children}
    </label>
  );
}

const controlClass =
  "w-full min-w-0 cursor-pointer bg-transparent text-[15px] font-semibold text-navy-900 outline-none placeholder:font-medium placeholder:text-navy-300 disabled:cursor-not-allowed disabled:text-navy-300";

export function SearchForm({
  locations,
  variant = "hero",
  defaults = {},
}: {
  locations: string[];
  variant?: "hero" | "page";
  defaults?: Defaults;
}) {
  const router = useRouter();
  const isPage = variant === "page";
  const [purpose, setPurpose] = useState<string>(defaults.finalidade ?? (isPage ? "" : "venda"));
  const [price, setPrice] = useState(defaults.preco ?? "");

  const bands = purpose === "venda" || purpose === "aluguel" ? priceBands[purpose as Purpose] : [];

  function choosePurpose(value: string) {
    setPurpose(value);
    setPrice("");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    const set = (key: string, value: FormDataEntryValue | null | string) => {
      const v = typeof value === "string" ? value.trim() : "";
      if (v) params.set(key, v);
    };
    set("local", data.get("local"));
    set("tipo", data.get("tipo"));
    set("finalidade", purpose);
    set("preco", price);
    set("quartos", data.get("quartos"));
    set("categoria", data.get("categoria"));
    set("ordem", data.get("ordem"));
    const qs = params.toString();
    router.push(qs ? `/imoveis?${qs}` : "/imoveis");
  }

  const tabs = isPage
    ? [{ value: "", label: "Todos" }, ...purposes.map((p) => ({ value: p.value as string, label: p.label }))]
    : purposes.map((p) => ({ value: p.value as string, label: p.label }));

  return (
    <div className="rounded-[1.75rem] bg-white p-3 shadow-[0_40px_90px_-30px_rgba(7,15,32,0.55)] ring-1 ring-navy-900/5 sm:p-4">
      <div className="flex items-center justify-between gap-4 px-1 pb-3">
        <div role="tablist" aria-label="Finalidade" className="inline-flex rounded-full bg-mist p-1">
          {tabs.map((t) => (
            <button
              key={t.value || "todos"}
              type="button"
              role="tab"
              aria-selected={purpose === t.value}
              onClick={() => choosePurpose(t.value)}
              className={`rounded-full px-5 py-2 text-[13px] font-semibold transition-all duration-300 ${
                purpose === t.value
                  ? "bg-navy-900 text-white shadow-md"
                  : "text-navy-500 hover:text-navy-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {isPage && (
          <Link
            href="/imoveis"
            className="text-xs font-semibold text-navy-500 underline-offset-4 hover:text-navy-900 hover:underline"
          >
            Limpar filtros
          </Link>
        )}
      </div>

      <form
        onSubmit={onSubmit}
        className={`grid gap-1 ${
          isPage
            ? "sm:grid-cols-2 lg:grid-cols-4"
            : "sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.1fr_auto] lg:items-center"
        }`}
      >
        <Field label="Localização">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
            <input
              name="local"
              list="locais"
              defaultValue={defaults.local}
              placeholder="Bairro ou cidade"
              autoComplete="off"
              className={controlClass}
            />
            <datalist id="locais">
              {locations.map((l) => (
                <option key={l} value={l} />
              ))}
            </datalist>
          </span>
        </Field>

        <Field label="Tipo de imóvel">
          <select name="tipo" defaultValue={defaults.tipo ?? ""} className={controlClass}>
            <option value="">Todos os tipos</option>
            {propertyTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Faixa de preço">
          <select
            name="preco"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={!bands.length}
            className={controlClass}
          >
            <option value="">{bands.length ? "Qualquer valor" : "Escolha comprar ou alugar"}</option>
            {bands.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </Field>

        {isPage && (
          <>
            <Field label="Quartos">
              <select name="quartos" defaultValue={defaults.quartos ?? ""} className={controlClass}>
                <option value="">Qualquer quantidade</option>
                {bedroomOptions.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Categoria">
              <select name="categoria" defaultValue={defaults.categoria ?? ""} className={controlClass}>
                <option value="">Todas as categorias</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Ordenar por">
              <select name="ordem" defaultValue={defaults.ordem ?? "recentes"} className={controlClass}>
                {sortOptions.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}

        <button type="submit" className={`${btn("navy", "lg")} mt-2 sm:col-span-2 lg:mt-0 ${isPage ? "lg:col-span-2" : "lg:col-span-1 lg:ml-2"}`}>
          <Search className="h-4 w-4" />
          {isPage ? "Filtrar" : "Buscar imóveis"}
        </button>
      </form>
    </div>
  );
}
