import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

const SESSION_COOKIE = "admin_session";
const TTL_MS = 12 * 60 * 60 * 1000;

const secret = () => process.env.ADMIN_PASSWORD ?? "";

/** O painel só funciona quando ADMIN_PASSWORD (mín. 8 caracteres) está definido no ambiente. */
export const adminEnabled = () => secret().length >= 8;

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

export function passwordMatches(input: string): boolean {
  if (!adminEnabled()) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(secret()).digest();
  return timingSafeEqual(a, b);
}

function tokenValid(token?: string | null): boolean {
  if (!token || !adminEnabled()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = sign(exp);
  if (sig.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return tokenValid(jar.get(SESSION_COOKIE)?.value);
}

export async function startSession(): Promise<void> {
  const exp = String(Date.now() + TTL_MS);
  const h = await headers();
  const jar = await cookies();
  jar.set(SESSION_COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    // Em produção o cookie nunca sai sem Secure, mesmo que o proxy omita o cabeçalho.
    secure: process.env.NODE_ENV === "production" || h.get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: TTL_MS / 1000,
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}
