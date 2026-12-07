# Portfólio — Claudio Brandão

Landing page de portfólio de **Claudio Brandão**, artista visual multimídia com atuação em **Cinema, Fotografia, Motion, 3D, Imagens por IA e Outros**.

- **Site publicado (Cloudflare Workers):** https://portfolio-claudiobrandao.brandao-claudio.workers.dev

## Estrutura do Projeto (Padrão Verama)

```text
├── assets/
│   └── images/
│       └── retrato/    # Fotografias em alta resolução da série (re)trato
├── css/
│   └── styles.css      # Sistema visual escuro cinematográfico e responsivo
├── docs/               # Portfólios originais em PDF
├── js/
│   ├── data.js         # Catálogo centralizado de obras (6 eixos + série (re)trato)
│   └── main.js         # Filtros, player embutido (YouTube/Vimeo) e lightbox
├── index.html          # Estrutura principal da landing page e Theater Modal
├── package.json        # Scripts Vite + Cloudflared
├── vite.config.js      # Configuração de build para dist/
└── wrangler.jsonc      # Configuração de deploy no Cloudflare Workers (./dist)
```

## Comandos

```powershell
# Desenvolvimento local (Vite com HMR em http://localhost:5173)
npm run dev

# Túnel público via Cloudflare Tunnel
npm run tunnel

# Build de produção (gera pasta dist/)
npm run build

# Publicar no Cloudflare Workers
npm run deploy
```

## Como adicionar ou editar obras

Edite o arquivo `js/data.js` e adicione novos itens ao array `WORKS`, escolhendo o eixo (`cinema`, `fotografia`, `motion`, `3d`, `ia` ou `outros`) e o tipo de mídia (`youtube`, `vimeo`, `image` ou `link`).
