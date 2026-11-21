"use client";

import { useMemo, useState } from "react";
import { CalendarCheck } from "lucide-react";
import type { Property } from "@/db/schema";
import { btn, WhatsAppIcon } from "@/components/ui";
import { propertyMessage, waLink } from "@/lib/whatsapp";

const periods = [
  { value: "", label: "Qualquer período" },
  { value: "manhã", label: "Manhã" },
  { value: "tarde", label: "Tarde" },
  { value: "noite", label: "Noite" },
];

function todayLocal(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function ScheduleVisit({ property }: { property: Property }) {
  const [date, setDate] = useState("");
  const [period, setPeriod] = useState("");
  const min = useMemo(() => todayLocal(), []);

  const href = useMemo(() => {
    let extra = "Podemos combinar o melhor dia e horário para a visita?";
    if (date || period) {
      const [y, m, d] = date.split("-");
      const parts: string[] = [];
      if (date) parts.push(`no dia ${d}/${m}/${y}`);
      if (period) parts.push(`no período da ${period}`);
      extra = `Tenho preferência por visitar ${parts.join(" ")}. Esse horário está disponível?`;
    }
    return waLink(propertyMessage(property, "visita", extra));
  }, [date, period, property]);

  const field =
    "w-full rounded-xl border border-navy-900/12 bg-white px-4 py-3 text-sm font-medium text-navy-900 outline-none transition-colors focus:border-gold-500";

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-navy-900">
        <CalendarCheck className="h-5 w-5 text-gold-600" />
        Agende sua visita
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2 block sm:col-span-1 lg:col-span-2 xl:col-span-1">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-400">Data preferida</span>
          <input type="date" min={min} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
        </label>
        <label className="col-span-2 block sm:col-span-1 lg:col-span-2 xl:col-span-1">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-400">Período</span>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className={`${field} cursor-pointer`}>
            {periods.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${btn("gold", "lg")} mt-4 w-full`}>
        <WhatsAppIcon className="h-5 w-5" />
        Agendar visita pelo WhatsApp
      </a>
    </div>
  );
}
