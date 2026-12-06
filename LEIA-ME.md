# Loja — Hinário nº 5 em Fingerstyle (Fingerstyle CCB)

Site de vendas do hinário de violão fingerstyle do canal **Fingerstyle CCB** (@ccbfingerstyle), com as cores do canal.
Pedido e pagamento: WhatsApp + Pix, e você envia os PDFs. Os dados de contato e Pix são os mesmos dos outros sites.

## 1. Preços e dados (arquivo `config.js`)
- `precoAvulso: 1` → R$ 1,00 por hino.
- `completo.preco: 12` → R$ 12,00 o hinário completo (725 páginas). Compensa a partir de 12 hinos avulsos;
  a economia e o "compensa a partir de X hinos" se recalculam sozinhos se você mudar os valores.
- `completo.pronto: false` tira o completo da venda (vira "Avise-me no lançamento").
- `whatsapp`, `pix.chave`, `pix.nome` e `youtube` também ficam aí.

## 2. Hinos e prévias
**Qualquer hino de 1 a 480 pode ser pedido.** A vitrine mostra os que têm prévia (hoje 001, 002 e 004), listados em `partituras.js`.
Para incluir uma prévia nova (no computador, com Python, poppler e Pillow):
```
python3 ferramentas/adicionar_hino.py "Hino_005.pdf" --compasso 4/4 --bpm 60
```
Ele gera `img/previas/hino-005.jpg` (1ª página) e acrescenta a linha em `partituras.js`.
Os PDFs **não** ficam no site: são enviados pelo WhatsApp depois do Pix.

## 3. Publicar no GitHub Pages
Envie todos os arquivos (inclusive `.nojekyll`) para um repositório, depois **Settings → Pages → Deploy from a branch → main → / (root)**.

## 4. Atualizar
Se mudar imagens ou estilos, aumente `VERSAO` em `sw.js` (ex.: `fs5-v2`). Mudanças em `config.js`, `hinos.js`, `partituras.js` e `app.js` aparecem sem isso.
