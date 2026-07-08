# THS ADS — Landing Page

Landing page premium/editorial com animações cinematográficas (GSAP + ScrollTrigger + Lenis).
Estética inspirada em sites editoriais de F1: oliva escuro, off-white e verde neon.

## Como rodar

Qualquer servidor estático serve. Ex.:

```bash
npx serve -l 4173 .
```

## Estrutura das dobras

| # | Seção | ID | Animações |
|---|-------|----|-----------|
| 1 | Hero (clara, retrato central) | `#hero` | Efeito líquido no hover (canvas revela imagem de trás), hint de scroll |
| 2 | Transição pinned | `.heroPin` | Hero encolhe (scale 1 → 0.36), dobra escura surge atrás com 2 linhas gigantes (serifada lima ← / sans branca →), assinatura neon desenhada em stroke reveal |
| 3 | Carrossel horizontal | `#repertorio` | Scroll vertical vira horizontal, fundo transiciona oliva → verde acinzentado → off-white, parallax por peça (`data-speed`), contador 01/08 |
| 4 | Manifesto | `#manifesto` | Reveal por linha (máscara), grifado verde animado na palavra "anunciar", stats |
| 5 | Encontro Criativo × Performance | `#fluxo` | Laterais entram das bordas (pinned scrub), título com grifado em "fluxo", 2 cards com hover |
| 6 | Serviços | `#servicos` | Lista editorial com hover (padding, bg neon suave) + imagem preview que segue o mouse |
| 7 | Arquivo de campanhas | `#arquivo` | Grid escuro de cards com aba/ano em neon (estilo coleção de capacetes), flutuação sutil das peças, bloco "ver mais" com ícone + serifa + botão |
| 8 | Resultados | `#resultados` | Colagem de imagens com parallax (`data-fpar`), sticker "+R$81K" em neon, título misto sans/serifa |
| 9 | Parceiros & Projetos | `#parceiros` | Palavra script "Collabs" gigante em neon revelada como se escrita (clip-path), marquee infinito de logos |
| 10 | Sociais | `#sociais` | Leque de publicações que abre com elastic ao entrar na tela, links de redes |
| 11 | CTA final | `#contato` | Fundo oliva, grifado em "ESCALAR?", botão magnético, assinatura decorativa |
| 12 | Footer final | `.footer` | Card escuro arredondado sobre degradê neon, assinatura desenhada, headline "SEMPRE ELEVANDO O PADRÃO" com retrato sobreposto, colunas de links, marquee, botão "PROPOSTAS COMERCIAIS" |

## Como trocar as imagens

Todos os placeholders estão em `assets/` — **substitua o arquivo mantendo o nome** (pode
trocar `.svg` por `.jpg`/`.png`/`.webp`, atualizando a extensão no `index.html`):

| Arquivo | Onde aparece | Proporção sugerida |
|---------|--------------|--------------------|
| `hero-front.svg` | Retrato principal da hero | 3:4 (ex. 900×1200) |
| `hero-back.svg` | Imagem revelada no hover líquido | 3:4 (mesma da frente) |
| `gal-01…08.svg` | Carrossel horizontal | variadas (ver SVG) |
| `side-left.svg` | Dobra 5 — lado criativo | 4:5 |
| `side-right.svg` | Dobra 5 — lado performance | 4:5 |
| `case-01…04.svg` | Grid do arquivo (peça central de cada card) | 3:2 (ex. 960×640) |
| `feat-main.svg` | Resultados — foto principal | 3:4 |
| `feat-side.svg` | Resultados — detalhe recortado na borda direita | ~4:5 |
| `feat-small.svg` | Resultados — produto/print menor | 4:5 |
| `soc-01…05.svg` | Leque de publicações dos sociais | 3:4 (ex. 600×760) |
| `footer-hero.svg` | Retrato/elemento central do footer final | ~4:5 |

Os "logos" dos parceiros no marquee são texto (`.marquee__inner span` no `index.html`) —
troque pelos nomes/SVGs reais dos clientes.

Classes úteis no carrossel: `mono` (P&B), `tint` (overlay verde), `piece--high/--low`
(deslocamento vertical), `data-speed` (parallax: <1 mais lento, >1 mais rápido).

## Para editar

- **WhatsApp**: trocar `5500000000000` nos links `wa.me` do `index.html`.
- **Cores**: variáveis em `css/styles.css` (`:root`) — `--olive`, `--off`, `--neon`.
- **Assinatura**: o path SVG `[data-sig-path]` no `index.html` (e a cópia decorativa no CTA).
  Para usar a sua assinatura real, vetorize-a e cole o `d` do path — a animação de
  desenho funciona com qualquer path.
- **Grifado verde**: componente `.hl` — basta envolver a palavra:
  ```html
  <span class="hl"><span class="hl__text">PALAVRA</span>
    <svg class="hl__svg" viewBox="0 0 320 90" preserveAspectRatio="none">
      <path d="M10 58 C64 36 128 28 186 33 C244 38 292 52 312 44 M22 68 C92 52 204 42 302 56"
            fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/>
    </svg>
  </span>
  ```
