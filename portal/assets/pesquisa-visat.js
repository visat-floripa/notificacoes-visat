/* Pesquisa local no catálogo comum; funciona sem depender do menu da réplica. */
(function () {
  'use strict';

  function normalize(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  const base = new URL('../', document.currentScript.src);
  const words = value => normalize(value).replace(/\bnr\s*[-.]?\s*(\d+)/g, 'nr$1').match(/[a-z0-9]+/g) || [];
  const clean = value => value.replace(/\s+/g, ' ').trim();
  const sections = 'details, .nrs-grupo li, .dir-item, .cv-section, .orientacoes-intro, .work-guide, .contato, .equipe, .fale-visat';
  function key(node, index) {
    const num = node.matches('.pack-item') && node.querySelector('.pack-num');
    if (num) return 'pack-' + num.dataset.pagina;
    return node.dataset.agravo || node.id || 'bloco-' + index;
  }
  // Somente identificadores existentes, nunca seletores ou HTML da consulta.
  function reveal() {
    const id = new URLSearchParams(location.search).get('trecho');
    if (!id) return;
    const main = document.querySelector('main');
    if (!main) return;
    const target = Array.from(main.querySelectorAll(sections)).find((el,i) => key(el,i) === id);
    if (!target) return;
    const nr = target.querySelector('.legislacao-nrs-numero');
    if (nr) {
      const field = document.getElementById('legislacao-nrs-busca');
      if (field) {
        field.value = nr.textContent;
        field.dispatchEvent(new Event('input', {bubbles:true}));
      }
    }
    for (let el = target; el && el !== main; el = el.parentElement) {
      if (el.tagName === 'DETAILS') el.open = true;
    }
    requestAnimationFrame(() => {
      target.style.scrollMarginTop = '72px';
      target.scrollIntoView({block:'start'});
    });
  }
  if (location.search.includes('trecho=')) {
    if (document.readyState === 'complete') reveal();
    else window.addEventListener('load', reveal, {once:true});
  }

  function extract(page, html) {
    // O template inerte evita executar scripts ou carregar as fotos de outras páginas.
    const template = document.createElement('template');
    template.innerHTML = html;
    const main = template.content.querySelector('main');
    if (!main) throw new Error(page.file);
    main.querySelectorAll('script,style,svg,template,noscript').forEach(el => el.remove());
    const entries = [];
    const blocks = Array.from(main.querySelectorAll(sections));
    const text = el => clean(Array.from(el.querySelectorAll('[title],img[alt]'), a => a.title || a.alt).join(' ') + ' ' + el.textContent);
    main.querySelectorAll('*').forEach(el => el.after(' '));
    const full = text(main);
    blocks.forEach((el,i) => {
      const heading = el.querySelector('summary,h2,h3,.legislacao-nrs-numero');
      if (!heading) return;
      const pack = el.matches('.pack-item');
      const label = pack ? 'PACK · ' + el.querySelector('.pack-name').title + ' · pág. ' + el.querySelector('.pack-num').dataset.pagina
        : clean(heading.textContent);
      const copy = el.cloneNode(true);
      copy.querySelectorAll('details,.nrs-grupo li').forEach(child => child.remove());
      const content = (pack ? 'Material biológico exposição ' : '') + text(copy);
      entries.push({page,label,id:key(el,i),pack,content,terms:words(label+' '+content+' '+page.title)});
    });
    return {full,entries};
  }

  function initialize() {
    if (!document.documentElement.matches('.visat-inicio')) return;
    var portal = window.VisatPortal;
    if (!portal || !document.body || document.querySelector('.visat-pesquisa')) return;
    var target = document.querySelector('.replica-conteudo') || document.querySelector('main');
    if (!target) return;

    var section = document.createElement('section');
    section.className = 'visat-pesquisa';
    section.setAttribute('aria-label', 'Pesquisa do portal VISAT');
    var form = document.createElement('form');
    form.setAttribute('role', 'search');
    var input = document.createElement('input');
    input.type = 'search';
    input.name = 'q';
    input.maxLength = 120;
    input.placeholder = 'Pesquisar no portal';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'Pesquisar no portal VISAT');
    input.setAttribute('aria-controls', 'visat-pesquisa-resultados');
    var button = document.createElement('button');
    button.type = 'submit';
    button.textContent = 'Pesquisar';
    form.append(input, button);
    var status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    status.hidden = true;
    var results = document.createElement('ul');
    results.id = 'visat-pesquisa-resultados';
    results.hidden = true;
    results.style.cssText = 'list-style:none;padding:0;margin:6px 0;max-height: min(42vh,340px);overflow-y:auto';
    section.append(form, status, results);
    target.before(section);

    const catalog = portal.pages.map(page => ({page, label:page.title, terms:words(page.title+' '+page.terms)}));
    const targets = [];
    let indexing, pending = false, incomplete = false;
    async function loadPage(entry) {
      const file = entry.page.file === 'como-notificar.html' ? 'fichas/consulta-sites.html' : 'conteudo/'+entry.page.file;
      const response = await fetch(new URL(file,base));
      if (!response.ok) throw new Error(file);
      const {full, entries} = extract(entry.page, await response.text());
      entry.terms.push(...words(full));
      entry.content = full;
      targets.push(...entries);
    }
    function start() {
      if (indexing) return;
      pending = true;
      indexing = Promise.allSettled(catalog.map(loadPage)).then(tasks => {
        pending = false;
        incomplete = tasks.some(t => t.status === 'rejected');
        search();
      });
    }
    function score(entry, tokens) {
      const title = words(entry.label);
      let points = 0;
      for (const token of tokens) {
        if (!entry.terms.some(w => w.startsWith(token))) return -1;
        points += title.includes(token) ? 9 : title.some(w=>w.startsWith(token)) ? 6 : entry.terms.includes(token) ? 3 : 1;
      }
      return points + (entry.pack ? 4 : 0);
    }
    function search() {
      const tokens = words(input.value);
      results.replaceChildren();
      if (!tokens.length) {
        status.textContent = '';
        status.hidden = results.hidden = true;
        return;
      }
      start();
      const ranked = [...targets,...catalog].map(entry => ({entry,points:score(entry,tokens)}))
        .filter(r=>r.points>=0).sort((a,b)=>b.points-a.points || a.entry.label.localeCompare(b.entry.label,'pt-BR'));
      const seen = new Set();
      const found = [];
      for (const {entry} of ranked) {
        if (!entry.id && seen.has(entry.page.file)) continue;
        if (entry.id && !entry.pack && !tokens.some(t=>words(entry.label+' '+entry.content).some(w=>w.startsWith(t)))) continue;
        seen.add(entry.page.file);
        found.push(entry);
        if (found.length===10) break;
      }
      for (const entry of found) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = entry.id ? entry.label+' — '+(entry.pack?'Material biológico':entry.page.title) : entry.page.title;
        if (entry.id) {
          const url = new URL('conteudo/'+entry.page.file,base);
          url.searchParams.set('trecho',entry.id);
          if (portal.mode==='oficial') {
            url.searchParams.set('modo','oficial');
            link.target='_blank';
            link.rel='noopener';
          }
          link.setAttribute('data-visat-destino-direto','');
          link.href=url.href;
        } else {
          link.href=portal.url(entry.page.file);
          portal.prepareLink(link);
        }
        link.style.cssText = 'display:block;padding:9px 14px;margin:0 0 4px;border-radius:8px;line-height:1.4;white-space:normal;text-align:left;overflow-wrap:anywhere';
        item.appendChild(link);
        results.appendChild(item);
      }
      status.textContent = pending ? 'Pesquisando…' : (found.length ? found.length + (found.length===1?' sugestão':' sugestões') : 'Nenhum resultado. Tente outro assunto.') + (incomplete?' Busca parcial.':'');
      status.hidden = false;
      results.hidden = !found.length;
    }
    input.addEventListener('focus', start, {once:true});
    form.addEventListener('submit', function (event) { event.preventDefault(); search(); });
    input.addEventListener('input', search);
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { input.value = ''; search(); }
    });
  }

  // Ambos os scripts podem ser carregados antes ou depois de DOMContentLoaded.
  document.addEventListener('visat:ready', initialize, { once: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
  if (window.VisatPortal) window.VisatPortal.ready.then(initialize);
})();
