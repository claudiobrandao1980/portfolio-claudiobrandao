# Portfólio — Claudio Brandão

Landing page de portfólio de **Claudio Brandão**, artista visual multimídia com atuação em **Cinema, Fotografia, Motion, 3D, Imagens por IA e Outros**.

- **Site publicado (Cloudflare Workers):** https://portfolio-claudiobrandao.brandao-claudio.workers.dev

## Estrutura do Projeto

```text
├── index.html          # Estrutura principal da landing page e Theater Modal
├── styles.css          # Sistema visual escuro cinematográfico e responsivo
├── data.js             # Catálogo centralizado de obras (6 eixos + série (re)trato)
├── main.js             # Filtros, player embutido (YouTube/Vimeo) e lightbox
├── assets/
│   └── retrato/        # Fotografias em alta resolução da série (re)trato
├── PDFs/               # Portfólios originais em PDF
├── wrangler.jsonc      # Configuração de deploy no Cloudflare Workers
├── .assetsignore       # Arquivos ignorados no upload de assets estáticos
└── .gitignore          # Arquivos ignorados pelo Git
```

## Como adicionar ou editar obras

Edite o arquivo `data.js` e adicione novos itens ao array `WORKS`, escolhendo o eixo (`cinema`, `fotografia`, `motion`, `3d`, `ia` ou `outros`) e o tipo de mídia (`youtube`, `vimeo`, `image` ou `link`).

## Publicar atualizações no Cloudflare

```powershell
npx wrangler deploy
```
