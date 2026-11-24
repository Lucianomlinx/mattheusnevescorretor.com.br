export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

/** 5511987654321 -> +55 (11) 98765-4321 */
export function formatPhone(digits: string): string {
  const d = digits.replace(/\D/g, "");
  if (d.length === 13 && d.startsWith("55")) {
    return `+55 (${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}`;
  }
  if (d.length === 12 && d.startsWith("55")) {
    return `+55 (${d.slice(2, 4)}) ${d.slice(4, 8)}-${d.slice(8)}`;
  }
  return digits;
}

/** Máscara de digitação para telefones brasileiros: (11) 98765-4321 */
export function maskPhoneInput(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

type PriceLike = { price: number; purpose: string; priceFrom?: boolean };

export function priceText(p: PriceLike): string {
  const base = formatBRL(p.price);
  const suffix = p.purpose === "aluguel" ? "/mês" : "";
  return `${p.priceFrom ? "A partir de " : ""}${base}${suffix}`;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export type MapLocation = {
  /** Valor para o parâmetro `q` do Google Maps (já sem codificação). */
  query: string;
  /** Texto legível para exibir; null quando o valor é só coordenadas/link. */
  label: string | null;
};

const COORDS = /(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/;

function validCoords(lat: string, lng: string): string | null {
  const a = parseFloat(lat);
  const b = parseFloat(lng);
  return Math.abs(a) <= 90 && Math.abs(b) <= 180 ? `${a},${b}` : null;
}

/**
 * Interpreta o campo "localização exata": endereço em texto, par `lat, lng`
 * ou link do Google Maps (extrai `@lat,lng`, `!3dLAT!4dLNG`, `q=`/`query=` ou `/place/Nome`).
 * Retorna null quando não há como montar um mapa exato (ex.: link curto).
 */
export function parseMapLocation(raw: string | null | undefined): MapLocation | null {
  const value = (raw ?? "").trim();
  if (!value) return null;

  if (/^https?:\/\//i.test(value)) {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      return null;
    }
    const at = value.match(/@(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/);
    const bang = value.match(/!3d(-?\d{1,3}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/);
    const hit = bang ?? at;
    const fromCoords = hit ? validCoords(hit[1], hit[2]) : null;
    if (fromCoords) return { query: fromCoords, label: null };

    const q = url.searchParams.get("q") ?? url.searchParams.get("query");
    if (q) {
      const c = q.match(COORDS);
      const coords = c && /^\s*-?[\d.]+\s*,\s*-?[\d.]+\s*$/.test(q) ? validCoords(c[1], c[2]) : null;
      return coords ? { query: coords, label: null } : { query: q, label: q };
    }
    const place = url.pathname.match(/\/maps\/place\/([^/]+)/);
    if (place) {
      const name = decodeURIComponent(place[1].replace(/\+/g, " "));
      return { query: name, label: name };
    }
    return null;
  }

  if (/^\s*-?\d{1,3}(?:\.\d+)?\s*,\s*-?\d{1,3}(?:\.\d+)?\s*$/.test(value)) {
    const c = value.match(COORDS)!;
    const coords = validCoords(c[1], c[2]);
    if (coords) return { query: coords, label: null };
  }

  return { query: value, label: value };
}
