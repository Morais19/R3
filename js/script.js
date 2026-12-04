/* =========================================================
   R3 Construções — script do site
   ---------------------------------------------------------
   EDITE AQUI: dados da empresa (EMPRESA) e lista de obras (OBRAS).
   O resto do arquivo não precisa ser alterado.
   ========================================================= */
'use strict';

/* O telefone fica SÓ aqui: o site inteiro (contato, rodapé, botões de WhatsApp e "Ligar")
   lê estes dois campos. Mudar o número direto no index.html não adianta, este arquivo
   escreve por cima do que estiver lá. */
const EMPRESA = {
  whatsapp: '5561900000000',            // 55 + DDD + número, só dígitos (vale para WhatsApp e ligação)
  whatsappTexto: '(61) 9 0000-0000',     // como o número aparece escrito no site
  email: 'contato@r3construcoes.com.br',
  instagram: '@r3construcoes',
  instagramUrl: 'https://www.instagram.com/r3construcoes',
  endereco: 'R. Bate Couro, 258, Luziânia-GO',
  // Mapa: o que digitaria na busca do Google Maps (endereço completo ou nome da empresa no Maps)
  mapa: 'R. Bate Couro, 258, Luziânia, GO',
  horario: 'Segunda a sexta, 8h às 18h',
  rtNome: 'Rafael da Rocha Roriz',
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
  { titulo: 'Edifício comercial', tipo: 'Comercial', local: 'Luziânia-GO',
    cliente: 'Grupo [empresa]', area: '1.150 m²', duracao: '18 meses', entrega: '2025',
    descricao: 'Prédio de três pavimentos com lojas no térreo e salas comerciais nos andares de cima.',
    servicos: ['Fundação', 'Estrutura', 'Alvenaria', 'Cobertura', 'Instalações', 'Fachada'],
    fotos: [
    ['unsplash:1602757115429-b4190ae087be', 'Edifício comercial em construção, com guindaste'],
    ['unsplash:1536895058696-a69b1c7ba34f', 'Pavimentos em construção'],
    ['unsplash:1599707254554-027aeb4deacd', 'Guindaste ao lado do prédio'],
  ] },
  { titulo: 'Sede administrativa', tipo: 'Comercial', local: 'Valparaíso de Goiás',
    cliente: '[empresa]', area: '620 m²', duracao: '10 meses', entrega: '2024',
    descricao: 'Prédio de escritórios com dois pavimentos, fachada em vidro e estacionamento para clientes.',
    servicos: ['Fundação', 'Estrutura', 'Alvenaria', 'Cobertura', 'Instalações', 'Fachada'],
    fotos: [
    ['unsplash:1763887427912-18fc57f4cb88', 'Prédio de escritórios com janelas amplas e árvores na frente'],
    ['unsplash:1531834685032-c34bf0d84c77', 'Equipe trabalhando na estrutura'],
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
/** Cria um elemento com classe e texto opcionais. */
const el = (tag, classe = '', texto = '') => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
};
/** Lista de pares [rótulo, valor] → filhos de um <dl> (pares sem valor ficam de fora). */
const dadosDl = (pares) => pares.filter(([, v]) => v).map(([k, v]) => {
  const d = el('div');
  d.append(el('dt', '', k), el('dd', '', v));
  return d;
});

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

/** Um único laço para todo o site, no ritmo da tela (no máximo uma vez por quadro).
    aoRolar: roda quando a página rolou ou mudou de tamanho.
    aoAnimar: roda a cada quadro só enquanto alguma função devolver true (ex.: a casa 3D alcançando a rolagem). */
const aoRolar = [];
const aoAnimar = [];
let quadroAgendado = false;
let rolou = true;
function agendar(motivo) {
  if (motivo !== 'animar') rolou = true;
  if (quadroAgendado) return;
  quadroAgendado = true;
  requestAnimationFrame((agora) => {
    quadroAgendado = false;
    if (rolou) {
      rolou = false;
      aoRolar.forEach((fn) => seguro(fn));
    }
    let continua = false;
    aoAnimar.forEach((fn) => {
      if (seguro(fn, agora)) continua = true;
    });
    if (continua) agendar('animar');
  });
}
/** Uma função com erro não pode parar as outras do mesmo quadro. */
function seguro(fn, ...args) {
  try {
    return fn(...args);
  } catch (erro) {
    console.error('[R3]', erro);
    return false;
  }
}
window.addEventListener('scroll', agendar, { passive: true });
window.addEventListener('resize', agendar);

/* ---------- Dados da empresa na página ---------- */
const novaAba = { target: '_blank', rel: 'noopener' };
const LINKS = {
  whatsapp: (a) => ({ href: linkZap(a.dataset.msg || EMPRESA.mensagemPadrao), ...novaAba }),
  telefone: () => ({ href: `tel:+${EMPRESA.whatsapp}` }),
  email: () => ({ href: `mailto:${EMPRESA.email}` }),
  instagram: () => ({ href: EMPRESA.instagramUrl, ...novaAba }),
};
function preencherEmpresa() {
  $$('[data-empresa]').forEach((e) => {
    const v = EMPRESA[e.dataset.empresa];
    if (v) e.textContent = v;
  });
  $$('[data-link]').forEach((a) => Object.assign(a, LINKS[a.dataset.link]?.(a)));
  const mapa = $('[data-mapa]');
  if (mapa) mapa.src = `https://maps.google.com/maps?q=${encodeURIComponent(EMPRESA.mapa)}&z=15&output=embed`;
  const ano = new Date().getFullYear();
  $$('[data-ano]').forEach((e) => { e.textContent = ano; });
}

/* ---------- Abertura: a casa é construída conforme a rolagem ----------
   A rolagem vira um número, a "etapa" (0 a 6): 1 fundação, 2 estrutura, 3 alvenaria, 4 cobertura,
   5 acabamento, 6 entrega. Cada etapa começa quando o texto dela chega à linha de leitura e termina
   quando chega o texto seguinte; rolar para cima desfaz a obra.
   Quem desenha a etapa:
   - a casa 3D (casa3d.js, nesta mesma pasta), carregada só depois que a página já apareceu;
   - ou, sem 3D (aparelho fraco, economia de dados, movimento reduzido), uma imagem pronta por etapa. */
function iniciarObraViva() {
  const raiz = $('[data-obra-viva]');
  if (!raiz) return;
  const fases = $$('.fase', raiz);
  const prancha = $('.prancha', raiz);
  const abertura = $('.abertura', raiz);
  const palco = $('.palco', raiz);
  const fotos = $$('[data-casa-foto]', raiz);
  let tela = $('[data-casa-tela]', raiz);
  const umaColuna = window.matchMedia('(max-width: 900px)');
  // teste: ?casa=foto (só imagens) | alto | medio | baixo | minimo (nível fixo) | auto (nível automático).
  // Com qualquer ?casa=, a casa 3D fica em window.r3Casa para conferir no console: r3Casa.info()
  const pedido = new URLSearchParams(window.location.search).get('casa');

  /* --- Medidas: lidas uma vez e guardadas; a rolagem depois só consulta window.scrollY --- */
  let ancoras = [];   // [posição da rolagem, etapa]
  let faixas = [];    // [topo, base] de cada texto, na página
  let fim = 0, linha = 0, remedir = true;
  // celular: palco preso, uma etapa por vez (ver "Palco" no style.css)
  let modoPalco = false;
  const medir = () => {
    const y = window.scrollY, h = window.innerHeight;
    const raizR = raiz.getBoundingClientRect();
    fim = raizR.bottom + y;
    modoPalco = umaColuna.matches && !!palco && getComputedStyle(palco).position === 'sticky';
    if (modoPalco) {
      // O palco prende quando a abertura sai da tela e solta no fim da seção. A obra começa um pouco
      // antes de prender (a casa já está à vista embaixo do título) e termina um pouco antes de soltar,
      // para a casa pronta ficar um instante parada.
      const prende = abertura.getBoundingClientRect().bottom + y;
      const solta = fim - palco.offsetHeight;
      ancoras = [[Math.max(0, prende - h * 0.3), 0], [Math.max(prende + 1, solta - h * 0.35), 6]];
      if (casa) casa.redimensionar();
      return;
    }
    linha = h * (umaColuna.matches ? 0.7 : 0.55);                // linha de leitura
    faixas = fases.map((f) => {
      const r = f.getBoundingClientRect();
      return [r.top + y, r.bottom + y];
    });
    // a obra só começa quando a casa já está à vista (no celular ela fica abaixo do título)
    const topoCasa = umaColuna.matches ? abertura.getBoundingClientRect().bottom + y : raizR.top + y;
    const inicio = Math.max(0, topoCasa + prancha.offsetHeight * 0.55 - h);
    ancoras = [[inicio, 0], [faixas[0][0] - linha, 0.3]];
    for (let i = 1; i < faixas.length; i++) ancoras.push([faixas[i][0] - linha, i]);
    const ultima = faixas[faixas.length - 1];
    ancoras.push([ultima[0] - linha + (ultima[1] - ultima[0]) * 0.45, faixas.length]);
    for (let i = 1; i < ancoras.length; i++) ancoras[i][0] = Math.max(ancoras[i][0], ancoras[i - 1][0] + 1);
    if (casa) casa.redimensionar();
  };
  const etapaDaRolagem = (y) => {
    if (y <= ancoras[0][0]) return 0;
    for (let i = 1; i < ancoras.length; i++) {
      const [y1, e1] = ancoras[i];
      if (y < y1) {
        const [y0, e0] = ancoras[i - 1];
        return e0 + ((y - y0) / (y1 - y0)) * (e1 - e0);
      }
    }
    return ancoras[ancoras.length - 1][1];
  };

  /* --- Imagens prontas: capa enquanto o 3D carrega e alternativa leve quando não há 3D --- */
  const fonteFoto = (k) => ({
    src: `img/casa/etapa-${k}-1280.webp`,
    srcset: `img/casa/etapa-${k}-640.webp 640w, img/casa/etapa-${k}-1280.webp 1280w`,
  });
  let etapaFoto = 0, camada = 0;
  const mostrarFoto = (k) => {
    if (k === etapaFoto) return;
    etapaFoto = k;
    const pre = new Image();
    pre.onload = () => {
      if (etapaFoto !== k) return;                                // já pediram outra etapa
      const nova = fotos[camada ^= 1];
      Object.assign(nova, { srcset: pre.srcset, src: pre.src });
      nova.classList.add('visivel');
      fotos[camada ^ 1].classList.remove('visivel');
    };
    Object.assign(pre, { sizes: fotos[0].sizes }, fonteFoto(k));
  };

  /* --- Casa 3D --- */
  let casa = null, etapa = 0, carregando = false;
  const desligar3D = () => {
    if (!casa) return;
    casa.destruir();
    casa = null;
    // o contexto gráfico foi liberado: a tela antiga não serve mais
    const nova = tela.cloneNode();
    tela.replaceWith(nova);
    tela = nova;
    prancha.classList.remove('prancha--3d');
    etapaFoto = -1;
    mostrarFoto(Math.ceil(etapa));
  };
  const carregar3D = () => {
    if (carregando || casa || !tela || movimentoReduzido.matches || pedido === 'foto') return;
    if (!window.WebGL2RenderingContext || (navigator.connection && navigator.connection.saveData)) return;
    carregando = true;
    const forcado = ['alto', 'medio', 'baixo', 'minimo'].includes(pedido);
    const montar = () => import('./casa3d.js')
      .then((m) => m.criarCasa3D(tela, {
        nivel: forcado ? pedido : m.escolherNivel(),
        adaptar: !forcado,
        exigirGpu: !forcado,
        aoDesistir: (motivo) => {
          console.info(`[R3] Casa 3D desligada (${motivo}); ficam as imagens.`);
          desligar3D();
        },
      }))
      .then((nova) => {
        carregando = false;
        if (movimentoReduzido.matches) {
          nova.destruir();
          return;
        }
        casa = nova;
        if (pedido) window.r3Casa = casa;                       // só em teste, para r3Casa.info() no console
        casa.definir(etapa, true);
        casa.desenhar();
        prancha.classList.add('prancha--3d');
        agendar();
      })
      .catch((erro) => {
        carregando = false;
        console.info('[R3] Casa 3D indisponível; ficam as imagens.', erro);
      });
    // espera a página terminar de carregar e o navegador ficar livre: o 3D nunca atrasa o resto
    const livre = () => (window.requestIdleCallback
      ? window.requestIdleCallback(montar, { timeout: 1500 })
      : setTimeout(montar, 200));
    if (document.readyState === 'complete') livre(); else window.addEventListener('load', livre, { once: true });
  };

  /* --- A cada rolagem: etapa e textos (só mexe na página quando algo muda) --- */
  const ativas = fases.map(() => false);
  const atualizar = () => {
    if (remedir) {
      remedir = false;
      medir();
    }
    const y = window.scrollY, h = window.innerHeight;
    if (y > fim + h) return;                                      // a abertura já ficou para trás
    etapa = etapaDaRolagem(y);
    if (casa) casa.definir(etapa); else mostrarFoto(Math.ceil(etapa - 0.001));

    if (modoPalco) {
      // etapa 0–1 → fase 1, …, 4–5 → fase 5, 5–6 → "A chave é sua."
      const ativa = Math.min(fases.length - 1, Math.floor(etapa + 0.001));
      fases.forEach((f, i) => {
        if ((i === ativa) !== ativas[i]) {
          ativas[i] = i === ativa;
          f.classList.toggle('ativa', ativas[i]);
        }
      });
      raiz.style.setProperty('--obra', (etapa / 6).toFixed(3));
      return;
    }
    // só uma etapa acesa por vez: a última cujo texto já passou da linha de leitura. É a mesma régua
    // das âncoras (o texto i chega à linha quando a casa chega à etapa i), então texto e casa andam juntos.
    let atual = -1;
    faixas.forEach(([topo], i) => { if (topo - y < linha) atual = i; });
    if (atual >= 0 && faixas[atual][1] - y <= h * 0.2) atual = -1;  // o texto já saiu por cima
    faixas.forEach((_, i) => {
      const ativa = i === atual;
      if (ativa !== ativas[i]) {
        ativas[i] = ativa;
        fases[i].classList.toggle('ativa', ativa);
      }
    });
  };
  aoRolar.push(atualizar);
  aoAnimar.push((agora) => (casa ? casa.quadro(agora) : false));

  const remedirJa = () => {
    remedir = true;
    agendar();
  };
  window.addEventListener('resize', () => { remedir = true; });
  if (window.ResizeObserver) new ResizeObserver(remedirJa).observe(raiz);
  window.addEventListener('load', remedirJa, { once: true });

  // o 3D só é pedido quando a abertura está na tela ou perto dela
  let perto = false;
  const semMovimento = () => {
    document.documentElement.classList.toggle('no-movimento', movimentoReduzido.matches);
    if (movimentoReduzido.matches) desligar3D(); else if (perto) carregar3D();
  };
  movimentoReduzido.addEventListener('change', semMovimento);
  document.documentElement.classList.toggle('no-movimento', movimentoReduzido.matches);
  if (window.IntersectionObserver) {
    new IntersectionObserver((entradas) => {
      perto = entradas[0].isIntersecting;
      if (perto) carregar3D();
    }, { rootMargin: '60% 0px' }).observe(raiz);
  }
  atualizar();
}

/* ---------- Processo: a linha avança e cada passo acende quando é alcançado ---------- */
function iniciarPassos() {
  const lista = $('[data-passos]');
  if (!lista) return;
  const itens = $$('li', lista);
  if (movimentoReduzido.matches) {
    itens.forEach((li) => li.classList.add('chegou'));
    return;
  }
  const vertical = window.matchMedia('(max-width: 1000px)');
  const secao = $('[data-processo]');
  const palco = secao && $('.processo__palco', secao);
  // no computador a seção fica presa (CSS); confere uma vez e de novo a cada mudança de tamanho
  let presa = false;
  const conferir = () => { presa = !!palco && getComputedStyle(palco).position === 'sticky'; };
  conferir();
  window.addEventListener('resize', conferir);

  const atualizar = () => {
    const h = window.innerHeight;
    const r = (presa ? secao : lista).getBoundingClientRect();
    if (r.bottom < -200 || r.top > h + 200) return;
    let p;
    if (vertical.matches) {
      p = limitar((h * 0.7 - r.top) / r.height);                // a linha acompanha a leitura
    } else if (presa) {
      // rolagem dentro da seção presa: começa logo que ela prende e termina um pouco antes de soltar
      p = limitar((-r.top / Math.max(1, r.height - h) - 0.06) / 0.8);
    } else {
      p = limitar((h * 0.9 - r.top) / (h * 0.6));
    }
    lista.style.setProperty('--p', p.toFixed(3));
    itens.forEach((li, i) => {
      const alvo = vertical.matches ? (li.offsetTop + 20) / r.height : i / itens.length + 0.02;
      li.classList.toggle('chegou', p >= alvo);
    });
  };
  aoRolar.push(atualizar);
  atualizar();
}

/* ---------- Voltar ao topo (celular e tablet) ----------
   Aparece quando a pessoa rola para cima, depois que a casa termina de subir (para não cobrir a animação). */
function iniciarSubir() {
  const botao = $('[data-subir]');
  if (!botao) return;
  const abertura = $('[data-obra-viva]');
  let limite = 0;
  const medir = () => {
    limite = abertura
      ? abertura.offsetTop + abertura.offsetHeight - window.innerHeight * 0.5
      : window.innerHeight * 1.5;
  };
  medir();
  window.addEventListener('resize', medir);
  window.addEventListener('load', medir, { once: true });
  // só aparece quando a pessoa começa a subir (rolando para baixo não faz falta); os ~24px de folga
  // evitam piscar com rolagens trêmulas do dedo
  let oculto = true, ultimoY = window.scrollY, acumulado = 0;
  const mostrar = (visivel) => {
    if (oculto === !visivel) return;
    oculto = !visivel;
    botao.classList.toggle('subir--oculto', oculto);
  };
  aoRolar.push(() => {
    const y = Math.max(0, window.scrollY);
    const delta = y - ultimoY;
    ultimoY = y;
    if (y < limite) { acumulado = 0; mostrar(false); return; }   // durante a casa e perto do topo
    acumulado = Math.sign(delta) === Math.sign(acumulado) ? acumulado + delta : delta;
    if (acumulado < -24) mostrar(true);
    else if (acumulado > 24) mostrar(false);
  });
  botao.addEventListener('click', () => botao.blur());
}

/* ---------- Doca: régua de progresso, seção atual e menu do celular ---------- */
function iniciarDoca() {
  const doca = $('[data-doca]');
  if (!doca) return;
  const links = $('#doca-links');
  const botao = $('.doca__menu');

  aoRolar.push(() => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    doca.style.setProperty('--progresso', total > 0 ? limitar(window.scrollY / total).toFixed(4) : 0);
  });

  const linha = $('.doca__linha', doca);
  const textoMenu = $('[data-menu-texto]', botao);
  const abrir = (aberto) => {
    botao.setAttribute('aria-expanded', aberto);
    textoMenu.textContent = aberto ? 'Fechar' : 'Menu';
    links.classList.toggle('aberto', aberto);
  };
  botao.addEventListener('click', () => abrir(botao.getAttribute('aria-expanded') !== 'true'));

  // Celular e tablet: sempre compacta (Menu + WhatsApp + Orçamento). No computador, só se os
  // links não couberem na barra (notebook com zoom, escala do Windows, fonte maior).
  const celular = matchMedia('(max-width: 960px)');
  const ajustarLargura = () => {
    if (celular.matches) {
      doca.classList.add('compacta');
      return;
    }
    doca.classList.remove('compacta');
    const cabe = linha.scrollWidth <= linha.clientWidth + 1;
    doca.classList.toggle('compacta', !cabe);
    if (cabe) abrir(false);
  };
  ajustarLargura();
  window.addEventListener('resize', ajustarLargura);
  if (document.fonts) document.fonts.ready.then(ajustarLargura);

  // Some ao rolar para baixo e volta ao rolar para cima. Fica sempre à vista no topo da página,
  // com o menu aberto ou com o foco do teclado dentro dela. Os ~8px de folga evitam piscar
  // com rolagens trêmulas (trackpad, dedo).
  let ultimoY = window.scrollY, acumulado = 0, oculta = false;
  const mostrar = (visivel) => {
    if (oculta === !visivel) return;
    oculta = !visivel;
    doca.classList.toggle('doca--oculta', oculta);
  };
  aoRolar.push(() => {
    const y = Math.max(0, window.scrollY);
    const delta = y - ultimoY;
    ultimoY = y;
    if (y <= doca.offsetHeight || links.classList.contains('aberto') || doca.contains(document.activeElement)) {
      acumulado = 0; mostrar(true); return;
    }
    acumulado = Math.sign(delta) === Math.sign(acumulado) ? acumulado + delta : delta;
    if (acumulado > 8) mostrar(false);
    else if (acumulado < -8) mostrar(true);
  });
  doca.addEventListener('focusin', () => mostrar(true));

  links.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('click', (e) => { if (!doca.contains(e.target)) abrir(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !links.classList.contains('aberto')) return;
    abrir(false);
    botao.focus();
  });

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
    .forEach((id) => {
      const secao = document.getElementById(id);
      if (secao) obs.observe(secao);
    });
}

/* ---------- Galeria ---------- */
function criarGaleria() {
  const dialogo = $('#galeria');
  if (!dialogo) return undefined;
  const parte = (seletor) => $(seletor, dialogo);
  const foto = parte('[data-foto]');
  const contador = parte('[data-contador]');
  const miniaturas = parte('[data-miniaturas]');
  const ficha = {
    titulo: parte('#galeria-titulo'), tipo: parte('[data-g-tipo]'), desc: parte('[data-g-desc]'),
    dados: parte('[data-g-dados]'), servicos: parte('[data-g-servicos]'), blocoServicos: parte('.galeria__servicos'),
    cta: parte('[data-g-cta]'), rolagem: parte('.galeria__ficha'),
  };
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
    if (movimentoReduzido.matches || !dialogo.open) {
      trocar();
      return;
    }
    foto.classList.add('trocando');
    setTimeout(() => {
      trocar();
      const pronto = () => foto.classList.remove('trocando');
      if (foto.complete) pronto(); else foto.addEventListener('load', pronto, { once: true });
    }, 160);
  }

  function abrir(o) {
    obra = o;
    ficha.titulo.textContent = obra.titulo;
    ficha.tipo.textContent = obra.tipo;
    ficha.desc.textContent = obra.descricao || '';
    ficha.dados.replaceChildren(...dadosDl([
      ['Cliente', obra.cliente],
      ['Local', obra.local],
      ['Área construída', obra.area],
      ['Duração', obra.duracao],
      ['Entrega', obra.entrega],
    ]));
    const servicos = obra.servicos || [];
    ficha.blocoServicos.hidden = !servicos.length;
    ficha.servicos.replaceChildren(...servicos.map((s) => el('li', '', s)));
    ficha.cta.href = linkZap(
      `Olá! Vi a obra "${obra.titulo}" no site da R3 e gostaria de um orçamento para algo parecido.`,
    );
    ficha.rolagem.scrollTop = 0;
    miniaturas.replaceChildren(...obra.fotos.map(([src], n) => {
      const b = el('button');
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

  parte('[data-fechar]').addEventListener('click', () => dialogo.close());
  parte('[data-anterior]').addEventListener('click', () => mostrar(indice - 1));
  parte('[data-proxima]').addEventListener('click', () => mostrar(indice + 1));
  dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(indice - 1);
    if (e.key === 'ArrowRight') mostrar(indice + 1);
  });
  let toqueX = null;
  const palco = parte('[data-palco]');
  palco.addEventListener('pointerdown', (e) => { toqueX = e.clientX; });
  palco.addEventListener('pointerup', (e) => {
    if (toqueX === null) return;
    const d = e.clientX - toqueX; toqueX = null;
    if (Math.abs(d) > 50) mostrar(indice + (d < 0 ? 1 : -1));
  });

  return { abrir };
}

/* ---------- Obras: cartões com foto ---------- */
function iniciarObras(galeria) {
  const lista = $('[data-obras]');
  if (!lista) return;
  const icone = (classe, id) => {
    const s = el('span', classe);
    s.innerHTML = `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
    return s;
  };

  lista.append(...OBRAS.map((obra) => {
    const card = el('button', 'obra-card');
    card.type = 'button';
    card.setAttribute('aria-label', `${obra.titulo}, ${obra.tipo} em ${obra.local}: ver fotos e detalhes da obra`);

    const [capa, legenda] = obra.fotos[0];
    const foto = el('div', 'obra-card__foto');
    const qtd = icone('obra-card__qtd', 'i-fotos');
    qtd.append(`${obra.fotos.length} fotos`);
    foto.append(criarImagem(capa, legenda, { sizes: '(min-width: 960px) 23rem, (min-width: 600px) 45vw, 92vw' }), qtd);

    const info = el('div');
    info.append(el('p', 'obra-card__meta', `${obra.tipo} em ${obra.local}`), el('h3', '', obra.titulo));
    const texto = el('div', 'obra-card__texto');
    texto.append(info, icone('obra-card__seta', 'i-seta'));

    const dados = el('dl', 'obra-card__dados');
    dados.append(...dadosDl([['Área', obra.area], ['Duração', obra.duracao], ['Entrega', obra.entrega]]));

    card.append(foto, texto, dados);
    card.addEventListener('click', () => galeria.abrir(obra));
    const li = el('li');
    li.append(card);
    return li;
  }));
}

/* ---------- Carrosséis do celular (serviços e obras): contador + régua ----------
   No desktop as listas são grades normais; abaixo de 700px viram faixas de arrastar (CSS).
   Aqui só se cria a régua embaixo de cada uma e ela acompanha o arraste. */
function iniciarCarrosseis() {
  $$('[data-carrossel]').forEach((lista) => {
    const regua = el('div', 'carrossel-regua');
    regua.setAttribute('aria-hidden', 'true');
    regua.innerHTML = '<output><strong>01</strong> / 00</output><div><span></span></div>';
    lista.after(regua);
    const contador = $('output', regua);
    const barra = $('div', regua);
    const dois = (n) => String(n).padStart(2, '0');
    let agendado = false;
    const atualizar = () => {
      agendado = false;
      const itens = lista.children;
      const max = lista.scrollWidth - lista.clientWidth;
      regua.hidden = max < 4 || !itens.length;
      if (regua.hidden) return;
      const p = limitar(lista.scrollLeft / max);
      const passo = itens.length > 1 ? itens[1].offsetLeft - itens[0].offsetLeft : 1;
      const atual = p > 0.98 ? itens.length : Math.min(itens.length, Math.round(lista.scrollLeft / passo) + 1);
      contador.innerHTML = `<strong>${dois(atual)}</strong> / ${dois(itens.length)}`;
      barra.style.setProperty('--p', Math.max(p, 1 / itens.length).toFixed(3));
    };
    const pedir = () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(atualizar);
    };
    lista.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    if (window.ResizeObserver) new ResizeObserver(pedir).observe(lista);
    pedir();
  });
}

/* ---------- Formulário → WhatsApp ---------- */
function iniciarFormulario() {
  const form = $('#formulario');
  if (!form) return;
  const regras = {
    nome: (v) => v.trim().length >= 2 || 'Escreva seu nome.',
    telefone: (v) => /^\d{10,11}$/.test(v.replace(/\D/g, '')) || 'Informe o WhatsApp com DDD, ex.: (61) 9 8765-4321.',
    tipo: (v) => Boolean(v) || 'Escolha o tipo de obra.',
    cidade: (v) => v.trim().length >= 2 || 'Informe a cidade da obra.',
  };
  const validar = (nome, valor) => {
    const r = regras[nome](valor || '');
    return r === true ? '' : r;
  };
  const marcarErro = (nome, msg = '') => {
    $(`#erro-${nome}`).textContent = msg;
    const campo = form.elements[nome];
    const campos = campo instanceof RadioNodeList ? [...campo] : [campo];
    campos.forEach((c) => c.setAttribute('aria-invalid', Boolean(msg)));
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
    const sobre = dados.mensagem.trim();
    const link = linkZap([
      'Olá! Quero um orçamento com a R3 Construções.', '',
      `Nome: ${dados.nome.trim()}`,
      `WhatsApp: ${dados.telefone}`,
      `Tipo de obra: ${dados.tipo}`,
      `Cidade: ${dados.cidade.trim()}`,
      ...(sobre ? [`Sobre a obra: ${sobre}`] : []),
    ].join('\n'));

    const aba = window.open(link, '_blank');
    if (aba) aba.opener = null; else window.location.href = link;
    $('[data-aviso]').textContent = 'O WhatsApp abriu com o seu pedido. Toque em enviar para concluir.';
  });
}

/* ---------- Início: cada parte roda isolada (um erro não derruba o resto) ---------- */
function rodar(nome, fn) {
  try {
    return fn();
  } catch (erro) {
    console.error(`[R3] Falha em ${nome}:`, erro);
    return undefined;
  }
}
rodar('dados da empresa', preencherEmpresa);
rodar('abertura', iniciarObraViva);
rodar('processo', iniciarPassos);
rodar('doca', iniciarDoca);
rodar('voltar ao topo', iniciarSubir);
const galeria = rodar('galeria', criarGaleria) ?? { abrir: () => {} };
rodar('obras', () => iniciarObras(galeria));
rodar('carrosséis', iniciarCarrosseis);
rodar('formulário', iniciarFormulario);
agendar();
