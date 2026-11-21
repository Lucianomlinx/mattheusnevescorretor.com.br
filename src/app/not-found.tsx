import Link from "next/link";
import { btn } from "@/components/ui";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

export default function NotFound() {
  return (
    <>
      <Header />
      <main>
        <section className="bg-navy-950 px-5 pt-48 pb-32 text-center text-white">
          <p className="font-serif text-7xl text-gold-400 sm:text-8xl">404</p>
          <h1 className="mt-6 text-3xl sm:text-4xl">Esta página não foi encontrada</h1>
          <p className="mx-auto mt-4 max-w-md text-white/70">
            O imóvel ou a página que você procura pode ter sido vendido, alugado ou movido. Veja outras
            oportunidades.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/imoveis" className={btn("gold", "lg")}>
              Ver imóveis disponíveis
            </Link>
            <Link href="/" className={btn("outline-light", "lg")}>
              Voltar ao início
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
