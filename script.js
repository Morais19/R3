/* =========================================================
   R3 Construções — script do site
   ---------------------------------------------------------
   EDITE AQUI: dados da empresa (EMPRESA) e lista de obras (OBRAS).
   O resto do arquivo não precisa ser alterado.
   ========================================================= */
'use strict';

const EMPRESA = {
  whatsapp: '5561900000000',            // 55 + DDD + número, só dígitos
  whatsappTexto: '(61) 9 0000-0000',
  email: 'contato@r3construcoes.com.br',
  instagram: '@r3construcoes',
  instagramUrl: 'https://www.instagram.com/r3construcoes',
  endereco: 'R. Bate Couro, 258, Luziânia-GO',
  // Mapa: o que digitaria na busca do Google Maps (endereço completo ou nome da empresa no Maps)
  mapa: 'R. Bate Couro, 258, Luziânia, GO',
  horario: 'Segunda a sexta, [8h às 18h]',
  rtNome: '[Nome do engenheiro]',
  rtRegistro: 'CREA-GO [00000]',
  cnpj: '[00.000.000/0001-00]',
  mensagemPadrao: 'Olá! Vim pelo site da R3 Construções e gostaria de um orçamento.',
};

/* Fotos:
   - Ilustrativa do Unsplash: 'unsplash:<código da foto>'
   - Foto real (recomendado): salve em img/obras/<pasta>/ as versões nome-640.webp e
     nome-1024.webp e escreva 'img/obras/<pasta>/nome'.
   A primeira foto de cada obra é a capa.
   Cliente, área, duração e entrega abaixo são DADOS DE EXEMPLO: troque pelos reais. */
const OBRAS = [
  { titulo: 'Sobrado contemporâneo', tipo: 'Residencial', local: 'Luziânia-GO',
    cliente: 'Família Souza', area: '280 m²', duracao: '11 meses', entrega: '2025',
    descricao: 'Sobrado de dois pavimentos com quatro suítes, área gourmet e garagem para três carros.',
    servicos: ['Fundação', 'Estrutura', 'Alvenaria', 'Cobertura', 'Instalações', 'Acabamento'],
    fotos: [
    ['unsplash:1768609094528-18b8aaaad170', 'Sobrado contemporâneo concluído, com palmeira na frente'],
    ['unsplash:1508450859948-4e04fabaa4ea', 'Estrutura de concreto em andamento'],
    ['unsplash:1629608564457-5d74829a9e14', 'Tijolos separados para a alvenaria'],
  ] },
  { titulo: 'Casa com piscina', tipo: 'Residencial', local: 'Luziânia-GO',
    cliente: 'Família Almeida', area: '210 m²', duracao: '9 meses', entrega: '2024',
    descricao: 'Casa térrea com piscina de 8 m, varanda integrada à sala e telhado embutido.',
    servicos: ['Fundação', 'Estrutura', 'Alvenaria', 'Cobertura', 'Piscina', 'Acabamento'],
    fotos: [
    ['unsplash:1580587771525-78b9dba3b914', 'Casa moderna com piscina'],
    ['unsplash:1768677903496-becc4be07258', 'Armação de ferragem da laje'],
    ['unsplash:1600596542815-ffad4c1539a9', 'Fachada branca com piscina'],
  ] },
  { titulo: 'Casa térrea', tipo: 'Residencial', local: 'Valparaíso de Goiás',
    cliente: 'Família Ribeiro', area: '142 m²', duracao: '7 meses', entrega: '2024',
    descricao: 'Casa de três quartos em lote de condomínio, com fachada em madeira e pé-direito duplo na sala.',
    servicos: ['Fundação', 'Estrutura', 'Alvenaria', 'Cobertura', 'Acabamento'],
    fotos: [
    ['unsplash:1628744448840-55bdb2497bd4', 'Casa térrea moderna com detalhes em madeira'],
    ['unsplash:1531834685032-c34bf0d84c77', 'Equipe trabalhando na estrutura'],
  ] },
  { titulo: 'Edifício comercial', tipo: 'Comercial', local: 'Luziânia-GO',
    cliente: 'Grupo [empresa]', area: '1.150 m²', duracao: '18 meses', entrega: '2025',
    descricao: 'Prédio de três pavimentos com lojas no térreo e salas comerciais nos andares de cima.',
    servicos: ['Fundação', 'Estrutura', 'Alvenaria', 'Cobertura', 'Instalações', 'Fachada'],
    fotos: [
    ['unsplash:1602757115429-b4190ae087be', 'Edifício comercial em construção, com guindaste'],
    ['unsplash:1536895058696-a69b1c7ba34f', 'Pavimentos em construção'],
    ['unsplash:1599707254554-027aeb4deacd', 'Guindaste ao lado do prédio'],
  ] },
  { titulo: 'Reforma de cozinha', tipo: 'Reforma', local: 'Luziânia-GO',
    cliente: 'Família Costa', area: '24 m²', duracao: '45 dias', entrega: '2025',
    descricao: 'Cozinha aberta para a sala, com ilha, troca de revestimentos e nova instalação hidráulica.',
    servicos: ['Demolição', 'Instalações', 'Revestimentos', 'Marcenaria'],
    fotos: [
    ['unsplash:1701421047855-d7bafd8d6f69', 'Cozinha reformada com ilha escura'],
    ['unsplash:1502005097973-6a7082348e28', 'Cozinha clara com ilha e portas de vidro'],
    ['unsplash:1556912173-3bb406ef7e77', 'Bancada com revestimento sextavado'],
  ] },
  { titulo: 'Ampliação residencial', tipo: 'Reforma', local: 'Cidade Ocidental',
    cliente: 'Família Pereira', area: '65 m²', duracao: '4 meses', entrega: '2024',
    descricao: 'Ampliação com suíte e escritório no fundo do lote, sem interromper o uso da casa.',
    servicos: ['Fundação', 'Estrutura', 'Alvenaria', 'Cobertura', 'Acabamento'],
    fotos: [
    ['unsplash:1523217582562-09d0def993a6', 'Casa branca após a ampliação'],
    ['unsplash:1587582423116-ec07293f0395', 'Profissional na estrutura da ampliação'],
  ] },
];

/* ======================= daqui para baixo, não precisa editar ======================= */

const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
const limitar = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
const linkZap = (msg) => `https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent(msg)}`;

/** src/srcset de uma foto do Unsplash ou de uma foto local. */
function fontes(foto) {
  if (foto.startsWith('unsplash:')) {
    const base = `https://images.unsplash.com/photo-${foto.slice(9)}?auto=format&fit=crop&q=70`;
    return { src: `${base}&w=1200`, srcset: [480, 800, 1200, 1800].map((w) => `${base}&w=${w} ${w}w`).join(', ') };
  }
  return { src: `${foto}-1024.webp`, srcset: `${foto}-640.webp 640w, ${foto}-1024.webp 1024w` };
}

function criarImagem(foto, alt, { sizes = '100vw', lazy = true, classe = '' } = {}) {
  const img = new Image();
  Object.assign(img, fontes(foto), { sizes, alt, decoding: 'async' });
  if (lazy) img.loading = 'lazy';
  if (classe) img.className = classe;
  return img;
}

/** Um único laço de rolagem para todo o site (barato: roda no máximo uma vez por quadro). */
const aoRolar = [];
let quadroAgendado = false;
function agendar() {
  if (quadroAgendado) return;
  quadroAgendado = true;
  requestAnimationFrame(() => { quadroAgendado = false; aoRolar.forEach((fn) => fn()); });
}
window.addEventListener('scroll', agendar, { passive: true });
window.addEventListener('resize', agendar);

/* ---------- Dados da empresa na página ---------- */
function preencherEmpresa() {
  $$('[data-empresa]').forEach((el) => { const v = EMPRESA[el.dataset.empresa]; if (v) el.textContent = v; });
  $$('[data-link]').forEach((a) => {
    const tipo = a.dataset.link;
    if (tipo === 'whatsapp') Object.assign(a, { href: linkZap(a.dataset.msg || EMPRESA.mensagemPadrao), target: '_blank', rel: 'noopener' });
    if (tipo === 'email') a.href = `mailto:${EMPRESA.email}`;
    if (tipo === 'rota') a.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(EMPRESA.mapa)}`;
    if (tipo === 'instagram') Object.assign(a, { href: EMPRESA.instagramUrl, target: '_blank', rel: 'noopener' });
  });
  const mapa = $('[data-mapa]');
  if (mapa) mapa.src = `https://maps.google.com/maps?q=${encodeURIComponent(EMPRESA.mapa)}&z=15&output=embed`;
  $$('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
}

/* ---------- Abertura: a casa sobe enquanto as fases passam pela tela ----------
   A página rola livre. Cada fase (texto) controla uma etapa do desenho: quando
   o texto atravessa o meio da tela, a etapa correspondente é desenhada. */
function iniciarObraViva() {
  const raiz = $('[data-obra-viva]');
  if (!raiz) return;
  const fases = $$('.fase', raiz);
  const marcadores = $$('[data-marcadores] li', raiz);

  if (movimentoReduzido.matches) {
    document.documentElement.classList.add('no-movimento');
    marcadores.forEach((m) => m.classList.add('feita'));
    return;
  }

  const atualizar = () => {
    const altura = window.innerHeight;
    if (raiz.getBoundingClientRect().bottom < 0) return;          // seção já passou
    const linha = altura * (window.innerWidth <= 900 ? 0.7 : 0.55); // ponto de leitura
    let atual = -1;
    fases.forEach((fase, i) => {
      const r = fase.getBoundingClientRect();
      // 0 quando o topo do texto chega na linha de leitura, 1 quando metade dele passou
      const t = limitar((linha - r.top) / (r.height * 0.45));
      if (i < 5) {
        raiz.style.setProperty(`--t${i + 1}`, t.toFixed(3));
        marcadores[i].classList.toggle('feita', t >= 1);
      } else {
        raiz.style.setProperty('--tf', t.toFixed(3));
      }
      if (t > 0) atual = i;
      fase.classList.toggle('ativa', r.top < linha && r.bottom > altura * 0.2);
    });
    marcadores.forEach((m, i) => m.classList.toggle('atual', i === atual && atual < 5));
  };
  aoRolar.push(atualizar);
  atualizar();
}

/* ---------- Processo: a linha avança e cada passo acende quando é alcançado ---------- */
function iniciarPassos() {
  const lista = $('[data-passos]');
  if (!lista) return;
  const itens = $$('li', lista);
  if (movimentoReduzido.matches) { itens.forEach((li) => li.classList.add('chegou')); return; }
  const vertical = window.matchMedia('(max-width: 1000px)');
  const atualizar = () => {
    const r = lista.getBoundingClientRect();
    const h = window.innerHeight;
    if (r.bottom < -200 || r.top > h + 200) return;
    let p;
    if (vertical.matches) p = limitar((h * 0.7 - r.top) / r.height);
    else p = limitar((h * 0.85 - r.top) / (h * 0.45));
    lista.style.setProperty('--p', p.toFixed(3));
    itens.forEach((li, i) => {
      const alvo = vertical.matches ? (li.offsetTop + 20) / r.height : i / itens.length + 0.02;
      li.classList.toggle('chegou', p >= alvo);
    });
  };
  aoRolar.push(atualizar);
  atualizar();
}

/* ---------- Doca: régua de progresso, seção atual e menu do celular ---------- */
function iniciarDoca() {
  const doca = $('[data-doca]');
  const links = $('#doca-links');
  const botao = $('.doca__menu');

  aoRolar.push(() => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    doca.style.setProperty('--progresso', total > 0 ? limitar(window.scrollY / total).toFixed(4) : 0);
  });

  const abrir = (aberto) => {
    botao.setAttribute('aria-expanded', aberto);
    botao.textContent = aberto ? 'Fechar' : 'Menu';
    links.classList.toggle('aberto', aberto);
  };
  botao.addEventListener('click', () => abrir(botao.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('click', (e) => { if (!doca.contains(e.target)) abrir(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && links.classList.contains('aberto')) { abrir(false); botao.focus(); } });

  // Marca a seção visível; no topo da página nenhuma fica marcada
  const ancoras = $$('a', links);
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((ent) => {
      if (!ent.isIntersecting) return;
      ancoras.forEach((a) => {
        if (a.getAttribute('href') === `#${ent.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['inicio', 'orcamento', ...ancoras.map((a) => a.getAttribute('href').slice(1))]
    .forEach((id) => { const s = document.getElementById(id); if (s) obs.observe(s); });
}

/* ---------- Galeria ---------- */
function criarGaleria() {
  const dialogo = $('#galeria');
  const foto = $('[data-foto]', dialogo);
  const contador = $('[data-contador]', dialogo);
  const miniaturas = $('[data-miniaturas]', dialogo);
  let obra = null;
  let indice = 0;

  function mostrar(i) {
    indice = (i + obra.fotos.length) % obra.fotos.length;
    const [src, alt] = obra.fotos[indice];
    const trocar = () => {
      Object.assign(foto, fontes(src), { sizes: '(min-width: 1150px) 70rem, 100vw', alt });
      contador.textContent = `${indice + 1} / ${obra.fotos.length}`;
      $$('button', miniaturas).forEach((b, n) => b.setAttribute('aria-current', n === indice));
    };
    if (movimentoReduzido.matches || !dialogo.open) { trocar(); return; }
    foto.classList.add('trocando');
    setTimeout(() => {
      trocar();
      const pronto = () => foto.classList.remove('trocando');
      if (foto.complete) pronto(); else foto.addEventListener('load', pronto, { once: true });
    }, 160);
  }

  function abrir(o) {
    obra = o;
    $('#galeria-titulo').textContent = obra.titulo;
    $('[data-g-tipo]', dialogo).textContent = obra.tipo;
    $('[data-g-desc]', dialogo).textContent = obra.descricao || '';
    const dados = [['Cliente', obra.cliente], ['Local', obra.local], ['Área construída', obra.area], ['Duração', obra.duracao], ['Entrega', obra.entrega]]
      .filter(([, v]) => v);
    $('[data-g-dados]', dialogo).replaceChildren(...dados.map(([k, v]) => {
      const d = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      d.append(dt, dd); return d;
    }));
    const servicos = obra.servicos || [];
    $('.galeria__servicos', dialogo).hidden = !servicos.length;
    $('[data-g-servicos]', dialogo).replaceChildren(...servicos.map((s) => { const li = document.createElement('li'); li.textContent = s; return li; }));
    $('[data-g-cta]', dialogo).href = linkZap(`Olá! Vi a obra "${obra.titulo}" no site da R3 e gostaria de um orçamento para algo parecido.`);
    $('.galeria__ficha', dialogo).scrollTop = 0;
    miniaturas.replaceChildren(...obra.fotos.map(([src], n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Ver foto ${n + 1}`);
      b.append(criarImagem(src, '', { sizes: '72px' }));
      b.addEventListener('click', () => mostrar(n));
      return b;
    }));
    miniaturas.hidden = obra.fotos.length < 2;
    mostrar(0);
    dialogo.showModal();
  }

  $('[data-fechar]', dialogo).addEventListener('click', () => dialogo.close());
  $('[data-anterior]', dialogo).addEventListener('click', () => mostrar(indice - 1));
  $('[data-proxima]', dialogo).addEventListener('click', () => mostrar(indice + 1));
  dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(indice - 1);
    if (e.key === 'ArrowRight') mostrar(indice + 1);
  });
  let toqueX = null;
  const palco = $('[data-palco]', dialogo);
  palco.addEventListener('pointerdown', (e) => { toqueX = e.clientX; });
  palco.addEventListener('pointerup', (e) => {
    if (toqueX === null) return;
    const d = e.clientX - toqueX; toqueX = null;
    if (Math.abs(d) > 50) mostrar(indice + (d < 0 ? 1 : -1));
  });

  return { abrir };
}

/* ---------- Obras: cartões com foto e filtros ---------- */
function iniciarObras(galeria) {
  const lista = $('[data-obras]');
  const filtros = $('[data-filtros]');
  const status = $('[data-filtro-status]');

  const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto) e.textContent = texto; return e; };

  const itens = OBRAS.map((obra, n) => {
    const li = el('li');
    li.dataset.tipo = obra.tipo;
    const card = el('button', 'obra-card');
    card.type = 'button';
    card.setAttribute('aria-label', `${obra.titulo}, ${obra.tipo} em ${obra.local}: ver fotos e detalhes da obra`);

    const foto = el('div', 'obra-card__foto');
    foto.append(criarImagem(obra.fotos[0][0], obra.fotos[0][1], {
      sizes: '(min-width: 960px) 23rem, (min-width: 600px) 45vw, 92vw',
      lazy: true,
    }));
    const qtd = el('span', 'obra-card__qtd');
    qtd.innerHTML = '<svg aria-hidden="true"><use href="#i-fotos"/></svg>';
    qtd.append(`${obra.fotos.length} fotos`);
    foto.append(qtd);

    const texto = el('div', 'obra-card__texto');
    const info = el('div');
    info.append(el('p', 'obra-card__meta', `${obra.tipo} em ${obra.local}`), el('h3', '', obra.titulo));
    const seta = el('span', 'obra-card__seta');
    seta.innerHTML = '<svg aria-hidden="true"><use href="#i-seta"/></svg>';
    texto.append(info, seta);

    const dados = el('dl', 'obra-card__dados');
    [['Área', obra.area], ['Duração', obra.duracao], ['Entrega', obra.entrega]].filter(([, v]) => v).forEach(([k, v]) => {
      const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); dados.append(d);
    });
    card.append(foto, texto, dados);
    card.addEventListener('click', () => galeria.abrir(obra));
    li.append(card);
    lista.append(li);
    return li;
  });

  const animarEntrada = (visiveis) => visiveis.forEach((li, i) => {
    li.classList.remove('entra'); void li.offsetWidth;
    li.style.setProperty('--i', i);
    li.classList.add('entra');
  });

  ['Todas', ...new Set(OBRAS.map((o) => o.tipo))].forEach((tipo) => {
    const b = el('button', '', tipo);
    b.type = 'button';
    b.setAttribute('aria-pressed', tipo === 'Todas');
    b.addEventListener('click', () => {
      $$('button', filtros).forEach((x) => x.setAttribute('aria-pressed', x === b));
      const visiveis = itens.filter((li) => { li.hidden = tipo !== 'Todas' && li.dataset.tipo !== tipo; return !li.hidden; });
      lista.classList.toggle('filtrado', tipo !== 'Todas');
      if (!movimentoReduzido.matches) animarEntrada(visiveis);
      status.textContent = `${visiveis.length} ${visiveis.length === 1 ? 'obra' : 'obras'}`;
    });
    filtros.append(b);
  });
}

/* ---------- Formulário → WhatsApp ---------- */
function iniciarFormulario() {
  const form = $('#formulario');
  const regras = {
    nome: (v) => v.trim().length >= 2 || 'Escreva seu nome.',
    telefone: (v) => /^\d{10,11}$/.test(v.replace(/\D/g, '')) || 'Informe o WhatsApp com DDD, ex.: (61) 9 8765-4321.',
    tipo: (v) => Boolean(v) || 'Escolha o tipo de obra.',
    cidade: (v) => v.trim().length >= 2 || 'Informe a cidade da obra.',
  };
  const validar = (nome, valor) => { const r = regras[nome](valor || ''); return r === true ? '' : r; };
  const marcarErro = (nome, msg = '') => {
    $(`#erro-${nome}`).textContent = msg;
    const campo = form.elements[nome];
    (campo instanceof RadioNodeList ? [...campo] : [campo]).forEach((c) => c.setAttribute('aria-invalid', Boolean(msg)));
  };

  form.telefone.addEventListener('input', () => {
    const d = form.telefone.value.replace(/\D/g, '').slice(0, 11);
    form.telefone.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`
      : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  });
  form.addEventListener('input', (e) => {
    const nome = e.target.name;
    if (regras[nome] && $(`#erro-${nome}`).textContent) marcarErro(nome, validar(nome, e.target.value));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(form));
    const erros = Object.keys(regras).map((nome) => [nome, validar(nome, dados[nome])]);
    erros.forEach(([nome, msg]) => marcarErro(nome, msg));
    const primeiro = erros.find(([, msg]) => msg);
    if (primeiro) {
      const c = form.elements[primeiro[0]];
      (c instanceof RadioNodeList ? c[0] : c).focus();
      return;
    }
    const mensagem = [
      'Olá! Quero um orçamento com a R3 Construções.', '',
      `Nome: ${dados.nome.trim()}`,
      `WhatsApp: ${dados.telefone}`,
      `Tipo de obra: ${dados.tipo}`,
      `Cidade: ${dados.cidade.trim()}`,
      dados.mensagem.trim() ? `Sobre a obra: ${dados.mensagem.trim()}` : null,
    ].filter((linha) => linha !== null).join('\n');

    const aba = window.open(linkZap(mensagem), '_blank');
    if (aba) aba.opener = null; else window.location.href = linkZap(mensagem);
    $('[data-aviso]').textContent = 'O WhatsApp abriu com o seu pedido. Toque em enviar para concluir.';
  });
}

/* ---------- Início: cada parte roda isolada (um erro não derruba o resto) ---------- */
function rodar(nome, fn) {
  try { return fn(); } catch (erro) { console.error(`[R3] Falha em ${nome}:`, erro); return undefined; }
}
rodar('dados da empresa', preencherEmpresa);
rodar('abertura', iniciarObraViva);
rodar('processo', iniciarPassos);
  rodar('doca', iniciarDoca);
const galeria = rodar('galeria', criarGaleria) ?? { abrir: () => {} };
rodar('obras', () => iniciarObras(galeria));
rodar('formulário', iniciarFormulario);
agendar();
