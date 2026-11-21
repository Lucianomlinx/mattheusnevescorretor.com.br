import type { Metadata } from "next";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: `Como ${site.name} coleta, utiliza e protege os dados pessoais informados neste site, em conformidade com a LGPD.`,
  alternates: { canonical: "/privacidade" },
};

const sections = [
  {
    title: "1. Dados que coletamos",
    body: "Coletamos apenas as informações que você fornece voluntariamente nos formulários do site: nome, número de WhatsApp, interesse (comprar, vender, alugar ou investir), imóvel de interesse e eventual mensagem.",
  },
  {
    title: "2. Para que usamos seus dados",
    body: "Os dados são utilizados exclusivamente para retornar seu contato, apresentar imóveis compatíveis com seu perfil, agendar visitas e conduzir a negociação imobiliária. Não vendemos nem compartilhamos suas informações para fins de publicidade de terceiros.",
  },
  {
    title: "3. Contato pelo WhatsApp",
    body: "Ao clicar em botões de atendimento, você é direcionado ao WhatsApp, serviço de terceiros sujeito aos próprios termos e à política de privacidade da plataforma.",
  },
  {
    title: "4. Armazenamento e segurança",
    body: "Os dados são armazenados em ambiente protegido e mantidos pelo tempo necessário para o atendimento ou para cumprimento de obrigações legais e regulatórias da atividade de corretagem de imóveis.",
  },
  {
    title: "5. Seus direitos (LGPD)",
    body: "Nos termos da Lei nº 13.709/2018 (LGPD), você pode solicitar a confirmação de tratamento, acesso, correção, anonimização ou exclusão dos seus dados, bem como revogar o consentimento a qualquer momento.",
  },
  {
    title: "6. Cookies",
    body: "Este site utiliza apenas recursos técnicos essenciais ao seu funcionamento. Caso ferramentas de análise ou publicidade sejam adicionadas, esta política será atualizada.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="bg-navy-950 pt-44 pb-20 text-white">
        <div className="container-x">
          <p className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">
            <span className="h-px w-8 bg-gold-500" aria-hidden="true" />
            Informações legais
          </p>
          <h1 className="text-4xl leading-tight sm:text-5xl">Política de privacidade</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/70">
            Transparência sobre como cuidamos das suas informações.
          </p>
        </div>
      </section>

      <section className="container-x py-16 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-10">
          {sections.map((s) => (
            <article key={s.title}>
              <h2 className="text-2xl text-navy-900">{s.title}</h2>
              <p className="mt-3 text-[17px] leading-relaxed text-navy-600">{s.body}</p>
            </article>
          ))}
          <article className="rounded-2xl bg-white p-7 ring-1 ring-navy-900/8">
            <h2 className="text-2xl text-navy-900">Responsável pelo tratamento</h2>
            <p className="mt-3 leading-relaxed text-navy-600">
              {site.name} — {site.creciLabel}.
              <br />
              Para exercer seus direitos ou tirar dúvidas, entre em contato pelo{" "}
              {site.email ? (
                <a className="font-semibold text-navy-900 underline underline-offset-4" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              ) : (
                <a
                  className="font-semibold text-navy-900 underline underline-offset-4"
                  href={`https://wa.me/${site.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              )}
              .
            </p>
          </article>
          {site.demo && (
            <p className="text-xs italic text-navy-400">
              Texto-modelo apresentado para fins demonstrativos. Revise-o com assessoria jurídica antes da publicação oficial do site.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
