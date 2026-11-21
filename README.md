# Mattheus Neves | Corretor de Imóveis — alto padrão no Recife

Next.js (App Router) + PostgreSQL (Drizzle ORM) + Tailwind CSS. Conversão principal via WhatsApp.

Dados reais já configurados (Instagram @mattheusnevescorretor e linktr.ee/mattheusneves):
nome, WhatsApp comercial (+55 81 9971-4699), catálogo do WhatsApp, Instagram, Threads,
Linktree, foto profissional e regiões de atuação (Boa Viagem, Piedade, Candeias, Paiva, Muro Alto e Carneiros).
Atua há 6 anos com médio e alto padrão; o texto do "Sobre" é o fornecido pelo próprio corretor.

**Pendentes:** número do CRECI-PE (o site exibe "CRECI-PE em atualização") e e-mail
(oculto enquanto não informado). Os **imóveis** ainda são demonstrativos, marcados como
"Exemplo" — substitua-os pelo portfólio real no painel `/admin`.

## Atualizar informações

Defina no `.env` (ou edite os padrões em `src/config/site.ts`):

| Variável | Exemplo |
| --- | --- |
| `NEXT_PUBLIC_BROKER_NAME` | `Mattheus Neves` |
| `NEXT_PUBLIC_BROKER_CRECI` | `CRECI-PE 12345-F` |
| `NEXT_PUBLIC_WHATSAPP` | `558199714699` (somente números, com DDI) |
| `NEXT_PUBLIC_INSTAGRAM` | `mattheusnevescorretor` |
| `NEXT_PUBLIC_EMAIL` | `contato@seudominio.com.br` |
| `NEXT_PUBLIC_SITE_URL` | `https://www.seudominio.com.br` |
| `NEXT_PUBLIC_BROKER_PHOTO` | `/images/mattheus-neves.jpg` (padrão) |
| `NEXT_PUBLIC_DEMO_MODE` | `false` remove os avisos de conteúdo demonstrativo |

As variáveis `NEXT_PUBLIC_*` são embutidas no build: rode o build novamente após alterá-las.

## Painel administrativo (`/admin`)

Defina `ADMIN_PASSWORD` (mínimo de 8 caracteres) no `.env`. No painel você pode:

- cadastrar, editar, ocultar, destacar e excluir imóveis (com envio de fotos);
- remover de uma só vez os imóveis demonstrativos;
- ver os contatos enviados pelos formulários;
- publicar depoimentos reais (somente com autorização do cliente).

## Banco de dados

Tabelas em `src/db/schema.ts` (`properties`, `leads`, `testimonials`, `media`, `settings`).
Aplique alterações com `npx drizzle-kit push`. Os imóveis demonstrativos são carregados
automaticamente uma única vez, se o portfólio estiver vazio.

## Estrutura

- `src/app/(site)` — páginas públicas (início, imóveis, detalhe, privacidade)
- `src/app/admin` — painel administrativo
- `src/app/api/contato` — formulário rápido (salva o contato e devolve o link do WhatsApp)
- `src/lib/whatsapp.ts` — mensagens automáticas personalizadas por interesse/imóvel
- `src/components/Logo.tsx` — monograma da marca (SVG) e favicon em `src/app/icon.svg`
- `src/lib/catalog.ts` — tipos, faixas de preço e categorias dos filtros
