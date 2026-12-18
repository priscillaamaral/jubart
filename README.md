# JubArt

ERP fictício de distribuidora de livros, criado para testar o Surface (Pluggy). Todos os dados são inventados.

- **App publicado:** https://priscillaamaral.github.io/jubart/
- **Tecnologia:** React + Vite
- **Sidebar do Surface:** instalada com `npx @onesurface/surface-cli integrate --path . --resource pedidos --yes` (relatório em `.surface/integration-report.md`)

## Como funciona

- As telas de pedidos, catálogo e livrarias usam dados de exemplo guardados no navegador.
- O botão **Surface**, no canto inferior direito, abre a sidebar com o miniapp **A receber** (`public/surface/recebiveis.html`), registrado em `public/surface.capabilities.js`.
- O miniapp tenta ler `pedidos_totais` e `livrarias` pela API provisionada no Surface One (app JubArt 2). Se o navegador não conseguir ler a API, ele mostra os dados do próprio ERP e avisa a fonte na tela.
- A chave da API **não fica no repositório**. Em `public/surface.local.js` ela é lida do navegador, depois de informada na tela **Configurar Surface** do app.

## Desenvolvimento

```
npm install
npm run dev      # roda local
npm run build    # gera a pasta docs/, publicada pelo GitHub Pages
```
