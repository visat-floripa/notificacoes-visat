/* VISAT — abre sempre a versão publicada mais nova da página.
 * O GitHub Pages manda o navegador guardar cada página por 10 minutos. Ao abrir, este
 * arquivo pergunta ao servidor se há versão mais nova e, se houver, recarrega uma única vez.
 * Não recarrega se a pessoa já estiver usando a página, nem duas vezes para a mesma versão.
 * Não incluir em ficha.html: um recarregamento apagaria dados digitados.
 */
(function () {
  'use strict';
  if (window.VisatAtualizar || !/^https?:$/.test(location.protocol) || !window.fetch) return;
  window.VisatAtualizar = true;
  var LIMITE = 6000;
  var inicio = Date.now();
  var emUso = false;
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input'].forEach(function (tipo) {
    addEventListener(tipo, function (evento) { if (evento.isTrusted) emUso = true; }, { capture: true, passive: true });
  });
  var aberta = Date.parse(document.lastModified);
  var endereco = location.href.split('#')[0];
  // no-cache: confirma com o servidor e já renova a cópia guardada pelo navegador.
  fetch(endereco, { cache: 'no-cache', credentials: 'same-origin' }).then(function (resposta) {
    var data = resposta.ok && resposta.headers.get('last-modified');
    var publicada = data ? Date.parse(data) : NaN;
    if (!(publicada > aberta) || emUso || Date.now() - inicio > LIMITE) return;
    var chave = 'visat-atualizada:' + location.pathname;
    if (sessionStorage.getItem(chave) === data) return;
    sessionStorage.setItem(chave, data);
    if (sessionStorage.getItem(chave) === data) location.reload();
  }).catch(function () { /* sem rede ou sem armazenamento: a página aberta continua valendo */ });
}());
