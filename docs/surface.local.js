// Configuração da API provisionada no Surface One.
// A Surface CLI gera este arquivo com a chave e o mantém fora do git.
// Aqui a chave NÃO fica no arquivo: ela é lida do navegador de quem usa a página
// (tela "Configurar Surface" do app), para o repositório público não expor a chave.
(function () {
  var key = '';
  try { key = localStorage.getItem('jubart-surface-key') || ''; } catch (e) {}
  window.__SURFACE_CONFIG = {
    apiBase: 'https://api.onesurface.io/gw/jubart-2-f0ff12',
    apiKey: key,
    resource: 'pedidos'
  };
})();
