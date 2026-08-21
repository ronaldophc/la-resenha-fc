re# Design Handoff — La Resenha FC

Documento para ser entregue a um agente/dev (ex.: Claude) que vai **adaptar o site atual**
(https://laresenha.ronaldohortmann.tech/) para este novo design.

---

## 1. Contexto

- **Cliente:** La Resenha FC — clube amador de futsal/várzea de Prudentópolis-PR.
- **Design atual:** neo-brutalista (bordas pretas grossas, sombras duras deslocadas, verde/amarelo/escuro).
- **Design novo (alvo):** "Varsity Pro" — esportivo editorial, moderno e limpo, inspirado em site
  de clube profissional. Muito branco, blocos escuros de contraste, tipografia display condensada
  em caixa alta itálica, fotografia grande.
- **Objetivo:** substituir a linguagem brutalista pela nova, mantendo o mesmo conteúdo e as mesmas
  4 páginas.

### Regras de direção (não negociáveis)
1. Nada de borda preta grossa + sombra dura deslocada (neo-brutalismo). Remover 100%.
2. Nada de verde/amarelo-limão. A paleta é **vermelho / branco / dourado** (cores da logo) com
   um preto-avermelhado para blocos escuros.
3. Sombras são suaves e sutis (`shadow-sm`, `shadow-2xl shadow-black/20` só no card do hero).
4. Cantos: `rounded-lg` / `rounded-xl` / `rounded-2xl`. Botões e tags de destaque são **retos**
   (sem raio) para dar o ar de "varsity/estádio".
5. Todo texto de apoio/label/nav é **UPPERCASE com tracking largo**.

---

## 2. Tokens de cor (oklch)

Definir como CSS variables no tema (Tailwind v4 `@theme inline` + `:root`).

### Marca
| Token | Valor oklch | Aproximado | Uso |
|---|---|---|---|
| `--brand-dark` | `oklch(0.19 0.022 14)` | preto-avermelhado | fundo de nav, footer, hero, faixa social |
| `--brand-primary` | `oklch(0.505 0.19 27.5)` | vermelho do escudo | CTAs, tags, números de placar, hover de título |
| `--brand-accent` | `oklch(0.743 0.117 89.5)` | dourado | destaques sobre fundo escuro, link ativo da nav, botão "Sócio Torcedor" |

### Tema claro (`:root`) — base do site
```css
--radius: 0.5rem;
--background: oklch(1 0 0);
--foreground: oklch(0.21 0.03 264);
--card: oklch(1 0 0);
--card-foreground: oklch(0.21 0.03 264);
--popover: oklch(1 0 0);
--popover-foreground: oklch(0.21 0.03 264);
--primary: oklch(0.505 0.19 27.5);
--primary-foreground: oklch(0.98 0.003 247);
--secondary: oklch(0.97 0.006 247);
--secondary-foreground: oklch(0.21 0.03 264);
--muted: oklch(0.97 0.006 247);
--muted-foreground: oklch(0.55 0.02 264);
--accent: oklch(0.743 0.117 89.5);
--accent-foreground: oklch(0.21 0.02 30);
--destructive: oklch(0.577 0.245 27.325);
--destructive-foreground: oklch(0.984 0.003 247.858);
--border: oklch(0.92 0.004 264);
--input: oklch(0.92 0.004 264);
--ring: oklch(0.743 0.117 89.5);

--brand-dark: oklch(0.19 0.022 14);
--brand-primary: oklch(0.505 0.19 27.5);
--brand-accent: oklch(0.743 0.117 89.5);
```

### Tema escuro (`.dark`) — deltas
```css
--background: oklch(0.19 0.022 14);
--foreground: oklch(0.98 0.003 247);
--card: oklch(0.21 0.024 14);
--card-foreground: oklch(0.98 0.003 247);
--secondary: oklch(0.27 0.03 14);
--muted: oklch(0.27 0.03 14);
--muted-foreground: oklch(0.7 0.02 40);
--border: oklch(1 0 0 / 10%);
--input: oklch(1 0 0 / 15%);
/* primary, accent e ring permanecem iguais ao tema claro */
```

> Regra: componentes usam **tokens semânticos** (`bg-background`, `text-foreground`,
> `bg-brand-dark`, `text-brand-accent`). Nunca `text-white`/`bg-black` hardcoded, exceto dentro de
> blocos explicitamente escuros (nav, footer, hero) onde `text-white` é intencional.

---

## 3. Tipografia

- **Display:** `Bebas Neue` — títulos, nav, botões, placares.
- **Corpo:** `Barlow` — parágrafos, labels, metadados.

Carregar via `<link>` no `<head>` (Google Fonts), **não** via `@import` no CSS.

```css
--font-display: "Bebas Neue", sans-serif;
--font-body: "Barlow", sans-serif;
```

```css
@layer base {
  body { font-family: var(--font-body); }
  h1, h2, h3, h4, .font-display {
    font-family: var(--font-display);
    letter-spacing: 0.01em;
  }
}
```

### Escala
| Papel | Classes |
|---|---|
| H1 hero | `text-6xl md:text-8xl font-display font-bold uppercase italic leading-none` |
| H2 seção | `text-4xl md:text-5xl font-display font-bold uppercase tracking-tight` |
| H3 card | `text-2xl font-display font-bold uppercase leading-tight` |
| Label/tag | `text-[10px]/[11px] font-bold uppercase tracking-widest` |
| Nav | `text-sm font-semibold uppercase tracking-wider` |
| Corpo | `text-sm leading-relaxed text-slate-600` |
| Metadado | `text-xs uppercase tracking-widest text-slate-400` |

---

## 4. Layout global

- Container: `mx-auto max-w-7xl px-6`.
- Ritmo vertical de seção: `py-24` (hero: `py-14`).
- Alternância de fundo: branco → branco → `bg-slate-50` → branco → `bg-brand-dark`.
- Grids: notícias `md:grid-cols-3`; elenco `grid-cols-2 md:grid-cols-4`; hero `lg:grid-cols-12`
  (7 col conteúdo / 5 col card).

### Nav (sticky)
`sticky top-0 z-50 border-b border-white/10 bg-brand-dark text-white`, altura `h-20`.
Wordmark: `LA RESENHA` em branco + `FC` em `text-brand-accent`, `font-display uppercase italic`.
Links: hover e ativo em `text-brand-accent`. CTA "SÓCIO TORCEDOR" em `bg-brand-accent
text-brand-dark`, retangular, `text-xs font-bold uppercase tracking-widest`.
Mobile: hambúrguer de 3 barras, painel empilhado abaixo da barra.

### Footer
`bg-brand-dark text-white px-6 py-12`, três blocos em linha no desktop
(wordmark · redes sociais · copyright em `text-white/40`).

---

## 5. Páginas e seções

### Início (`/`)
1. **Hero + Próximo Confronto** — bloco `bg-brand-dark`. Esquerda (7 col): H1 em duas linhas com
   a segunda em `text-brand-accent`, abaixo foto do time `aspect-[21/9] rounded-xl
   ring-1 ring-white/10`. Direita (5 col): card branco `rounded-2xl p-8 shadow-2xl shadow-black/20`
   com header "PRÓXIMO CONFRONTO" + tag vermelha da competição, escudos circulares `size-16`,
   "VS" em display itálico cinza, lista LOCAL/DATA e botão full-width `bg-brand-primary` →
   hover `bg-brand-dark`.
2. **Últimas Notícias** — header com H2 + rótulo vermelho à direita, borda inferior. Grid de 3
   cards: imagem `aspect-[4/3] rounded-lg` com `group-hover:scale-105` (700ms), tag vermelha,
   título que vira vermelho no hover, data, resumo.
3. **Nossos Craques** — fundo `bg-slate-50`. H2 + subtítulo itálico, link "VER ELENCO COMPLETO"
   com `border-b-2 border-brand-accent`. Grid 2/4 de cartões `aspect-[3/4]`: foto com zoom no
   hover + overlay `bg-gradient-to-t from-brand-dark/80` revelando posição (dourada) e nome.
4. **Nossos Confrontos** — lista dentro de `rounded-2xl border border-slate-100 shadow-sm`; cada
   linha: badge de status `bg-brand-dark`, confronto em display com placar em vermelho, data/local
   à direita.
5. **Faixa social** — `bg-brand-dark`, título com `tracking-[0.2em]`, links em display com hover
   dourado.

### Elenco (`/elenco`)
Grid completo de jogadores usando o mesmo cartão de "Nossos Craques" (foto 3:4, overlay no hover
com posição + nome + número). Agrupar por posição se houver dado.

### Campeonatos (`/campeonatos`)
Tabelas de classificação (Grupo A / Grupo B) e chaveamento. Tabelas: cabeçalho `bg-brand-dark
text-white uppercase tracking-widest`, linhas zebradas com `border-slate-100`, linha do La Resenha
destacada com `text-brand-primary font-bold`.

### Patrocinadores (`/patrocinadores`)
Grid de logos em cartões brancos com `border border-slate-100 rounded-xl`, grayscale que ganha cor
no hover, mais um CTA final "Seja um patrocinador" em bloco `bg-brand-dark`.

---

## 6. Interações

- Transições de cor: `transition-colors` (padrão ~150ms).
- Zoom de imagem: `transition-transform duration-700 group-hover:scale-105`.
- Overlays: `opacity-0 → group-hover:opacity-100`, texto com `translate-y-2 → translate-y-0`.
- Sem animações de entrada pesadas; movimento discreto e rápido.

---

## 7. Acessibilidade e SEO

- Um único `<h1>` por página.
- `alt` descritivo em todas as imagens; `loading="lazy"` + `width`/`height` fora do hero.
- Cada rota com `title` (<60 chars), `description` (<160), `og:title`, `og:description`,
  `og:type: website`, `twitter:card: summary_large_image`.
- Contraste: dourado só sobre `brand-dark`; vermelho sobre branco; nunca dourado sobre branco em
  texto pequeno.

---

## 8. Checklist de adaptação

- [ ] Substituir tokens de cor antigos pelos oklch acima (claro + escuro).
- [ ] Trocar fontes para Bebas Neue + Barlow via `<link>` no head.
- [ ] Remover todas as bordas pretas grossas e sombras duras deslocadas.
- [ ] Reconstruir nav e footer escuros com wordmark bicolor.
- [ ] Refazer a home nas 5 seções descritas.
- [ ] Aplicar o cartão de jogador padrão no Elenco.
- [ ] Reestilizar tabelas de Campeonatos e grid de Patrocinadores.
- [ ] Revisar responsivo em 375 / 768 / 1440 px.
- [ ] Conferir metadados de cada rota.
