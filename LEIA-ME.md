# Site R3 Construções

Conceito: **o site como uma prancha de obra**. No topo, uma maquete 3D de uma casa contemporânea é
construída conforme a rolagem (fundação → estrutura → alvenaria → cobertura → acabamento) e termina
entregue, ao entardecer, com as luzes acesas. Rolar para cima desfaz a obra. A navegação é uma doca
embaixo, com uma régua que mostra o quanto da página já foi percorrido. O rodapé é o carimbo da prancha.

## Arquivos
- `index.html`: a página (textos e fotos fixas)
- `style.css`: o visual (cores, fontes e tamanhos no topo, em `:root`)
- `script.js`: **dados da empresa e lista de obras** no topo do arquivo
- `js/casa3d.js`: a **casa 3D** da abertura (medidas, peças e ordem da obra)
- `js/three.r3.min.js`: biblioteca three.js, só com as partes que a casa usa (não editar)
- `img/casa/`: uma imagem pronta por etapa (capa enquanto o 3D carrega e alternativa sem 3D)
- `img/`: logo e imagens · `fonts/`: fonte Archivo (já reduzida) · `favicon.ico`: ícone da aba
- `ferramentas/`: apoio para manutenção; **não precisa ir para a hospedagem**

## Telefone, e-mail e endereço
Ficam **só** no `EMPRESA`, no topo do `script.js`: `whatsapp` (55 + DDD + número, só dígitos) e
`whatsappTexto` (como o número aparece escrito). Esse número vale para os botões de WhatsApp e para o
"Ligar agora". O `script.js` escreve esses dados por cima do `index.html`, por isso trocar o número
direto no HTML não muda nada no site.

## Versão celular
Mesma página, reorganizada abaixo de 900/700 px de largura:
- a casa fica numa faixa branca presa no topo, e os textos das etapas passam por baixo dela;
  a faixa de etapas mostra só os números e abre o nome da etapa atual;
- serviços e obras viram faixas de arrastar para o lado, com contador e régua embaixo;
- a doca some no topo da página (a abertura já tem os botões) e enquanto o teclado está aberto
  num campo do formulário.

## Cores
Preto da logo, branco e laranja. O laranja aparece só onde há ação (botão "Pedir orçamento",
envio do formulário) e na régua de progresso, como a tecla de igual nas calculadoras da Braun.

## Fotos
As fotos atuais são **ilustrativas** (Unsplash, uso gratuito) e carregam do servidor do Unsplash.
Antes de publicar, troque pelas fotos reais das obras:
1. Salve cada foto em WebP, em duas larguras: `img/obras/<obra>/01-640.webp` e `img/obras/<obra>/01-1024.webp`
   (dá para converter grátis em squoosh.app).
2. Em `script.js`, troque `'unsplash:...'` por `'img/obras/<obra>/01'`.
As fotos fixas (fim do desenho no topo, serviços e empresa) ficam no `index.html`: procure por `images.unsplash.com`.

## Testar no computador
VS Code → extensão **Live Server** → botão direito no `index.html` → **Open with Live Server**.
Abrindo o `index.html` com duplo clique o site funciona, mas a casa 3D não carrega (o navegador
bloqueia módulos em arquivos locais): aparecem só as imagens das etapas.

## Casa 3D da abertura
A rolagem vira um número, a **etapa** (0 a 6), e a casa é desenhada naquele ponto da obra:
1 fundação · 2 estrutura · 3 alvenaria · 4 cobertura · 5 acabamento · 6 entrega.
- A conta da etapa fica em `script.js` (`iniciarObraViva`); a casa fica em `js/casa3d.js`.
- A casa só é carregada depois que a página já apareceu. Até lá (e em quem não tem 3D) aparece a
  imagem da etapa, de `img/casa/`.
- Sem 3D ficam só as imagens, trocando a cada etapa: navegador sem WebGL, computador sem placa de
  vídeo, economia de dados ligada ou "reduzir movimento" ligado no sistema.
- A qualidade se ajusta ao aparelho (três níveis: `alto`, `medio`, `baixo`) e cai sozinha se a
  rolagem não ficar fluida.

**Testar um modo específico:** acrescente ao endereço `?casa=alto`, `?casa=medio`, `?casa=baixo`
(força o nível) ou `?casa=foto` (só as imagens).

**Mudar a casa:** em `js/casa3d.js`, procure por `MODELO`. Cada peça é uma linha
`peca(material, [x0, x1, y0, y1, z0, z1], [entra, pronta], opções)`, com medidas em metros e os
tempos na escala das etapas (ex.: `[2.0, 2.4]` = sobe durante o começo da alvenaria). As cores da
pintura são `BRANCO` e `CINZA`, no começo do modelo.

**Depois de mudar a casa, gere as imagens de novo:** abra `ferramentas/capas.html` pelo Live Server,
baixe os 14 arquivos e salve em `img/casa/`.

## Publicar na Hostinger
hPanel → **Gerenciador de arquivos** → `public_html` → envie `index.html`, `style.css`, `script.js`,
`favicon.ico` e as pastas `img`, `fonts` e `js`.

## Dados de cada obra
Em `script.js`, cada item de `OBRAS` tem:
- `titulo`, `tipo` (Residencial, Comercial ou Reforma) e `local`
- `cliente`, `area`, `duracao`, `entrega`: aparecem no cartão e na ficha da obra
- `descricao`: uma ou duas frases sobre a obra
- `servicos`: lista do que a R3 executou
- `fotos`: a primeira é a capa

As obras aparecem na ordem da lista (hoje: 2 residenciais, 2 comerciais e 2 reformas).

Os clientes, áreas e prazos atuais são **dados de exemplo**. Troque pelos reais, e peça
autorização ao cliente antes de colocar o nome dele (ou use só "Cliente particular").
Campo que ficar vazio (`''`) simplesmente não aparece.

## Mapa
Em `script.js`, no campo `mapa` de `EMPRESA`, escreva o endereço completo como você
buscaria no Google Maps (ex.: `'Rua X, 123, Centro, Luziânia-GO'`). Se a R3 tiver
perfil no Google Meu Negócio, use o nome exato do perfil (ex.: `'R3 Construções Luziânia'`)
que o mapa mostra o pino com o nome da empresa.
