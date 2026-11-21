import { redirect } from "next/navigation";
import { adminEnabled, isAdmin } from "@/lib/admin-auth";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const enabled = adminEnabled();

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-[0_40px_80px_-40px_rgba(13,28,56,0.4)] ring-1 ring-navy-900/6 sm:p-10">
      <h1 className="text-3xl">Acesso restrito</h1>
      <p className="mt-2 text-sm text-navy-500">
        Entre para cadastrar e atualizar imóveis, ver contatos recebidos e gerenciar depoimentos.
      </p>
      {enabled ? (
        <LoginForm />
      ) : (
        <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
          O painel está desativado. Defina a variável de ambiente <code className="font-bold">ADMIN_PASSWORD</code>{" "}
          (mínimo de 8 caracteres) no arquivo <code className="font-bold">.env</code> e reinicie o servidor.
        </p>
      )}
    </div>
  );
}
