/* =========================================================
   R3 Construções — casa 3D da abertura
   ---------------------------------------------------------
   Uma casa contemporânea montada peça por peça. Quem manda é a rolagem:
   o script.js informa a etapa (0 a 6) e este arquivo desenha a obra nesse ponto.

   Como funciona
   - Cada peça da obra (sapata, pilar, parede, vidro...) é uma caixa com uma
     "janela" de tempo: quando entra, quando sai e por qual lado cresce.
   - Peças do mesmo material são desenhadas juntas (InstancedMesh), então a
     cena inteira custa poucas chamadas de desenho.
   - Nada roda sozinho: só há desenho quando a etapa muda.

   Para mexer na casa, procure por "MODELO". As etapas são:
   0-1 fundação · 1-2 estrutura · 2-3 alvenaria · 3-4 cobertura · 4-5 acabamento · 5-6 entrega
   ========================================================= */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, InstancedMesh, Mesh,
  BoxGeometry, PlaneGeometry, IcosahedronGeometry, BufferGeometry,
  Float32BufferAttribute, InstancedBufferAttribute,
  MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial,
  DirectionalLight, HemisphereLight, CanvasTexture,
  RepeatWrapping, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, AdditiveBlending, DynamicDrawUsage,
} from './three.r3.min.js';

/* ---------- Qualidade por aparelho ----------
   dpr: limite de pixels por ponto da tela · pixels: orçamento de pixels da tela do 3D (a nitidez se ajusta
   ao tamanho dela: no celular a tela é pequena e cabe 2x ou 3x; no computador ela é grande e fica perto de 2x) ·
   sombra: tamanho do mapa de sombra (0 = sem sombra) · textura: lado das texturas ·
   aniso: nitidez das texturas em ângulo · folhagem: detalhe da malha das plantas.
   As bordas são sempre suavizadas (MSAA): nas placas de vídeo de celular isso custa quase nada. */
const NIVEIS = {
  alto: { dpr: 3, pixels: 3.2e6, sombra: 2048, textura: 512, aniso: 8, folhagem: 2 },
  medio: { dpr: 2, pixels: 1.3e6, sombra: 1024, textura: 256, aniso: 4, folhagem: 1 },
  baixo: { dpr: 1.5, pixels: 0.7e6, sombra: 1024, textura: 256, aniso: 2, folhagem: 1 },
  minimo: { dpr: 1, pixels: 0.4e6, sombra: 0, textura: 256, aniso: 1, folhagem: 1 },
};
const ORDEM = ['alto', 'medio', 'baixo', 'minimo'];
const pior = (a, b) => ORDEM[Math.max(ORDEM.indexOf(a), ORDEM.indexOf(b))];

/** Primeiro palpite, pela memória declarada (só o Chrome informa). O número de núcleos não serve:
    o Safari do iPhone informa menos do que o aparelho tem, e os iPhones dão conta do nível alto.
    Depois de criar o contexto, a placa de vídeo pode baixar o nível (limiteDaPlaca) e,
    durante o uso, a fluidez medida ajusta o nível nos dois sentidos. */
export function escolherNivel() {
  const memoria = navigator.deviceMemory;
  if (memoria && memoria <= 2) return 'baixo';
  if (memoria && memoria <= 4) return 'medio';
  return 'alto';
}

/** Placas de vídeo fracas ou emuladas pelo processador, reconhecidas pelo nome. */
function limiteDaPlaca(gl) {
  let nome = '';
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    nome = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
  } catch { /* sem nome: fica o palpite */ }
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(nome)) return 'minimo';
  if (/mali-(4\d\d|t\d+)|adreno \(tm\) [2-5]\d\d|powervr (sgx|rogue g6)|intel.*(gma|hd graphics [2-5]\d{3})/i.test(nome)) return 'baixo';
  return 'alto';
}

/** Intervalo natural entre quadros desta tela (16,7 ms a 60 Hz, 8,3 ms a 120 Hz, 33 ms no modo de economia do iPhone). */
const medirPeriodo = () => new Promise((ok) => {
  const marcas = [];
  const fim = setTimeout(() => ok(16.7), 1500);         // aba em segundo plano: fica o padrão
  const passo = (agora) => {
    marcas.push(agora);
    if (marcas.length < 14) { requestAnimationFrame(passo); return; }
    clearTimeout(fim);
    const d = marcas.slice(1).map((t, i) => t - marcas[i]).sort((a, b) => a - b);
    ok(Math.min(Math.max(d[d.length >> 1], 6.5), 34));
  };
  requestAnimationFrame(passo);
});

/* ---------- Utilidades ---------- */
const suave = (t) => t * t * (3 - 2 * t);
const misturar = (a, b, t) => a + (b - a) * t;
/** Devolve a vez ao navegador (rolagem, toques e desenho da página passam na frente). */
const pausa = () => new Promise((ok) => {
  const canal = new MessageChannel();
  canal.port1.onmessage = () => { canal.port1.close(); ok(); };
  canal.port2.postMessage(0);
});
const FATIA = 6; // ms seguidos de trabalho, no máximo, enquanto a casa é preparada

function sorteio(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ruído em camadas que se repete nas bordas (u e v de 0 a 1). Devolve de 0 a 1. */
function criarRuido(semente) {
  const N = 64;
  const g = new Float32Array(N * N);
  const r = sorteio(semente);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const um = (x, y, px, py) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const x0 = ((xi % px) + px) % px, y0 = ((yi % py) + py) % py, x1 = (x0 + 1) % px, y1 = (y0 + 1) % py;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = g[y0 * N + x0], b = g[y0 * N + x1], c = g[y1 * N + x0], d = g[y1 * N + x1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  return (u, v, base = 4, camadas = 4, baseV = base) => {
    let soma = 0, peso = 0, amp = 1, fx = base, fy = baseV;
    for (let i = 0; i < camadas && fx <= N && fy <= N; i++, fx *= 2, fy *= 2, amp *= 0.5) {
      soma += amp * um(u * fx, v * fy, fx, fy);
      peso += amp;
    }
    return soma / peso;
  };
}

/* ---------- Texturas feitas na hora (sem baixar imagens) ---------- */
function criarTexturas(tam, aniso) {
  const ruido = criarRuido(7);
  const acaso = sorteio(21);
  const tons = Array.from({ length: 64 }, () => acaso() * 2 - 1);

  // pinta ponto a ponto, em fatias curtas: preparar as texturas nunca trava a página
  const pintar = async (fn) => {
    const tela = document.createElement('canvas');
    tela.width = tela.height = tam;
    const ctx = tela.getContext('2d');
    const img = ctx.createImageData(tam, tam);
    const d = img.data;
    let inicio = performance.now();
    for (let y = 0, i = 0; y < tam; y++) {
      for (let x = 0; x < tam; x++, i += 4) { fn(x / tam, y / tam, d, i); d[i + 3] = 255; }
      if ((y & 7) === 7 && performance.now() - inicio > FATIA) { await pausa(); inicio = performance.now(); }
    }
    ctx.putImageData(img, 0, 0);
    const t = new CanvasTexture(tela);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };

  return {
    // Concreto: manchas suaves, marcas das tábuas da fôrma e pequenos furos
    concreto: () => pintar((u, v, d, i) => {
      const n = ruido(u, v, 4, 5), fino = ruido(u + 0.31, v + 0.67, 32, 2);
      let c = 172 + (n - 0.5) * 64 + (fino - 0.5) * 20;
      if ((v * 8) % 1 < 0.014) c -= 13;
      if (fino > 0.8) c -= 26;
      d[i] = c + 2; d[i + 1] = c; d[i + 2] = c - 6;
    }),
    // Bloco cerâmico 19 x 39 cm com junta de argamassa (4 blocos x 8 fiadas)
    bloco: () => pintar((u, v, d, i) => {
      const fiada = Math.floor(v * 8), fv = v * 8 - fiada;
      const ub = u * 4 + (fiada % 2) * 0.5, col = Math.floor(ub), fu = ub - col;
      const n = ruido(u, v, 8, 4);
      if (fu < 0.03 || fv < 0.065) {
        const c = 146 + (n - 0.5) * 34;
        d[i] = c + 5; d[i + 1] = c; d[i + 2] = c - 9;
        return;
      }
      const tom = tons[(fiada * 4 + (col % 4)) % 64];
      const friso = Math.sin(fv * Math.PI * 8) * 5;
      const borda = Math.min(fu - 0.03, 1 - fu, (fv - 0.065) * 0.5, (1 - fv) * 0.5);
      const sombra = borda < 0.03 ? (0.03 - borda) / 0.03 * 20 : 0;
      d[i] = 190 + tom * 15 + (n - 0.5) * 40 + friso - sombra;
      d[i + 1] = 108 + tom * 10 + (n - 0.5) * 28 + friso * 0.6 - sombra;
      d[i + 2] = 70 + tom * 7 + (n - 0.5) * 20 - sombra * 0.6;
    }),
    // Terra vermelha do cerrado, com pedrinhas
    solo: () => pintar((u, v, d, i) => {
      const n = ruido(u, v, 4, 4), fino = ruido(u + 0.5, v + 0.2, 32, 2), grao = ruido(u + 0.2, v + 0.6, 64, 1);
      let k = 0.7 + n * 0.34 + (fino - 0.5) * 0.3 + (grao - 0.5) * 0.2;
      if (fino > 0.76) k *= 1.14;
      d[i] = 150 * k; d[i + 1] = 90 * k; d[i + 2] = 62 * k;
    }),
    // Grama (e folhagem das plantas): verde fechado, sem brilho
    grama: () => pintar((u, v, d, i) => {
      const n = ruido(u, v, 4, 3), fino = ruido(u + 0.13, v + 0.41, 32, 2);
      const k = 0.8 + n * 0.26 + (fino - 0.5) * 0.28;
      d[i] = 96 * k; d[i + 1] = 124 * k; d[i + 2] = 62 * k;
    }),
    // Folhagem: tufos claros e vãos escuros
    folha: () => pintar((u, v, d, i) => {
      const n = ruido(u, v, 8, 3), fino = ruido(u + 0.3, v + 0.8, 32, 2);
      const k = 0.42 + n * 0.5 + (fino - 0.5) * 0.75;
      d[i] = 84 * k; d[i + 1] = 114 * k; d[i + 2] = 58 * k;
    }),
    // Placas de piso 60 x 60 cm com junta fina
    piso: () => pintar((u, v, d, i) => {
      const n = ruido(u, v, 8, 4);
      const fu = (u * 2) % 1, fv = (v * 2) % 1;
      const junta = fu < 0.014 || fv < 0.014;
      const c = junta ? 150 : 222 + (n - 0.5) * 22;
      d[i] = c; d[i + 1] = c; d[i + 2] = c - 2;
    }),
    // Madeira clara com veios no sentido vertical
    madeira: () => pintar((u, v, d, i) => {
      const veio = ruido(u, v, 32, 2, 2), n = ruido(u, v, 4, 3);
      let k = 0.8 + veio * 0.32 + (n - 0.5) * 0.14;
      if (ruido(u + 0.7, v, 64, 1, 1) > 0.78) k *= 0.9;
      d[i] = 208 * k; d[i + 1] = 170 * k; d[i + 2] = 122 * k;
    }),
    // Mancha de luz redonda (iluminação do entardecer)
    luz: async () => {
      const tela = document.createElement('canvas');
      tela.width = tela.height = 64;
      const ctx = tela.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, '#fff'); grad.addColorStop(0.35, '#8a8a8a'); grad.addColorStop(1, '#000');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 64, 64);
      const t = new CanvasTexture(tela);
      t.colorSpace = SRGBColorSpace;
      return t;
    },
  };
}

/* ---------- Materiais ----------
   A textura é aplicada pela posição da peça no mundo (e não pelo tamanho dela):
   uma parede pode crescer fiada por fiada sem esticar os blocos. */
const VERTICE_MUNDO = [
  '#include <common>',
  '#include <common>\nvarying vec3 vMundo;\nvarying vec2 vUvMundo;',
  '#include <begin_vertex>',
  `#include <begin_vertex>
  vec4 pMundo = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    pMundo = instanceMatrix * pMundo;
  #endif
  pMundo = modelMatrix * pMundo;
  vMundo = pMundo.xyz;
  vec3 nAbs = abs( normal );
  vUvMundo = nAbs.y > 0.5 ? pMundo.xz : ( nAbs.x > 0.5 ? pMundo.zy : pMundo.xy );`,
];

function materialMundo(textura, metros, opcoes = {}, extra = '', chave = 'r3-mundo') {
  const m = new MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...opcoes });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTex = { value: textura };
    s.uniforms.uEsc = { value: 1 / metros };
    s.vertexShader = s.vertexShader.replace(VERTICE_MUNDO[0], VERTICE_MUNDO[1]).replace(VERTICE_MUNDO[2], VERTICE_MUNDO[3]);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uTex;\nuniform float uEsc;\nvarying vec3 vMundo;\nvarying vec2 vUvMundo;')
      .replace('#include <map_fragment>', `diffuseColor.rgb *= texture2D( uTex, vUvMundo * uEsc ).rgb;${extra}`);
  };
  m.customProgramCacheKey = () => chave;
  return m;
}

/** Estrutura e alvenaria num material só: concreto ou bloco e, por cima, chapisco, reboco e pintura
    que descem pela fachada conforme o acabamento avança (uAcab: x chapisco, y reboco, z pintura). */
function materialObra(tex) {
  const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  const uAcab = { value: new Float32Array([0, 0, 0]) };
  m.userData.acab = uAcab.value;
  m.onBeforeCompile = (s) => {
    s.uniforms.uConcreto = { value: tex.concreto };
    s.uniforms.uBloco = { value: tex.bloco };
    s.uniforms.uAcab = uAcab;
    s.vertexShader = s.vertexShader
      .replace(VERTICE_MUNDO[0], `${VERTICE_MUNDO[1]}\nattribute vec2 aObra;\nvarying vec2 vObra;`)
      .replace(VERTICE_MUNDO[2], `${VERTICE_MUNDO[3]}\n  vObra = aObra;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uConcreto;
uniform sampler2D uBloco;
uniform vec3 uAcab;
varying vec3 vMundo;
varying vec2 vUvMundo;
varying vec2 vObra;`)
      .replace('#include <map_fragment>', `
  vec3 concreto = texture2D( uConcreto, vUvMundo * 0.42 ).rgb;
  vec3 base = mix( concreto, texture2D( uBloco, vUvMundo * 0.625 ).rgb, vObra.x );
  float graos = texture2D( uConcreto, vUvMundo * 1.9 + 0.37 ).g;
  float mancha = texture2D( uConcreto, vUvMundo * 0.09 + 0.11 ).g;
  // frentes de serviço: descem do topo da casa até o chão, com a borda irregular
  float h = 1.0 - clamp( ( vMundo.y - 0.2 ) / 7.1, 0.0, 1.0 );
  vec3 frente = smoothstep( 0.0, 0.035, uAcab * 1.3 - h - mancha * 0.3 ) * vObra.y;
  base = mix( base, vec3( 0.105, 0.1, 0.092 ) * ( 0.55 + graos * 1.6 ), frente.x );
  base = mix( base, vec3( 0.36, 0.35, 0.325 ) * ( 0.9 + mancha * 0.3 ), frente.y );
  base = mix( base, vColor.rgb * ( 0.95 + mancha * 0.1 ), frente.z );
  diffuseColor.rgb *= base;`)
      .replace('#include <color_fragment>', '');
  };
  m.customProgramCacheKey = () => 'r3-obra';
  return m;
}

/** Vidro: de dia reflete o céu; ao entardecer, cada janela acende conforme o seu atributo aLuz. */
function materialVidro(tex) {
  const m = new MeshStandardMaterial({ color: 0x26343d, roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false });
  const u = { uLuz: { value: 0 }, uReflexo: { value: new Color() }, uRuido: { value: tex.concreto } };
  m.userData = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace(VERTICE_MUNDO[0], `${VERTICE_MUNDO[1]}\nattribute float aLuz;\nvarying float vLuz;`)
      .replace(VERTICE_MUNDO[2], `${VERTICE_MUNDO[3]}\n  vLuz = aLuz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uLuz;
uniform vec3 uReflexo;
uniform sampler2D uRuido;
varying vec3 vMundo;
varying vec2 vUvMundo;
varying float vLuz;`)
      .replace('#include <emissivemap_fragment>', `
  float aceso = uLuz * vLuz;
  float variacao = 0.72 + 0.56 * texture2D( uRuido, vUvMundo * 0.13 ).g;
  totalEmissiveRadiance = vec3( 1.0, 0.7, 0.38 ) * ( aceso * variacao * 1.45 ) + uReflexo * ( 0.3 + 0.7 * smoothstep( 0.5, 6.5, vMundo.y ) );
  diffuseColor.a = mix( diffuseColor.a, 0.97, clamp( aceso, 0.0, 1.0 ) );`);
  };
  m.customProgramCacheKey = () => 'r3-vidro';
  return m;
}

/* =========================================================
   MODELO — a casa, peça por peça
   ---------------------------------------------------------
   peca(lote, [x0, x1, y0, y1, z0, z1], [entra, pronta], opções)
   Medidas em metros. x: largura · y: altura · z: profundidade (a frente da casa olha para +z).
   opções: modo (por onde cresce: 'y+', 'x+', 'z+', 'y-', 'pop' = do chão, 'c' = do centro),
           sai [começa a sair, sumiu], cor, linear (avanço constante), tipo e acab (só no lote 'obra').
   ========================================================= */
function montarModelo(peca) {
  const X = [-6, -2, 2, 6];            // eixos dos pilares (largura)
  const Z = [-4, 0, 4];                // eixos dos pilares (profundidade)
  const T = 0.22, M = T / 2;           // espessura de pilares, vigas e paredes
  const N0 = 0.30;                     // piso do térreo
  const V1 = 2.90, L1 = 3.28, N1 = 3.40; // fundo da viga, fundo da laje e piso do pavimento superior
  const V2 = 6.00, L2 = 6.38, N2 = 6.50; // idem, na cobertura
  const TOPO = 7.15;                   // topo da platibanda
  const BAL = 5.2;                     // face do balanço do pavimento superior
  const LOTE = { x0: -7.7, x1: 7.8, z0: -5.3, z1: 9.2 };
  const CALCADA = 7.9;                 // onde a calçada começa
  const CAVA = 0.6, R = 0.8;           // profundidade e meia largura das cavas das sapatas

  const SEMPRE = [-2, -1];
  const FERRO = 0x5e4a3b, LARANJA = 0xfe6903, GRAFITE = 0x232426;
  const BRANCO = 0xf3f1eb, CINZA = 0xa5a199;
  const C = (eixo, a0, a1, y0, y1, f0, f1) => (eixo === 'x' ? [a0, a1, y0, y1, f0, f1] : [f0, f1, y0, y1, a0, a1]);
  // caixa ao longo de qualquer eixo: (eixo, a0, a1, p0, p1, q0, q1) com p e q sendo os outros dois eixos
  const E = (eixo, a0, a1, p0, p1, q0, q1) => (eixo === 'x' ? [a0, a1, p0, p1, q0, q1] : eixo === 'y' ? [p0, p1, a0, a1, q0, q1] : [p0, p1, q0, q1, a0, a1]);

  /** Armadura: quatro barras longas e estribos a cada `passo`. */
  function gaiola(eixo, a0, a1, c1, c2, l1, l2, janela, saiBarras, saiEstribos, passo = 0.45, aEstribo = a1) {
    const e = 0.017;
    for (const sp of [-1, 1]) for (const sq of [-1, 1]) {
      peca('liso', E(eixo, a0, a1, c1 + sp * l1 - e, c1 + sp * l1 + e, c2 + sq * l2 - e, c2 + sq * l2 + e), janela, { modo: `${eixo}+`, cor: FERRO, sai: saiBarras, linear: true });
    }
    for (let a = a0 + passo * 0.6; a < aEstribo - 0.05; a += passo) {
      const t = janela[0] + ((a - a0) / (a1 - a0)) * (janela[1] - janela[0]);
      const o = { modo: 'c', cor: FERRO, sai: saiEstribos };
      for (const s of [-1, 1]) {
        peca('liso', E(eixo, a - e, a + e, c1 - l1 - e, c1 + l1 + e, c2 + s * l2 - e, c2 + s * l2 + e), [t, t + 0.012], o);
        peca('liso', E(eixo, a - e, a + e, c1 + s * l1 - e, c1 + s * l1 + e, c2 - l2 - e, c2 + l2 + e), [t, t + 0.012], o);
      }
    }
  }

  /** Parede entre dois pontos, recortando os vãos. As fiadas sobem juntas no pavimento inteiro. */
  function parede(eixo, fixo, a0, a1, y0, y1, vaos, o) {
    const esp = (o.esp || T) / 2;
    const seg = (s0, s1, sy0, sy1, tipo) => {
      if (s1 - s0 < 0.02 || sy1 - sy0 < 0.02) return;
      const t = (y) => o.t0 + ((y - o.yb) / (o.yt - o.yb)) * o.dur + (o.at || 0);
      peca('obra', C(eixo, s0, s1, sy0, sy1, fixo - esp, fixo + esp), [t(sy0), t(sy1)], { tipo, acab: 1, cor: o.cor, linear: true });
    };
    let cur = a0;
    for (const [v0, v1, vy0, vy1] of vaos) {
      seg(cur, v0, y0, y1, 1);     // pano cheio
      seg(v0, v1, y0, vy0, 1);     // peitoril
      seg(v0, v1, vy1, y1, 0);     // verga de concreto
      cur = v1;
    }
    seg(cur, a1, y0, y1, 1);
  }

  /** Esquadria de alumínio escuro com vidro, dividida em `n` folhas. */
  function esquadria(eixo, fixo, v0, v1, y0, y1, n, t, luz = 1) {
    const b = 0.055, p = 0.04;
    const quadro = { cor: GRAFITE, linear: true };
    const j = [t, t + 0.05];
    peca('liso', C(eixo, v0, v1, y0, y0 + b, fixo - p, fixo + p), j, quadro);
    peca('liso', C(eixo, v0, v1, y1 - b, y1, fixo - p, fixo + p), [t + 0.045, t + 0.05], quadro);
    for (let i = 0; i <= n; i++) {
      const a = i === 0 ? v0 : i === n ? v1 - b : v0 + ((v1 - v0) * i) / n - b / 2;
      peca('liso', C(eixo, a, a + b, y0, y1, fixo - p, fixo + p), j, quadro);
    }
    peca('vidro', C(eixo, v0 + b, v1 - b, y0 + b, y1 - b, fixo - 0.012, fixo + 0.012), [t + 0.04, t + 0.1], { linear: true, luz });
  }

  /* ---------- Terreno: base da maquete e terra com as cavas das sapatas ---------- */
  peca('liso', [LOTE.x0 - 0.3, LOTE.x1 + 0.3, -1.55, -1.4, LOTE.z0 - 0.3, LOTE.z1 + 0.3], SEMPRE, { cor: 0x161616 });
  peca('solo', [LOTE.x0, LOTE.x1, -1.4, -CAVA, LOTE.z0, LOTE.z1], SEMPRE);
  let zAnt = LOTE.z0;
  for (const z of Z) {
    peca('solo', [LOTE.x0, LOTE.x1, -CAVA, 0, zAnt, z - R], SEMPRE);
    let xAnt = LOTE.x0;
    for (const x of X) { peca('solo', [xAnt, x - R, -CAVA, 0, z - R, z + R], SEMPRE); xAnt = x + R; }
    peca('solo', [xAnt, LOTE.x1, -CAVA, 0, z - R, z + R], SEMPRE);
    zAnt = z + R;
  }
  peca('solo', [LOTE.x0, LOTE.x1, -CAVA, 0, zAnt, LOTE.z1], SEMPRE);

  /* ================= ETAPA 1 (0 → 1): preparação e fundação ================= */
  // Gabarito: estacas e tábuas em volta da obra, e os eixos marcados com cal
  {
    const G = 1.05, gx0 = X[0] - G, gx1 = X[3] + G, gz0 = Z[0] - G, gz1 = Z[2] + G;
    const sai = [0.9, 0.98];
    for (let i = 0; i <= 7; i++) {
      const x = gx0 + ((gx1 - gx0) * i) / 7;
      for (const z of [gz0, gz1]) peca('madeira', [x - 0.04, x + 0.04, 0, 0.95, z - 0.04, z + 0.04], [i * 0.005, 0.05 + i * 0.005], { sai });
    }
    for (let i = 1; i <= 4; i++) {
      const z = gz0 + ((gz1 - gz0) * i) / 5;
      for (const x of [gx0, gx1]) peca('madeira', [x - 0.04, x + 0.04, 0, 0.95, z - 0.04, z + 0.04], [0.01 + i * 0.005, 0.06 + i * 0.005], { sai });
    }
    const tabua = { sai, linear: true };
    peca('madeira', [gx0, gx1, 0.76, 0.92, gz1 + 0.04, gz1 + 0.07], [0.04, 0.1], { modo: 'x+', ...tabua });
    peca('madeira', [gx0, gx1, 0.76, 0.92, gz0 - 0.07, gz0 - 0.04], [0.04, 0.1], { modo: 'x+', ...tabua });
    peca('madeira', [gx0 - 0.07, gx0 - 0.04, 0.76, 0.92, gz0, gz1], [0.05, 0.11], { modo: 'z+', ...tabua });
    peca('madeira', [gx1 + 0.04, gx1 + 0.07, 0.76, 0.92, gz0, gz1], [0.05, 0.11], { modo: 'z+', ...tabua });
    const cal = { cor: 0xf4f1e8, linear: true };
    Z.forEach((z, k) => peca('liso', [X[0] - 0.7, X[3] + 0.7, 0, 0.012, z - 0.035, z + 0.035], [0.04 + k * 0.01, 0.1 + k * 0.01], { modo: 'x+', sai: [0.56, 0.62], ...cal }));
    X.forEach((x, k) => peca('liso', [x - 0.035, x + 0.035, 0, 0.012, Z[0] - 0.7, Z[2] + 0.7], [0.06 + k * 0.01, 0.12 + k * 0.01], { modo: 'z+', sai: [0.56, 0.62], ...cal }));
  }

  // Sapatas: escavação, armadura, concreto e reaterro
  const pilares = [];
  for (const x of X) for (const z of Z) pilares.push([x, z]);
  pilares.forEach(([x, z], k) => {
    const t = k * 0.011;
    const cava = [x - R, x + R, -CAVA, 0, z - R, z + R];
    peca('solo', cava, SEMPRE, { sai: [0.13 + t, 0.18 + t] });                                   // a terra da cava desce...
    peca('monte', x > 5 ? [x - 2.0, x - 0.85, -0.42, 0.42, z + 0.8, z + 1.9] : [x + 0.85, x + 2.0, -0.42, 0.42, z + 0.8, z + 1.9], [0.13 + t, 0.19 + t], { modo: 'c', sai: [0.56 + t * 0.6, 0.63 + t * 0.6] }); // ...e vira um monte ao lado
    for (const d of [-0.42, -0.14, 0.14, 0.42]) {                                                // malha da sapata
      peca('liso', [x - 0.52, x + 0.52, -0.55, -0.517, z + d - 0.017, z + d + 0.017], [0.27 + t, 0.31 + t], { modo: 'x+', cor: FERRO, sai: [0.475 + t, 0.48 + t] });
      peca('liso', [x + d - 0.017, x + d + 0.017, -0.517, -0.484, z - 0.52, z + 0.52], [0.29 + t, 0.33 + t], { modo: 'z+', cor: FERRO, sai: [0.475 + t, 0.48 + t] });
    }
    const tPilar = 1.07 + k * 0.015;                                                              // quando o concreto do pilar cobre os arranques
    gaiola('y', -0.5, 1.05, x, z, 0.07, 0.07, [0.31 + t, 0.36 + t], [tPilar + 0.05, tPilar + 0.055], [0.515 + t, 0.52 + t], 0.3, 0.2);
    peca('obra', [x - 0.6, x + 0.6, -CAVA, -0.25, z - 0.6, z + 0.6], [0.43 + t, 0.48 + t]);       // sapata
    peca('obra', [x - M, x + M, -0.25, 0.22, z - M, z + M], [0.47 + t, 0.52 + t]);                // pescoço do pilar
    peca('solo', cava, [0.56 + t * 0.6, 0.63 + t * 0.6]);                                         // reaterro
  });

  // Vigas baldrame: fôrma, armadura e concreto
  const baldrames = [...Z.map((z) => ['x', z, X[0] - M, X[3] + M]), ...X.map((x) => ['z', x, Z[0] - M, Z[2] + M])];
  baldrames.forEach(([eixo, f, a0, a1], k) => {
    const t = k * 0.008;
    for (const s of [-1, 1]) {
      const face = f + s * (M + 0.03);
      peca('madeira', C(eixo, a0, a1, 0, 0.26, face - 0.015, face + 0.015), [0.64 + t, 0.7 + t], { modo: `${eixo}+`, linear: true, sai: [0.94 + t, 0.99 + t] });
    }
    if (eixo === 'x') gaiola('x', a0, a1, 0.05, f, 0.11, 0.07, [0.7 + t, 0.77 + t], [0.89 + t, 0.895 + t], [0.89 + t, 0.895 + t], 0.6);
    else gaiola('z', a0, a1, f, 0.05, 0.07, 0.11, [0.7 + t, 0.77 + t], [0.89 + t, 0.895 + t], [0.89 + t, 0.895 + t], 0.6);
    peca('obra', C(eixo, a0, a1, -0.18, 0.22, f - M, f + M), [0.81 + t, 0.895 + t]);
  });
  peca('obra', [X[0] - M, X[3] + M, 0.22, N0, Z[0] - M, Z[2] + M], [0.93, 1.02], { modo: 'x+', linear: true }); // contrapiso

  /* ================= ETAPA 2 (1 → 2): estrutura ================= */
  const tSuperior = (x, z) => 1.68 + ((X.indexOf(x) - 1) * 3 + Z.indexOf(z)) * 0.016;
  pilares.forEach(([x, z], k) => {                                                                // pilares do térreo
    const t = 1.02 + k * 0.015, sobe = x > X[0];
    const saiBarras = sobe ? [tSuperior(x, z) + 0.09, tSuperior(x, z) + 0.095] : [1.47, 1.475];
    gaiola('y', 0.22, sobe ? 4.3 : 3.2, x, z, 0.07, 0.07, [t, t + 0.05], saiBarras, [t + 0.125, t + 0.13], 0.42, V1);
    peca('obra', [x - M, x + M, 0.22, V1, z - M, z + M], [t + 0.05, t + 0.13], { acab: 1, cor: CINZA, linear: true });
  });

  let n = 0;                                                                                      // escoras da laje
  for (const x of [-5, -3, -1, 1, 3, 5]) for (const z of [-3, -1, 1, 3, 4.65]) {
    if (z > 4 && x < -2) continue;
    const t = (n++) * 0.003;
    peca('liso', [x - 0.04, x + 0.04, N0, 3.22, z - 0.04, z + 0.04], [1.24 + t, 1.3 + t], { cor: LARANJA, sai: [1.93 + t, 2.0 + t] });
  }

  const vigas1 = [
    ...Z.map((z) => ['x', z, X[0] - M, X[3] + M, CINZA]),
    ['x', BAL - M, X[1] - M, X[3] + M, BRANCO],
    ['z', X[0], Z[0] - M, Z[2] + M, CINZA],
    ...X.slice(1).map((x) => ['z', x, Z[0] - M, BAL - M, CINZA]),
  ];
  vigas1.forEach(([eixo, f, a0, a1, cor], k) => peca('obra', C(eixo, a0, a1, V1, L1, f - M, f + M), [1.33 + k * 0.012, 1.4 + k * 0.012], { modo: `${eixo}+`, acab: 1, cor, linear: true }));

  const saiForma = { modo: 'x+', linear: true, sai: [1.96, 2.04] };                              // fôrma da laje
  peca('madeira', [X[0] - M, X[3] + M, 3.22, 3.27, Z[0] - M, Z[2] + M], [1.44, 1.52], saiForma);
  peca('madeira', [X[1] - M, X[3] + M, 3.22, 3.27, Z[2] + M, BAL], [1.47, 1.52], saiForma);
  for (let z = Z[0] + 0.25; z < BAL; z += 0.5) {                                                  // malha da laje
    const x0 = z > Z[2] ? X[1] : X[0];
    peca('liso', [x0, X[3], 3.295, 3.325, z - 0.015, z + 0.015], [1.5, 1.57], { modo: 'x+', cor: FERRO, linear: true, sai: [1.7, 1.705] });
  }
  for (let x = X[0] + 0.25; x < X[3]; x += 0.5) {
    const t = 1.5 + ((x - X[0]) / 12) * 0.06;
    peca('liso', [x - 0.015, x + 0.015, 3.325, 3.355, Z[0], x > X[1] ? BAL - 0.1 : Z[2]], [t, t + 0.02], { modo: 'z+', cor: FERRO, sai: [1.7, 1.705] });
  }
  const lajeT = (x) => 1.56 + ((x - (X[0] - M)) / (X[3] - X[0] + T)) * 0.14;                      // o concreto avança da esquerda para a direita
  peca('obra', [X[0] - M, X[1] - M, L1, N1, Z[0] - M, Z[2] + M], [1.56, lajeT(X[1] - M)], { modo: 'x+', acab: 1, cor: CINZA, linear: true });
  peca('obra', [X[1] - M, X[3] + M, L1, N1, Z[0] - M, Z[2] + M], [lajeT(X[1] - M), 1.7], { modo: 'x+', acab: 1, cor: BRANCO, linear: true });
  peca('obra', [X[1] - M, X[3] + M, L1, N1, Z[2] + M, BAL], [lajeT(X[1] - M), 1.7], { modo: 'x+', acab: 1, cor: BRANCO, linear: true });

  pilares.filter(([x]) => x > X[0]).forEach(([x, z]) => {                                         // pilares do pavimento superior
    const t = tSuperior(x, z);
    gaiola('y', N1, 6.34, x, z, 0.07, 0.07, [t, t + 0.05], [t + 0.125, t + 0.13], [t + 0.125, t + 0.13], 0.42, V2);
    peca('obra', [x - M, x + M, N1, V2, z - M, z + M], [t + 0.05, t + 0.13], { acab: 1, cor: BRANCO, linear: true });
  });
  const vigas2 = [
    ...Z.map((z) => ['x', z, X[1] - M, X[3] + M]),
    ['x', BAL - M, X[1] - M, X[3] + M],
    ...X.slice(1).map((x) => ['z', x, Z[0] - M, BAL - M]),
  ];
  vigas2.forEach(([eixo, f, a0, a1], k) => peca('obra', C(eixo, a0, a1, V2, L2, f - M, f + M), [1.9 + k * 0.01, 1.96 + k * 0.01], { modo: `${eixo}+`, acab: 1, cor: BRANCO, linear: true }));

  /* ================= ETAPA 3 (2 → 3): alvenaria ================= */
  peca('obra', [-7.3, -6.4, 0, 0.8, 5.6, 6.4], [1.93, 1.99], { tipo: 1, sai: [2.2, 2.6] });        // paletes de blocos
  peca('obra', [-7.3, -6.4, 0, 0.6, 6.7, 7.5], [1.95, 2.01], { tipo: 1, sai: [2.5, 2.9] });

  const T1 = { t0: 2.0, dur: 0.44, yb: N0, yt: V1, cor: CINZA };
  parede('x', Z[2], X[0] + M, X[1] - M, N0, V1, [[-5.5, -2.5, N0, 2.55]], T1);                    // frente: garagem
  parede('x', Z[2], X[1] + M, X[2] - M, N0, V1, [[-1.6, -0.4, N0, 2.55]], T1);                    // frente: porta de entrada
  parede('x', Z[2], X[2] + M, X[3] - M, N0, V1, [[2.4, 5.6, N0, 2.55]], T1);                      // frente: sala
  parede('z', X[0], Z[0] + M, Z[1] - M, N0, V1, [[-2.9, -1.1, 1.95, 2.5]], T1);                   // lateral esquerda
  parede('z', X[0], Z[1] + M, Z[2] - M, N0, V1, [[1.1, 2.9, 1.95, 2.5]], T1);
  for (let i = 0; i < 3; i++) parede('x', Z[0], X[i] + M, X[i + 1] - M, N0, V1, [], T1);           // fundos
  for (let i = 0; i < 2; i++) parede('z', X[3], Z[i] + M, Z[i + 1] - M, N0, V1, [], T1);           // lateral direita
  const D1 = { ...T1, at: 0.02, cor: BRANCO };                                                    // divisões internas
  parede('z', X[1], Z[0] + M, Z[1] - M, N0, V1, [], D1);
  parede('z', X[1], Z[1] + M, Z[2] - M, N0, V1, [[1.2, 2.1, N0, 2.4]], D1);
  parede('x', Z[1], X[1] + M, X[2] - M, N0, V1, [[-0.6, 0.4, N0, 2.4]], D1);
  parede('z', X[2], Z[0] + M, Z[1] - M, N0, V1, [], D1);

  const T2 = { t0: 2.46, dur: 0.46, yb: N1, yt: V2, cor: BRANCO };
  parede('x', BAL - M, X[1] - M, X[3] + M, N1, V2, [[-1.1, 1.3, 4.5, 5.45], [2.6, 5.4, 3.55, 5.7]], T2); // frente, na ponta do balanço
  parede('z', X[1], Z[2] + M, BAL - T, N1, V2, [], T2);
  parede('z', X[3], Z[2] + M, BAL - T, N1, V2, [], T2);
  parede('z', X[1], Z[0] + M, Z[1] - M, N1, V2, [[-2.9, -1.3, 4.45, 5.5]], T2);                   // lateral que dá para o terraço
  parede('z', X[1], Z[1] + M, Z[2] - M, N1, V2, [[1.0, 3.0, N1, 5.6]], T2);
  for (let i = 1; i < 3; i++) parede('x', Z[0], X[i] + M, X[i + 1] - M, N1, V2, [], T2);
  for (let i = 0; i < 2; i++) parede('z', X[3], Z[i] + M, Z[i + 1] - M, N1, V2, [], T2);
  const D2 = { ...T2, at: 0.02, esp: 0.15 };                                                      // quartos, corredor e banho
  parede('z', X[2], Z[0] + M, Z[1] - M, N1, V2, [], D2);
  parede('x', Z[1], X[1] + M, X[2] - M, N1, V2, [[-0.9, 0, N1, 5.5]], D2);
  parede('x', Z[1], X[2] + M, X[3] - M, N1, V2, [[2.5, 3.4, N1, 5.5]], D2);
  parede('z', 0.3, Z[1] + M, 2.5, N1, V2, [], D2);
  parede('x', 2.5, X[1] + M, 0.375, N1, V2, [[-1.2, -0.4, N1, 5.5]], D2);

  /* ================= ETAPA 4 (3 → 4): cobertura e fechamento ================= */
  peca('madeira', [X[1] + M, X[3] - M, 6.32, 6.37, Z[0] + M, BAL - T], [3.0, 3.09], { modo: 'x+', linear: true });  // fôrma da laje de cobertura
  for (let z = Z[0] + 0.25; z < BAL; z += 0.5) {
    peca('liso', [X[1], X[3], 6.395, 6.425, z - 0.015, z + 0.015], [3.07, 3.14], { modo: 'x+', cor: FERRO, linear: true, sai: [3.3, 3.305] });
  }
  for (let x = X[1] + 0.25; x < X[3]; x += 0.5) {
    const t = 3.07 + ((x - X[1]) / 8) * 0.06;
    peca('liso', [x - 0.015, x + 0.015, 6.425, 6.455, Z[0], BAL - 0.1], [t, t + 0.02], { modo: 'z+', cor: FERRO, sai: [3.3, 3.305] });
  }
  peca('obra', [X[1] - M, X[3] + M, L2, N2, Z[0] - M, BAL], [3.13, 3.3], { modo: 'x+', acab: 1, cor: BRANCO, linear: true }); // laje de cobertura

  const plat = { tipo: 1, acab: 1, cor: BRANCO, linear: true };                                    // platibanda
  peca('obra', [X[1] - M, X[3] + M, N2, TOPO, BAL - T, BAL], [3.3, 3.47], plat);
  peca('obra', [X[1] - M, X[3] + M, N2, TOPO, Z[0] - M, Z[0] + M], [3.31, 3.48], plat);
  peca('obra', [X[1] - M, X[1] + M, N2, TOPO, Z[0] + M, BAL - T], [3.32, 3.49], plat);
  peca('obra', [X[3] - M, X[3] + M, N2, TOPO, Z[0] + M, BAL - T], [3.33, 3.5], plat);
  const mureta = { ...plat, cor: CINZA };                                                         // mureta do terraço sobre a garagem
  peca('obra', [X[0] - M, X[1] - M, N1, 3.85, Z[2] - M, Z[2] + M], [3.34, 3.44], mureta);
  peca('obra', [X[0] - M, X[0] + M, N1, 3.85, Z[0] + M, Z[2] - M], [3.35, 3.45], mureta);
  peca('obra', [X[0] - M, X[1] - M, N1, 3.85, Z[0] - M, Z[0] + M], [3.36, 3.46], mureta);

  for (let i = 0; i < 8; i++) {                                                                   // manta asfáltica na cobertura
    const w = (X[3] - X[1] - T) / 8, x0 = X[1] + M + i * w;
    peca('liso', [x0, x0 + w, N2, N2 + 0.03, Z[0] + M, BAL - T], [3.5 + i * 0.018, 3.58 + i * 0.018], { modo: 'z+', cor: i % 2 ? 0x1b1c1e : 0x202124, linear: true });
  }
  for (let i = 0; i < 4; i++) {                                                                   // ...e no terraço
    const w = (X[1] - X[0] - T) / 4, x0 = X[0] + M + i * w;
    peca('liso', [x0, x0 + w, N1, N1 + 0.03, Z[0] + M, Z[2] - M], [3.56 + i * 0.02, 3.64 + i * 0.02], { modo: 'z+', cor: i % 2 ? 0x1b1c1e : 0x202124, linear: true });
  }

  /* ================= ETAPA 5 (4 → 5): acabamentos =================
     Chapisco, reboco e pintura não são peças: são frentes que descem pela fachada (ver materialObra). */
  const PORCELANATO = 0xe8e3d8;
  // esquadrias depois do reboco, junto com a pintura ("Portas e janelas instaladas" é item do acabamento)
  esquadria('x', Z[2], 2.4, 5.6, N0, 2.55, 3, 4.48);              // sala
  esquadria('x', BAL - M, 2.6, 5.4, 3.55, 5.7, 3, 4.52);         // suíte
  esquadria('x', BAL - M, -1.1, 1.3, 4.5, 5.45, 2, 4.56);        // janela em fita
  esquadria('z', X[1], 1.0, 3.0, N1, 5.6, 2, 4.6);              // porta do terraço
  esquadria('z', X[1], -2.9, -1.3, 4.45, 5.5, 2, 4.63);
  esquadria('z', X[0], -2.9, -1.1, 1.95, 2.5, 2, 4.65, 0.3);          // basculantes da garagem
  esquadria('z', X[0], 1.1, 2.9, 1.95, 2.5, 2, 4.67, 0.3);
  peca('obra', [-2.4, X[3] + M, 0, 0.27, Z[2] + M, 5.9], [4.3, 4.38], { modo: 'z+', linear: true });                // base da varanda
  peca('piso', [X[0] + M, X[3] - M, N0, N0 + 0.02, Z[0] + M, Z[2] - M], [4.36, 4.46], { modo: 'x+', cor: PORCELANATO, linear: true });
  peca('piso', [-2.4, X[3] + M, 0.27, 0.295, Z[2] + M, 5.9], [4.4, 4.48], { modo: 'x+', cor: PORCELANATO, linear: true });
  peca('madeira', [X[1] + M, X[3] - M, N1, N1 + 0.02, Z[0] + M, BAL - T], [4.4, 4.48], { modo: 'x+', cor: 0xd9b48c, linear: true });
  peca('piso', [X[0] + M, X[1] - M, N1 + 0.03, N1 + 0.055, Z[0] + M, Z[2] - M], [4.42, 4.5], { modo: 'z+', cor: 0xd6d3cc, linear: true });

  for (let i = 0; i < 4; i++) {                                                                   // proteção clara sobre a manta da cobertura
    const w = (X[3] - X[1] - T) / 4, x0 = X[1] + M + i * w;
    peca('piso', [x0, x0 + w, N2 + 0.03, N2 + 0.07, Z[0] + M, BAL - T], [3.78 + i * 0.02, 3.86 + i * 0.02], { modo: 'z+', cor: 0xcfccc5, linear: true });
  }
  for (let i = 0; i < 6; i++) {                                                                   // placas solares
    const x0 = 0.2 + (i % 3) * 1.15, z0 = -2.9 + Math.floor(i / 3) * 2.0;
    peca('liso', [x0, x0 + 1.05, N2 + 0.16, N2 + 0.2, z0, z0 + 1.8], [4.84 + i * 0.008, 4.88 + i * 0.008], { modo: 'c', cor: 0x16233d });
    peca('liso', [x0 + 0.1, x0 + 0.95, N2 + 0.07, N2 + 0.16, z0 + 0.3, z0 + 1.5], [4.84 + i * 0.008, 4.88 + i * 0.008], { modo: 'c', cor: GRAFITE });
  }
  for (let i = 0; i < 9; i++) {                                                                   // portão da garagem, de cima para baixo
    const y1 = 2.55 - i * 0.25;
    peca('liso', [-5.5, -2.5, y1 - 0.238, y1, Z[2] - 0.03, Z[2] + 0.01], [4.56 + i * 0.012, 4.58 + i * 0.012], { modo: 'y-', cor: 0x2c2d30 });
  }
  const MADEIRA_ESCURA = 0xb9825a;
  peca('madeira', [-1.6, -0.4, N0, 2.55, Z[2] - 0.04, Z[2] + 0.02], [4.62, 4.7], { cor: MADEIRA_ESCURA });          // porta de entrada
  peca('liso', [-0.64, -0.6, 0.95, 2.0, Z[2] + 0.02, Z[2] + 0.07], [4.69, 4.72], { cor: 0x18181a });               // puxador
  peca('liso', [-0.3, X[2] + M, N0, L1, Z[2] + M, Z[2] + M + 0.015], [4.6, 4.64], { modo: 'x+', cor: 0x2a2420 });   // fundo do ripado
  for (let x = -0.27, i = 0; x < X[2] + M - 0.05; x += 0.105, i++) {                                                // ripado de madeira
    peca('madeira', [x, x + 0.055, N0, L1, Z[2] + M + 0.015, Z[2] + M + 0.065], [4.62 + i * 0.006, 4.68 + i * 0.006], { cor: MADEIRA_ESCURA });
  }

  const rufo = { cor: GRAFITE, linear: true };                                                    // rufos de metal
  peca('liso', [X[1] - M - 0.02, X[3] + M + 0.02, TOPO, TOPO + 0.04, BAL - T - 0.02, BAL + 0.02], [3.78, 3.86], { modo: 'x+', ...rufo });
  peca('liso', [X[1] - M - 0.02, X[3] + M + 0.02, TOPO, TOPO + 0.04, Z[0] - M - 0.02, Z[0] + M + 0.02], [3.78, 3.86], { modo: 'x+', ...rufo });
  peca('liso', [X[1] - M - 0.02, X[1] + M + 0.02, TOPO, TOPO + 0.04, Z[0] + M, BAL - T], [3.8, 3.88], { modo: 'z+', ...rufo });
  peca('liso', [X[3] - M - 0.02, X[3] + M + 0.02, TOPO, TOPO + 0.04, Z[0] + M, BAL - T], [3.8, 3.88], { modo: 'z+', ...rufo });
  peca('liso', [X[0] - M - 0.02, X[1] - M, 3.85, 3.89, Z[2] - M - 0.02, Z[2] + M + 0.02], [3.8, 3.86], { modo: 'x+', ...rufo });
  peca('liso', [X[0] - M - 0.02, X[0] + M + 0.02, 3.85, 3.89, Z[0] - M, Z[2] - M], [3.8, 3.86], { modo: 'z+', ...rufo });
  peca('liso', [X[0] - M - 0.02, X[1] - M, 3.85, 3.89, Z[0] - M - 0.02, Z[0] + M + 0.02], [3.8, 3.86], { modo: 'x+', ...rufo });
  peca('vidro', [X[0] - M + 0.05, X[1] - M, 3.89, 4.5, Z[2] - 0.012, Z[2] + 0.012], [4.72, 4.8], { linear: true, luz: 0 }); // guarda-corpo de vidro
  peca('vidro', [X[0] - 0.012, X[0] + 0.012, 3.89, 4.5, Z[0], Z[2]], [4.72, 4.8], { linear: true, luz: 0 });
  peca('vidro', [X[0] + 0.012, X[1] - M, 3.89, 4.5, Z[0] - 0.012, Z[0] + 0.012], [4.72, 4.8], { linear: true, luz: 0 }); // fundos do terraço
  peca('liso', [X[0] - M + 0.05, X[1] - M, 4.5, 4.53, Z[2] - 0.03, Z[2] + 0.03], [4.79, 4.83], { modo: 'x+', ...rufo });
  peca('liso', [X[0] - 0.03, X[0] + 0.03, 4.5, 4.53, Z[0] - 0.03, Z[2] + 0.03], [4.79, 4.83], { modo: 'z+', ...rufo });
  peca('liso', [X[0] - 0.03, X[1] - M, 4.5, 4.53, Z[0] - 0.03, Z[0] + 0.03], [4.79, 4.83], { modo: 'x+', ...rufo });
  for (const x of [-5.7, -2.0, 5.78]) peca('liso', [x - 0.05, x + 0.05, 2.02, 2.24, Z[2] + M, Z[2] + M + 0.09], [4.8, 4.84], { modo: 'c', cor: 0x18181a }); // arandelas

  // Paisagismo e área externa
  peca('piso', [LOTE.x0, LOTE.x1, 0, 0.09, CALCADA, LOTE.z1], [4.7, 4.8], { modo: 'x+', cor: 0xc6c4bf, linear: true });      // calçada
  peca('obra', [LOTE.x0, LOTE.x1, 0, 0.11, LOTE.z1 - 0.16, LOTE.z1], [4.7, 4.8], { modo: 'x+', linear: true });              // meio-fio
  peca('piso', [-5.6, -2.4, 0, 0.07, Z[2] + M, CALCADA], [4.72, 4.82], { modo: 'z+', cor: 0x9a9791, linear: true });         // entrada de carros
  for (let i = 0; i < 4; i++) {                                                                                               // caminho até a porta
    const z0 = 6.02 + i * 0.47;
    peca('piso', [-1.65, -0.35, 0, 0.075, z0, z0 + 0.36], [4.8 + i * 0.012, 4.84 + i * 0.012], { modo: 'c', cor: 0xdcd9d2 });
  }
  for (let i = 0; i < 8; i++) {                                                                                               // grama em faixas
    const w = (LOTE.x1 - LOTE.x0) / 8, x0 = LOTE.x0 + i * w;
    peca('grama', [x0, x0 + w, 0, 0.05, LOTE.z0, CALCADA], [4.74 + i * 0.015, 4.86 + i * 0.015], { modo: 'z+', linear: true });
  }

  const sorte = sorteio(5);
  const verdes = [0xffffff, 0xe3ead2, 0xc6d4b0, 0xece8cc, 0xd2dcc0];
  let nPlanta = 0;
  const tufo = (x, y, z, rx, ry, rz) => {
    const t = 4.86 + (nPlanta++ % 16) * 0.005;
    peca('planta', [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], [t, t + 0.07], { modo: 'c', cor: verdes[Math.floor(sorte() * verdes.length)], rot: sorte() * 6.28 });
  };
  /** Arbusto: alguns tufos sobrepostos, para não parecer uma bola. */
  const arbusto = (x, z, r, h) => {
    tufo(x, h * 0.48, z, r, h * 0.52, r);
    for (let i = 0; i < 3; i++) {
      const ang = sorte() * 6.28, d = r * (0.35 + sorte() * 0.3), k = 0.55 + sorte() * 0.25;
      tufo(x + Math.cos(ang) * d, h * (0.45 + sorte() * 0.3), z + Math.sin(ang) * d, r * k, h * 0.42 * k + 0.1, r * k);
    }
  };
  /** Árvore: tronco fino e copa aberta, com tufos de tamanhos diferentes. */
  const arvore = (x, z, h, r) => {
    peca('liso', [x - 0.08, x + 0.08, 0, h + r * 0.5, z - 0.08, z + 0.08], [4.84, 4.92], { cor: 0x4a3b2e });
    for (let i = 0; i < 20; i++) {                               // tufos pequenos espalhados numa copa achatada
      const ang = i * 2.4 + sorte() * 0.5, sobe = (i + sorte()) / 20;
      const d = r * Math.sin(Math.PI * (0.12 + sobe * 0.8)) * (0.55 + sorte() * 0.4), k = r * (0.26 + sorte() * 0.12);
      tufo(x + Math.cos(ang) * d, h + r * (0.15 + sobe * 0.95), z + Math.sin(ang) * d, k, k * 0.82, k);
    }
    tufo(x, h + r * 0.6, z, r * 0.6, r * 0.5, r * 0.6);
  };
  for (let z = -4.6; z < 7.5; z += 1.0) arbusto(7.25 + (sorte() - 0.5) * 0.12, z, 0.4 + sorte() * 0.1, 0.8 + sorte() * 0.3);   // cerca viva à direita
  for (let x = -7.0; x < 6.8; x += 1.1) arbusto(x, -4.75 + (sorte() - 0.5) * 0.1, 0.42 + sorte() * 0.1, 1.0 + sorte() * 0.5);   // fundos
  for (const z of [-3.5, -2.4, -1.3, -0.2, 0.9, 2.0, 3.1]) arbusto(-7.15, z, 0.36 + sorte() * 0.08, 0.7 + sorte() * 0.25);      // lateral da garagem
  for (const z of [6.15, 6.85, 7.55]) arbusto(0.3, z, 0.26, 0.42);                                                              // buxinhos no caminho
  for (const x of [2.7, 3.65, 4.6]) arbusto(x, 6.3, 0.33, 0.5);                                                                 // canteiro em frente à sala
  arvore(6.0, 6.9, 2.2, 1.35);
  for (const z of [6.1, 6.8, 7.5]) peca('liso', [-0.14, -0.06, 0, 0.42, z - 0.04, z + 0.04], [4.92, 4.96], { cor: 0x18181a }); // balizadores

  /* ---------- Luzes do entardecer ---------- */
  // manchas de luz: [x0, x1, y0, y1, z0, z1] — uma das três medidas é zero (o plano da mancha)
  const luzes = [
    [1.6, 6.4, 0.3, 0.3, 4.0, 7.4],         // sala, no piso da varanda
    [-2.6, 0.6, 0.3, 0.3, 4.0, 6.4],        // entrada
    [-5.2, -1.9, 3.46, 3.46, 0.4, 3.6],     // porta do terraço
    [-2.7, -1.3, 0.9, 2.9, 4.2, 4.2],       // arandelas lavando a parede
    [-6.4, -5.0, 0.9, 2.9, 4.2, 4.2],
    [5.2, 6.3, 0.9, 2.9, 4.2, 4.2],
    [-0.85, 0.65, 0.09, 0.09, 5.35, 6.85],  // balizadores
    [-0.85, 0.65, 0.09, 0.09, 6.05, 7.55],
    [-0.85, 0.65, 0.09, 0.09, 6.75, 8.25],
  ];
  // volumes que precisam caber no quadro (a câmera se ajusta a eles)
  const volumes = [
    [LOTE.x0 - 0.3, LOTE.x1 + 0.3, -1.55, 0, LOTE.z0 - 0.3, LOTE.z1 + 0.3],
    [X[0] - M, X[3] + M, 0, TOPO + 0.1, Z[0] - M, BAL],
  ];
  return { luzes, volumes };
}

/* =========================================================
   CENA — montagem, luz e desenho
   ========================================================= */
/**
 * Cria a casa 3D dentro de `tela` (um <canvas>).
 * opcoes: nivel ('alto' | 'medio' | 'baixo'), adaptar (rebaixa a qualidade se o aparelho não acompanhar),
 *         aoDesistir (chamada se nem o nível mais baixo ficar fluido ou se o contexto gráfico se perder).
 */
export async function criarCasa3D(tela, opcoes = {}) {
  let nomeNivel = NIVEIS[opcoes.nivel] ? opcoes.nivel : escolherNivel();
  let nivel = NIVEIS[nomeNivel];
  const adaptar = opcoes.adaptar !== false;

  const renderer = new WebGLRenderer({
    canvas: tela,
    antialias: nomeNivel !== 'minimo',
    alpha: true,                           // fundo transparente: só a maquete aparece sobre a página
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: opcoes.exigirGpu !== false,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  if (adaptar) {                           // a placa de vídeo pode baixar o palpite (nunca subir)
    nomeNivel = pior(nomeNivel, limiteDaPlaca(renderer.getContext()));
    nivel = NIVEIS[nomeNivel];
  }
  const nivelInicial = ORDEM.indexOf(nomeNivel);

  const descartaveis = [];                 // tudo que precisa ser liberado no fim
  const guardar = (x) => { descartaveis.push(x); return x; };

  /* ---------- Texturas e materiais ---------- */
  const fabrica = criarTexturas(nivel.textura, Math.min(nivel.aniso, renderer.capabilities.getMaxAnisotropy()));
  const tex = {};
  for (const nome of ['concreto', 'bloco', 'solo', 'grama', 'folha', 'piso', 'madeira', 'luz']) {
    tex[nome] = guardar(await fabrica[nome]());
    await pausa();
  }

  const caixa = guardar(new BoxGeometry(1, 1, 1));
  const bola = guardar(new IcosahedronGeometry(0.5, nivel.folhagem));
  {                                         // deixa a bola irregular, para servir de copa, arbusto e monte de terra
    const pos = bola.attributes.position, r = criarRuido(11);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const k = 0.86 + r(x * 0.5 + 0.5, z * 0.5 + 0.5 + y * 0.37, 4, 2) * 0.3;
      pos.setXYZ(i, x * k, y * k, z * k);
    }
  }

  const mats = {
    obra: guardar(materialObra(tex)),
    // a terra escurece com a profundidade: dá leitura às cavas e ao corte do terreno na borda da maquete
    solo: guardar(materialMundo(tex.solo, 3.2, { roughness: 1 }, '\n  diffuseColor.rgb *= mix( 0.5, 1.0, smoothstep( -0.75, -0.02, vMundo.y ) );', 'r3-solo')),
    grama: guardar(materialMundo(tex.grama, 2.4, { roughness: 1 })),
    piso: guardar(materialMundo(tex.piso, 1.2, { roughness: 0.75 })),
    madeira: guardar(materialMundo(tex.madeira, 1.2, { roughness: 0.8 })),
    planta: guardar(materialMundo(tex.folha, 1.3, { roughness: 1 })),
    liso: guardar(new MeshStandardMaterial({ roughness: 0.6, metalness: 0.1 })),
    vidro: guardar(materialVidro(tex)),
  };

  /* ---------- Peças e lotes ---------- */
  const LOTES = {
    obra: { geo: guardar(caixa.clone()), mat: mats.obra, lanca: true, recebe: true },
    solo: { geo: caixa, mat: mats.solo, lanca: false, recebe: true },
    monte: { geo: bola, mat: mats.solo, lanca: true, recebe: true },
    grama: { geo: caixa, mat: mats.grama, lanca: false, recebe: true },
    piso: { geo: caixa, mat: mats.piso, lanca: true, recebe: true, cor: true },
    madeira: { geo: caixa, mat: mats.madeira, lanca: true, recebe: true, cor: true },
    planta: { geo: bola, mat: mats.planta, lanca: true, recebe: true, cor: true },
    liso: { geo: caixa, mat: mats.liso, lanca: true, recebe: true, cor: true },
    vidro: { geo: guardar(caixa.clone()), mat: mats.vidro, lanca: false, recebe: false },
  };
  const pecas = [];
  const folgas = sorteio(3);
  for (const lote of Object.values(LOTES)) lote.pecas = [];
  const peca = (nome, lim, entra, o = {}) => {
    const lote = LOTES[nome];
    const sai = o.sai || [99, 100];
    // Estrutura e paredes se sobrepõem alguns milímetros (cada peça com uma folga diferente):
    // evita frestas e faces brigando pelo mesmo pixel onde duas peças se encostam.
    if (nome === 'obra') {
      const f = 0.002 + folgas() * 0.0012;
      lim = [lim[0] - f, lim[1] + f, lim[2] - f, lim[3] + f, lim[4] - f, lim[5] + f];
    }
    const p = {
      lote, i: lote.pecas.length, lim, modo: o.modo || 'y+', linear: !!o.linear,
      e0: entra[0], e1: entra[1], ie: 1 / (entra[1] - entra[0]),
      s0: sai[0], s1: sai[1], is: 1 / (sai[1] - sai[0]),
      cos: Math.cos(o.rot || 0), sen: Math.sin(o.rot || 0),
      cor: o.cor ?? 0xffffff, tipo: o.tipo || 0, acab: o.acab || 0, luz: o.luz ?? 1, a: -1,
    };
    lote.pecas.push(p);
    pecas.push(p);
  };
  const extras = montarModelo(peca);
  await pausa();

  const cena = new Scene();
  const corTmp = new Color();
  for (const [nome, lote] of Object.entries(LOTES)) {
    const total = lote.pecas.length;
    const malha = new InstancedMesh(lote.geo, lote.mat, total);
    malha.instanceMatrix.setUsage(DynamicDrawUsage);
    malha.frustumCulled = false;
    malha.castShadow = lote.lanca;
    malha.receiveShadow = lote.recebe;
    if (nome === 'vidro') malha.renderOrder = 2;
    if (lote.cor || nome === 'obra') {
      const cores = new Float32Array(total * 3);
      lote.pecas.forEach((p, i) => { corTmp.setHex(p.cor); cores[i * 3] = corTmp.r; cores[i * 3 + 1] = corTmp.g; cores[i * 3 + 2] = corTmp.b; });
      malha.instanceColor = new InstancedBufferAttribute(cores, 3);
    }
    if (nome === 'obra') {
      const dados = new Float32Array(total * 2);
      lote.pecas.forEach((p, i) => { dados[i * 2] = p.tipo; dados[i * 2 + 1] = p.acab; });
      lote.geo.setAttribute('aObra', new InstancedBufferAttribute(dados, 2));
    }
    if (nome === 'vidro') lote.geo.setAttribute('aLuz', new InstancedBufferAttribute(Float32Array.from(lote.pecas, (p) => p.luz), 1));
    lote.malha = malha;
    lote.matrizes = malha.instanceMatrix.array;
    lote.min = Infinity;                   // faixa de peças que mudou desde o último envio à placa de vídeo
    lote.max = -1;
    cena.add(malha);
  }
  const listaLotes = Object.values(LOTES);
  await pausa();

  // Manchas de luz do entardecer (um único desenho)
  const geoLuz = guardar(new BufferGeometry());
  {
    const pos = [], uv = [], idx = [];
    extras.luzes.forEach(([x0, x1, y0, y1, z0, z1], q) => {
      if (y0 === y1) pos.push(x0, y0, z1, x1, y0, z1, x1, y0, z0, x0, y0, z0);
      else if (z0 === z1) pos.push(x0, y0, z0, x1, y0, z0, x1, y1, z0, x0, y1, z0);
      else pos.push(x0, y0, z1, x0, y0, z0, x0, y1, z0, x0, y1, z1);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      idx.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3);
    });
    geoLuz.setAttribute('position', new Float32BufferAttribute(pos, 3));
    geoLuz.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    geoLuz.setIndex(idx);
  }
  const matLuz = guardar(new MeshBasicMaterial({ map: tex.luz, color: 0xffb669, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  const brilho = new Mesh(geoLuz, matLuz);
  brilho.frustumCulled = false;
  brilho.renderOrder = 3;
  brilho.visible = false;
  cena.add(brilho);

  // Sombra da maquete sobre a "mesa"
  const matMesa = guardar(new ShadowMaterial({ opacity: 0.2, transparent: true, depthWrite: false }));
  const mesa = new Mesh(guardar(new PlaneGeometry(80, 80)), matMesa);
  mesa.rotation.x = -Math.PI / 2;
  mesa.position.y = -1.56;
  mesa.receiveShadow = true;
  cena.add(mesa);

  /* ---------- Luz ---------- */
  const ceu = new HemisphereLight(0xffffff, 0xffffff, 1);
  cena.add(ceu);
  const sol = new DirectionalLight(0xffffff, 1);
  sol.position.set(17, 26, 21);
  sol.target.position.set(0, 1, 1.5);
  const s = sol.shadow;
  s.camera.left = -15; s.camera.right = 15; s.camera.top = 14; s.camera.bottom = -14;
  s.camera.near = 5; s.camera.far = 80;
  s.bias = -0.0004; s.normalBias = 0.035; s.radius = 2.2;
  cena.add(sol, sol.target);
  const preenche = new DirectionalLight(0xdfe6f2, 0.45);     // luz de preenchimento, sem sombra, vinda do lado da câmera
  preenche.position.set(-20, 9, 14);
  cena.add(preenche);

  const DIA = { sol: new Color(0xfff1dc), ceu: new Color(0xf2f6ff), chao: new Color(0xc9b8a4) };
  const TARDE = { sol: new Color(0xa3b4dc), ceu: new Color(0x7d8fbb), chao: new Color(0x5e504b) };
  let entardecer = -1;
  function iluminar(d) {
    if (d === entardecer) return;
    entardecer = d;
    sol.color.lerpColors(DIA.sol, TARDE.sol, d);
    sol.intensity = misturar(3.1, 1.0, d);
    ceu.color.lerpColors(DIA.ceu, TARDE.ceu, d);
    ceu.groundColor.lerpColors(DIA.chao, TARDE.chao, d);
    ceu.intensity = misturar(1.25, 0.95, d);
    preenche.intensity = misturar(0.45, 0.2, d);
    mats.vidro.userData.uLuz.value = d;
    mats.vidro.userData.uReflexo.value.copy(DIA.ceu).multiplyScalar(0.3 * (1 - d));
    matLuz.opacity = d;
    brilho.visible = d > 0.001;
    matMesa.opacity = misturar(0.2, 0.12, d);
  }

  function aplicarSombra() {
    sol.castShadow = nivel.sombra > 0;
    if (s.mapSize.x !== nivel.sombra && nivel.sombra > 0) {
      s.mapSize.set(nivel.sombra, nivel.sombra);
      if (s.map) { s.map.dispose(); s.map = null; }
    }
  }
  aplicarSombra();

  /* ---------- Câmera fixa, em três quartos ---------- */
  const FOV = 24, ASPECTO = 640 / 520;
  const camera = new PerspectiveCamera(FOV, ASPECTO, 15, 160);
  {
    const az = (-37 * Math.PI) / 180, el = (24 * Math.PI) / 180;
    const dir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];   // do alvo para a câmera
    const dirH = Math.hypot(dir[0], dir[2]);
    const lado = [dir[2] / dirH, 0, -dir[0] / dirH];                                         // direita da câmera
    const cima = [-dir[1] * dir[0] / dirH, dirH, -dir[1] * dir[2] / dirH];                   // "para cima" da câmera
    const tanV = Math.tan((FOV * Math.PI) / 360), tanH = tanV * ASPECTO;
    const alvo = [0, 2, 1.5];
    let dist = 60;
    for (let volta = 0; volta < 8; volta++) {                                                // aproxima até a maquete caber com uma margem pequena
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const [ax, bx, ay, by, az2, bz] of extras.volumes) {
        for (const px of [ax, bx]) for (const py of [ay, by]) for (const pz of [az2, bz]) {
          const v = [px - alvo[0] - dir[0] * dist, py - alvo[1] - dir[1] * dist, pz - alvo[2] - dir[2] * dist];
          const fundoZ = -(v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]);
          const sx = (v[0] * lado[0] + v[2] * lado[2]) / (fundoZ * tanH);
          const sy = (v[0] * cima[0] + v[1] * cima[1] + v[2] * cima[2]) / (fundoZ * tanV);
          x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
        }
      }
      const cx = ((x0 + x1) / 2) * tanH * dist, cy = ((y0 + y1) / 2) * tanV * dist;
      for (let i = 0; i < 3; i++) alvo[i] += lado[i] * cx + cima[i] * cy;
      dist *= Math.max(x1 - x0, y1 - y0) / 2 / 0.94;
    }
    camera.position.set(alvo[0] + dir[0] * dist, alvo[1] + dir[1] * dist, alvo[2] + dir[2] * dist);
    camera.lookAt(alvo[0], alvo[1], alvo[2]);
  }
  const TAN_H = Math.tan((FOV * Math.PI) / 360) * ASPECTO;   // enquadramento horizontal constante
  let larg = 0, alt = 0, dprAtual = 0, sujo = true;
  function redimensionar() {
    const w = tela.clientWidth, h = tela.clientHeight;
    if (!w || !h) return;
    // densidade da tela, limitada pelo nível e pelo orçamento de pixels (nunca abaixo de 1)
    const limite = Math.min(window.devicePixelRatio || 1, nivel.dpr, Math.sqrt(nivel.pixels / (w * h)));
    const dpr = Math.max(1, Math.round(limite * 4) / 4);
    if (w === larg && h === alt && dpr === dprAtual) return;
    larg = w; alt = h; dprAtual = dpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = (Math.atan(TAN_H / camera.aspect) * 360) / Math.PI;
    camera.updateProjectionMatrix();
    sujo = true;
  }

  /* ---------- Etapa → posição de cada peça ---------- */
  function escrever(m, p, a) {
    const o = p.i * 16;
    if (a <= 0.0005) { m.fill(0, o, o + 15); m[o + 15] = 1; return; }      // escala zero: a peça some
    const L = p.lim;
    let sx = L[1] - L[0], sy = L[3] - L[2], sz = L[5] - L[4];
    let cx = (L[0] + L[1]) / 2, cy = (L[2] + L[3]) / 2, cz = (L[4] + L[5]) / 2;
    switch (p.modo) {
      case 'y+': cy = L[2] + (sy * a) / 2; sy *= a; break;
      case 'y-': cy = L[3] - (sy * a) / 2; sy *= a; break;
      case 'x+': cx = L[0] + (sx * a) / 2; sx *= a; break;
      case 'z+': cz = L[4] + (sz * a) / 2; sz *= a; break;
      case 'pop': cy = L[2] + (sy * a) / 2; sx *= a; sy *= a; sz *= a; break;
      default: sx *= a; sy *= a; sz *= a;                                    // 'c': cresce a partir do centro
    }
    m[o] = sx * p.cos; m[o + 1] = 0; m[o + 2] = -sx * p.sen; m[o + 3] = 0;
    m[o + 4] = 0; m[o + 5] = sy; m[o + 6] = 0; m[o + 7] = 0;
    m[o + 8] = sz * p.sen; m[o + 9] = 0; m[o + 10] = sz * p.cos; m[o + 11] = 0;
    m[o + 12] = cx; m[o + 13] = cy; m[o + 14] = cz; m[o + 15] = 1;
  }

  const janela = (e, t0, t1) => { const t = (e - t0) / (t1 - t0); return t <= 0 ? 0 : t >= 1 ? 1 : suave(t); };
  function aplicar(e) {
    for (let k = 0; k < pecas.length; k++) {
      const p = pecas[k];
      let a = 0;
      if (e >= p.e1) a = 1;
      else if (e > p.e0) { a = (e - p.e0) * p.ie; if (!p.linear) a = suave(a); }
      if (e > p.s0) {
        if (e >= p.s1) a = 0;
        else { const t = (e - p.s0) * p.is; a *= 1 - (p.linear ? t : suave(t)); }
      }
      if (a !== p.a) {
        p.a = a;
        const lote = p.lote;
        escrever(lote.matrizes, p, a);
        if (p.i < lote.min) lote.min = p.i;
        if (p.i > lote.max) lote.max = p.i;
      }
    }
    // envia à placa de vídeo só o trecho que mudou (no meio de uma etapa, poucas peças se mexem)
    for (const lote of listaLotes) {
      if (lote.max < 0) continue;
      const matriz = lote.malha.instanceMatrix;
      matriz.clearUpdateRanges();
      matriz.addUpdateRange(lote.min * 16, (lote.max - lote.min + 1) * 16);
      matriz.needsUpdate = true;
      lote.min = Infinity;
      lote.max = -1;
    }
    const acab = mats.obra.userData.acab;                  // frentes de chapisco, reboco e pintura
    acab[0] = janela(e, 4.0, 4.2);
    acab[1] = janela(e, 4.16, 4.44);
    acab[2] = janela(e, 4.48, 4.76);
    iluminar(janela(e, 5.05, 5.8));
  }

  /* ---------- Desenho sob demanda ---------- */
  let alvo = 0, atual = 0, desenhado = -1, ultimo = 0, seguido = false, vivo = true;
  const amostras = [];
  let folga = 0;

  /* Fluidez: compara o tempo entre quadros com o ritmo natural da tela (periodo). "Lento" é ficar abaixo de
     ~45 quadros por segundo E bem abaixo do que a tela consegue; assim uma tela de 120 Hz a 60 qps, ou o
     iPhone em modo de economia (30 qps para a página toda), não são confundidos com aparelho fraco. */
  let periodo = 16.7, lento = 25, muitoLento = 45;
  let subiu = false, podeSubir = true;

  function trocarNivel(nome) {
    nomeNivel = nome;
    nivel = NIVEIS[nome];
    aplicarSombra();
    larg = 0;
    redimensionar();
    folga = 6;                                              // os primeiros quadros depois da troca não contam
  }

  /** Decide a partir da mediana de uma sequência de quadros: desce um nível (ou direto ao último, se estiver
      muito lento), sobe um nível se sobrou fôlego depois de uma descida, ou desiste do 3D no último nível. */
  function avaliar(mediana, total) {
    const i = ORDEM.indexOf(nomeNivel), ultimoNivel = ORDEM.length - 1;
    if (mediana > muitoLento || (total >= 40 && mediana > lento)) {
      amostras.length = 0;
      if (i < ultimoNivel) {
        if (subiu) podeSubir = false;                       // subiu e não aguentou: fica neste nível de vez
        trocarNivel(ORDEM[mediana > muitoLento * 1.6 ? ultimoNivel : i + 1]);
      } else if (mediana > muitoLento && opcoes.aoDesistir) {
        opcoes.aoDesistir('lento');
      }
    } else if (total >= 40) {
      amostras.length = 0;
      if (podeSubir && i > nivelInicial && mediana < periodo * 1.15) {   // a queda foi passageira
        subiu = true;
        trocarNivel(ORDEM[i - 1]);
      }
    }
  }

  /** Um quadro: aproxima a casa da etapa pedida e desenha se algo mudou. Devolve true enquanto ainda falta chegar. */
  function quadro(agora) {
    if (!vivo) return false;
    const dt = seguido ? Math.min(agora - ultimo, 100) : 16.7;
    ultimo = agora;
    const dif = alvo - atual;
    if (Math.abs(dif) < 0.0006) atual = alvo;
    else atual += dif * (1 - Math.exp(-dt / 95));
    if (atual !== desenhado || sujo) {
      aplicar(atual);
      renderer.render(cena, camera);
      desenhado = atual;
      sujo = false;
      if (adaptar && seguido) {                             // mede a fluidez só em sequências de quadros
        if (folga > 0) folga--;
        else {
          amostras.push(dt);
          const total = amostras.length;
          if (total >= 12) {                                // reage rápido se estiver muito lento; com calma se for por pouco
            avaliar(amostras.slice().sort((x, y) => x - y)[total >> 1], total);
          }
        }
      }
    }
    seguido = atual !== alvo;
    return seguido;
  }

  const perdeu = (ev) => { ev.preventDefault(); vivo = false; if (opcoes.aoDesistir) opcoes.aoDesistir('contexto'); };
  tela.addEventListener('webglcontextlost', perdeu);

  await pausa();
  redimensionar();
  aplicar(0);
  await pausa();
  if (renderer.compileAsync) await renderer.compileAsync(cena, camera);     // compila os shaders sem travar a página
  await pausa();
  if (adaptar) {
    periodo = await medirPeriodo();
    lento = Math.max(periodo * 1.5, 22);
    muitoLento = Math.max(periodo * 2.5, 45);
  }

  return {
    /** Informa a etapa desejada (0 a 6). Com `jaVai`, pula direto, sem transição. */
    definir(etapa, jaVai = false) {
      alvo = Math.min(Math.max(etapa, 0), 6);
      if (jaVai) atual = alvo;
    },
    quadro,
    redimensionar,
    /** Desenha imediatamente (usado na primeira imagem). */
    desenhar() { sujo = true; quadro(performance.now()); },
    /** Para conferir no console (abra o site com ?casa=auto): r3Casa.info() */
    info: () => ({
      nivel: nomeNivel,
      dpr: dprAtual,
      pixels: Math.round(larg * alt * dprAtual * dprAtual),
      periodo: Math.round(periodo * 10) / 10,
      pecas: pecas.length,
      chamadas: renderer.info.render.calls,
      triangulos: renderer.info.render.triangles,
      etapa: atual,
    }),
    /** Libera tudo: geometrias, materiais, texturas e o contexto gráfico. */
    destruir() {
      vivo = false;
      tela.removeEventListener('webglcontextlost', perdeu);
      for (const lote of listaLotes) { cena.remove(lote.malha); lote.malha.dispose(); }
      for (const x of descartaveis) x.dispose();
      if (s.map) s.map.dispose();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    },
  };
}
