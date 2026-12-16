(() => {
  const filtro = document.querySelector('#legislacao-nrs-filtro');
  const campo = filtro.querySelector('input');
  const resultado = filtro.querySelector('[role="status"]');
  const lista = document.querySelector('#legislacao-nrs-lista');

  const normalizar = texto => texto.normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase().trim().replace(/\s+/g, ' ');

  const normas = Array.from(lista.querySelectorAll('li'), linha => ({
    linha,
    numero: Number(linha.querySelector('.legislacao-nrs-numero').textContent.slice(3)),
    texto: normalizar(linha.textContent)
  }));

  for (const { linha } of normas) {
    const link = linha.querySelector('a');
    const nome = link.querySelector('span:nth-child(2)');
    link.title = nome.textContent.trim();
  }

  const grupos = Array.from(lista.querySelectorAll('.nrs-grupo'));
  const temas = document.querySelector('.nrs-temas');
  const botoes = Array.from(temas.querySelectorAll('button'));

  // A busca percorre todos os temas; escolher um tema limpa a busca.
  function mostrar(tema, consulta) {
    const buscaNumerica = consulta.match(/^(?:nr\s*-?\s*)?(\d+)$/);
    let visiveis = 0;

    for (const norma of normas) {
      const corresponde = buscaNumerica
        ? norma.numero === Number(buscaNumerica[1])
        : norma.texto.includes(consulta);
      norma.linha.hidden = !corresponde;
      visiveis += Number(corresponde);
    }

    for (const grupo of grupos) {
      grupo.hidden = (tema && grupo.id !== tema) || !grupo.querySelector('li:not([hidden])');
    }
    for (const botao of botoes) botao.setAttribute('aria-pressed', String(botao.dataset.tema === tema));

    lista.hidden = visiveis === 0;
    resultado.textContent = !consulta ? '' : visiveis === 0 ? 'Nenhuma norma encontrada.'
      : visiveis === 1 ? '1 norma encontrada.' : visiveis + ' normas encontradas.';
  }

  campo.addEventListener('input', () => mostrar('', normalizar(campo.value)));
  temas.addEventListener('click', evento => {
    const botao = evento.target.closest('button');
    if (!botao) return;
    campo.value = '';
    mostrar(botao.dataset.tema, '');
  });

  lista.hidden = false;
  filtro.hidden = false;
  temas.hidden = false;
})();
