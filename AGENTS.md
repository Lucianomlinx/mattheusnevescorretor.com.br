<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Regras de layout e responsividade (permanentes)

### 1. Mobile-first, fluxo normal
- Abaixo de `lg`, monte layouts com `flex`/`grid` em fluxo normal. Evite `absolute` com offsets fixos (`top-[11rem]`, `top-[59svh]`…): eles quebram em outras alturas e sobrepõem texto, foto e botões.
- Para sobrepor texto e imagem, empilhe os dois na mesma célula de grid (`col-start-1 row-start-1`) em vez de usar `absolute`.
- Textos e badges nunca encostam nem passam por cima de rostos/fotos.

### 2. Primeira dobra e viewports
- Seções full-screen no mobile usam `min-h-[100svh]` (não `100vh`).
- Título, CTAs e elementos flutuantes (botão do WhatsApp) não se sobrepõem em larguras de 360–430px com alturas ≥ 667px. Reserve espaço inferior para o botão flutuante.
- Use `mt-auto` para ancorar blocos no fim da dobra, em vez de posicionar por coordenada.

### 3. Tipografia e espaçamento
- Títulos com tamanho fluido (`text-[clamp(...)]`) ajustado para não quebrar em várias linhas estreitas.
- Padding e gap equilibrados: sem vãos grandes entre header, conteúdo e botões. Prefira `clamp()`/`svh` com limites a valores fixos altos.

### 4. Imagens
- Fotos de imóveis e retratos com proporção controlada (`aspect-*` ou `h-[clamp(...)]` com limite máximo) e `object-cover`/`object-contain` + `object-position` adequados; nada gigante ou cortado de forma brusca na primeira dobra.
- Mantenha `unoptimized` onde já existe em fotos críticas (`/images/inicio.webp`, `/fotos/sobre.webp`).
- As imagens de `public/` já estão comprimidas no limite do visualmente idêntico (PSNR ≥ 35,5 dB) e dimensionadas para o maior display real × DPR. Não as re-exporte a partir de originais sem recomprimir, e não aumente as dimensões sem necessidade: o deploy Cloudflare serve `public/` sem otimização enquanto não existir o binding `images` no `wrangler.jsonc`.

### 5. Preservação e validação
- Ajustes mobile não podem alterar o desktop: mudanças só sem prefixo quando o `lg:` já sobrescreve, ou com `max-lg:`.
- Ao final de toda edição, rode `npm run typecheck` e `npm run lint`.
