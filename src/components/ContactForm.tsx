"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { btn, WhatsAppIcon } from "@/components/ui";
import { interestOptions, type Interest } from "@/lib/whatsapp";
import { maskPhoneInput } from "@/lib/format";

type Status = "idle" | "sending" | "done" | "error";

export function ContactForm({
  tone = "light",
  defaultInterest = "comprar",
  propertyCode,
  source,
  submitLabel = "Enviar e continuar no WhatsApp",
}: {
  tone?: "dark" | "light";
  defaultInterest?: Interest;
  propertyCode?: string;
  source: string;
  submitLabel?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [waUrl, setWaUrl] = useState("");
  const [phone, setPhone] = useState("");

  const dark = tone === "dark";
  const input = dark
    ? "field-dark border-white/15 bg-white/[0.07] text-white focus:border-gold-400 focus:bg-white/10 [&>option]:text-navy-900"
    : "border-navy-900/12 bg-white text-navy-900 placeholder:text-navy-300 focus:border-gold-500";
  const label = dark ? "text-white/70" : "text-navy-600";
  const base =
    "w-full rounded-xl border px-4 py-3.5 text-[15px] outline-none transition-colors";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      phone,
      interest: String(data.get("interest") ?? defaultInterest),
      message: String(data.get("message") ?? "").trim(),
      website: String(data.get("website") ?? ""),
      propertyCode,
      source,
    };

    if (payload.name.length < 2) {
      setError("Informe seu nome para continuarmos.");
      setStatus("error");
      return;
    }
    if (payload.phone.replace(/\D/g, "").length < 10) {
      setError("Informe um WhatsApp válido, com DDD.");
      setStatus("error");
      return;
    }

    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; whatsappUrl?: string; error?: string };
      if (!res.ok || !json.ok || !json.whatsappUrl) {
        throw new Error(json.error || "Não foi possível enviar agora. Tente novamente.");
      }
      setWaUrl(json.whatsappUrl);
      setStatus("done");
      const win = window.open(json.whatsappUrl, "_blank", "noopener,noreferrer");
      if (!win) {
        // Pop-up bloqueado: o botão de continuar fica visível na confirmação.
      }
      form.reset();
      setPhone("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível enviar agora.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div
        className={`rounded-2xl p-8 text-center ${
          dark ? "bg-white/[0.07] text-white ring-1 ring-white/15" : "bg-white text-navy-900 ring-1 ring-navy-900/8"
        }`}
        role="status"
      >
        <CheckCircle2 className="mx-auto h-12 w-12 text-gold-500" />
        <h3 className="mt-4 text-2xl">Tudo pronto!</h3>
        <p className={`mx-auto mt-2 max-w-sm text-sm leading-relaxed ${dark ? "text-white/70" : "text-navy-600"}`}>
          Preparamos sua mensagem no WhatsApp. Caso a conversa não tenha aberto, use o botão abaixo.
        </p>
        <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`${btn("whatsapp")} mt-6`}>
          <WhatsAppIcon className="h-5 w-5" />
          Continuar no WhatsApp
        </a>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className={`mt-4 block w-full text-xs font-semibold underline-offset-4 hover:underline ${
            dark ? "text-white/60" : "text-navy-500"
          }`}
        >
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {/* Campo isca contra robôs: deve permanecer vazio */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Não preencha este campo
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={`mb-2 block text-xs font-semibold uppercase tracking-[0.16em] ${label}`}>Seu nome</span>
          <input name="name" autoComplete="name" required placeholder="Seu nome completo" className={`${base} ${input}`} />
        </label>
        <label className="block">
          <span className={`mb-2 block text-xs font-semibold uppercase tracking-[0.16em] ${label}`}>Seu WhatsApp</span>
          <input
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => setPhone(maskPhoneInput(e.target.value))}
            placeholder="(00) 00000-0000"
            className={`${base} ${input}`}
          />
        </label>
      </div>

      <label className="block">
        <span className={`mb-2 block text-xs font-semibold uppercase tracking-[0.16em] ${label}`}>Como podemos ajudar?</span>
        <select name="interest" defaultValue={defaultInterest} className={`${base} ${input} cursor-pointer`}>
          {interestOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className={`mb-2 block text-xs font-semibold uppercase tracking-[0.16em] ${label}`}>
          Mensagem <span className="font-normal normal-case tracking-normal opacity-70">(opcional)</span>
        </span>
        <textarea
          name="message"
          rows={3}
          maxLength={800}
          placeholder="Conte um pouco sobre o que você procura: região, tipo de imóvel, orçamento..."
          className={`${base} ${input} resize-none`}
        />
      </label>

      {status === "error" && (
        <p
          role="alert"
          className={`rounded-lg px-4 py-3 text-sm ${dark ? "bg-red-500/15 text-red-200" : "bg-red-50 text-red-700"}`}
        >
          {error}
        </p>
      )}

      <button type="submit" disabled={status === "sending"} className={`${btn("gold", "lg")} w-full`}>
        {status === "sending" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-4 w-4" />}
        {status === "sending" ? "Enviando..." : submitLabel}
      </button>
      <p className={`text-center text-xs leading-relaxed ${dark ? "text-white/50" : "text-navy-400"}`}>
        Ao enviar, você concorda com o uso dos dados para retorno do atendimento, conforme nossa{" "}
        <a href="/privacidade" className="underline underline-offset-2">
          política de privacidade
        </a>
        .
      </p>
    </form>
  );
}
