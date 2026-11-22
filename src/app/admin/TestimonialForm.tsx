"use client";

import Link from "next/link";
import { useActionState } from "react";
import { btn } from "@/components/ui";
import type { Testimonial } from "@/db/schema";
import { saveTestimonial, type FormState } from "./actions";

const initial: FormState = { error: "" };
const input =
  "w-full rounded-xl border border-navy-900/15 bg-white px-4 py-3 text-[15px] outline-none focus:border-gold-500";

/** Cria um depoimento ou, quando `testimonial` é informado, edita o existente. */
export function TestimonialForm({ testimonial }: { testimonial?: Testimonial }) {
  const [state, action, pending] = useActionState(saveTestimonial, initial);
  const editing = !!testimonial;

  return (
    <form
      action={action}
      className="grid min-w-0 grid-cols-1 gap-4 rounded-3xl bg-white p-4 ring-1 ring-navy-900/6 sm:grid-cols-2 sm:p-8"
    >
      <h2 className="font-serif text-xl sm:col-span-2">
        {editing ? "Editar depoimento" : "Adicionar depoimento"}
      </h2>
      {editing && <input type="hidden" name="id" value={testimonial.id} />}

      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-navy-700">
        Nome do cliente
        <input
          name="name"
          required
          maxLength={80}
          defaultValue={testimonial?.name}
          placeholder="Ex.: Marcos e Aline Tavares"
          className={input}
        />
      </label>
      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-navy-700">
        Contexto (opcional)
        <input
          name="role"
          maxLength={100}
          defaultValue={testimonial?.role ?? ""}
          placeholder="Ex.: Comprador em Boa Viagem"
          className={input}
        />
      </label>
      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-navy-700 sm:col-span-2">
        Depoimento
        <textarea
          name="quote"
          required
          rows={4}
          minLength={20}
          maxLength={600}
          defaultValue={testimonial?.quote}
          placeholder="Texto do depoimento (20 a 600 caracteres)"
          className={input}
        />
      </label>
      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-navy-700">
        Nota
        <select name="rating" defaultValue={testimonial?.rating ?? 5} className={input}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "estrela" : "estrelas"}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2.5 self-end pb-3 text-sm text-navy-700">
        <input
          type="checkbox"
          name="active"
          defaultChecked={testimonial?.active ?? true}
          className="h-4 w-4 accent-[#b8975a]"
        />
        Exibir no site
      </label>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={btn("navy")}>
          {pending ? "Salvando..." : editing ? "Salvar alterações" : "Adicionar depoimento"}
        </button>
        {editing && (
          <Link href="/admin?tab=depoimentos" className="text-sm font-semibold text-navy-600 hover:underline">
            Cancelar edição
          </Link>
        )}
      </div>
    </form>
  );
}
