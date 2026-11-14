# Site R3 Construções

Conceito: **o site como uma prancha de obra**. No topo, a casa é erguida peça por peça
conforme a rolagem (fundação → estrutura → alvenaria → cobertura → acabamento) e vira a foto
da casa pronta, com as luzes acesas. A navegação é uma doca embaixo, com uma régua que mostra o quanto da página
já foi percorrido. O rodapé é o carimbo da prancha.

## Arquivos
- `index.html`: a página (textos e fotos fixas)
- `style.css`: o visual (cores, fontes e tamanhos no topo, em `:root`)
- `script.js`: **dados da empresa e lista de obras** no topo do arquivo
- `img/`: logo e imagens · `fonts/`: fonte Archivo (já reduzida) · `favicon.ico`: ícone da aba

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

## Publicar na Hostinger
hPanel → **Gerenciador de arquivos** → `public_html` → envie `index.html`, `style.css`, `script.js`,
`favicon.ico` e as pastas `img` e `fonts`.

## Dados de cada obra
Em `script.js`, cada item de `OBRAS` tem:
- `titulo`, `tipo` (vira filtro) e `local`
- `cliente`, `area`, `duracao`, `entrega`: aparecem no cartão e na ficha da obra
- `descricao`: uma ou duas frases sobre a obra
- `servicos`: lista do que a R3 executou
- `fotos`: a primeira é a capa

Os clientes, áreas e prazos atuais são **dados de exemplo**. Troque pelos reais, e peça
autorização ao cliente antes de colocar o nome dele (ou use só "Cliente particular").
Campo que ficar vazio (`''`) simplesmente não aparece.

## Mapa
Em `script.js`, no campo `mapa` de `EMPRESA`, escreva o endereço completo como você
buscaria no Google Maps (ex.: `'Rua X, 123, Centro, Luziânia-GO'`). Se a R3 tiver
perfil no Google Meu Negócio, use o nome exato do perfil (ex.: `'R3 Construções Luziânia'`)
que o mapa mostra o pino com o nome da empresa. O botão "Como chegar" usa o mesmo campo.
