// Catálogo de funcionalidades da sidebar do Surface para a JubArt.
// O carregador oficial (surface-sidebar.js) aceita um catálogo próprio em window.__SURFACE_CAPABILITIES
// e abre cada funcionalidade em <data-host>/<id>?embed=sidebar.
// Aqui o miniapp "A receber" é servido pelo próprio site da JubArt (pasta surface/),
// por isso funciona em qualquer endereço, e não só em localhost:3000.
(function () {
  var base = new URL('surface', document.baseURI).href.replace(/\/$/, '');
  window.__SURFACE_CAPABILITIES = [
    { id: 'recebiveis.html', name: 'A receber', color: '#036cb2' },
    { id: 'boletos', name: 'Boletos', color: '#12b886', soon: true },
    { id: 'conciliacao', name: 'Conciliação', color: '#7048e8', soon: true },
    { id: 'pagamentos', name: 'Pagamentos', color: '#f76707', soon: true },
    { id: 'extratos', name: 'Extratos', color: '#1098ad', soon: true },
    { id: 'cobrancas', name: 'Cobranças', color: '#e8590c', soon: true }
  ];
  var loader = document.querySelector('script[src*="embed/surface-sidebar.js"]');
  if (loader) loader.setAttribute('data-host', base);
})();
