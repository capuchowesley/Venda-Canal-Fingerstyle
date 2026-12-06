(function () {
  'use strict';
  var C = window.CONFIG, H = window.HINOS, P = (window.PARTITURAS || []).slice().sort(function (a, b) { return a.n - b.n; });
  var $ = function (id) { return document.getElementById(id); };
  var brl = function (v) { return v.toFixed(2).replace('.', ','); };
  var pad = function (n) { return String(n).padStart(3, '0'); };
  var titulo = function (n) { return H[n] || ('Hino ' + pad(n)); };
  var KEY = 'fs5_carrinho_v1';
  var cart = [];
  var porNumero = {};
  P.forEach(function (p) { porNumero[p.n] = p; });
  var disponivel = function (n) { return n >= 1 && n <= C.totalHinos; };  // qualquer hino do hinário pode ser pedido
  var NOME = 'Hinário nº 5 em Fingerstyle';

  /* ---------- textos de preço e números ---------- */
  function txt(sel, v) { document.querySelectorAll(sel).forEach(function (e) { e.textContent = v; }); }
  txt('[data-total]', C.totalHinos);
  txt('[data-preco-avulso]', brl(C.precoAvulso));
  if (C.completo && typeof C.completo.preco === 'number') txt('[data-preco-completo]', brl(C.completo.preco));
  $('pixChave').textContent = C.pix.chave;
  $('pixNome').textContent = C.pix.nome ? 'Favorecido: ' + C.pix.nome : '';

  /* ---------- hinário completo (em produção ou à venda) ---------- */
  var comp = C.completo || {};
  var temPreco = typeof comp.preco === 'number' && comp.preco > 0;
  var aVenda = !!comp.pronto && temPreco;
  (function () {
    var box = $('precoCompletoBox'), eco = $('ecoTexto'), btn = $('btnCompleto'), nota = $('notaCompleto'), rib = $('ribCompleto');
    if (temPreco) {
      box.innerHTML = '<small>R$</small> <span></span>';
      box.firstChild.nextSibling.nextSibling.textContent = brl(comp.preco);
      var cheio = C.totalHinos * C.precoAvulso;
      eco.textContent = cheio > comp.preco
        ? 'Sai a R$ ' + brl(comp.preco / C.totalHinos) + ' por hino · compensa a partir de ' + Math.ceil(comp.preco / C.precoAvulso) + ' hinos avulsos · economia de R$ ' + brl(cheio - comp.preco)
        : '';
    } else {
      box.className = 'price soon-price'; box.textContent = 'Valor em breve';
      eco.textContent = 'O valor será divulgado quando a produção terminar.';
    }
    if (aVenda) {
      rib.textContent = 'Melhor valor';
      $('heroCompleto').hidden = false;
      btn.textContent = 'Quero o hinário completo';
      nota.textContent = '';
      btn.addEventListener('click', function () {
        zap('Olá! Quero o *' + NOME + ' completo* (' + C.totalHinos + ' hinos em um único PDF) por R$ ' + brl(comp.preco) + '.\nPode me passar os dados para o pagamento via Pix?');
      });
    } else {
      rib.textContent = 'Em produção';
      btn.textContent = 'Avise-me no lançamento';
      nota.textContent = 'Sem compromisso: você só recebe um aviso quando o hinário completo ficar pronto.';
      btn.addEventListener('click', function () {
        zap('Olá! Tenho interesse no *' + NOME + ' completo*. Me avise quando ele for lançado, por favor.');
      });
    }
  })();

  if (comp.paginas) $('liPaginas').textContent = ' (' + comp.paginas.toLocaleString('pt-BR') + ' páginas)';

  /* ---------- toast ---------- */
  var tt;
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 2200);
  }

  /* ---------- lightbox ---------- */
  var lb = $('lightbox');
  function abrirLb(src, cap) {
    $('lbImg').src = src; $('lbImg').alt = 'Prévia ampliada: ' + cap; $('lbCap').textContent = cap;
    lb.hidden = false; document.body.style.overflow = 'hidden'; $('lbClose').focus();
  }
  function fecharLb() { lb.hidden = true; document.body.style.overflow = ''; }
  var peek = $('peek');
  (comp.previas || []).forEach(function (v) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'peek-i';
    b.innerHTML = '<img loading="lazy" alt=""><span></span>';
    b.querySelector('img').src = v.img; b.querySelector('img').alt = 'Hinário completo: ' + v.legenda;
    b.querySelector('span').textContent = v.legenda;
    b.addEventListener('click', function () { abrirLb(v.img, 'Hinário completo · ' + v.legenda); });
    peek.appendChild(b); peek.hidden = false;
  });
  $('lbClose').addEventListener('click', fecharLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) fecharLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharLb(); });

  /* ---------- catálogo (hinos disponíveis) ---------- */
  var grade = $('grade');
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var cards = {};

  P.forEach(function (p) {
    var src = 'img/previas/hino-' + pad(p.n) + '.jpg';
    var el = document.createElement('article'); el.className = 'pcard';
    el.innerHTML =
      '<button class="thumb" type="button"><img loading="lazy" alt=""><span class="zoom">Ampliar</span></button>' +
      '<div class="meta"><span class="num"></span><h4></h4><p class="autor"></p><div class="tags"></div></div>' +
      '<div class="foot"><span class="pr"><small>R$</small> <span class="v"></span></span><button class="btn btn-gold add" type="button"></button></div>';
    el.querySelector('img').src = src;
    el.querySelector('img').alt = 'Prévia da partitura do hino ' + pad(p.n);
    el.querySelector('.num').textContent = 'HINO ' + pad(p.n);
    el.querySelector('h4').textContent = titulo(p.n);
    el.querySelector('.autor').textContent = p.autor || '';
    el.querySelector('.autor').hidden = !p.autor;
    var tags = [p.tom, p.compasso, '♩ = ' + p.bpm, p.pags + (p.pags > 1 ? ' páginas' : ' página')];
    tags.forEach(function (t) { if (!t) return; var s = document.createElement('span'); s.textContent = t; el.querySelector('.tags').appendChild(s); });
    el.querySelector('.v').textContent = brl(C.precoAvulso);
    el.querySelector('.thumb').addEventListener('click', function () { abrirLb(src, pad(p.n) + ' – ' + titulo(p.n)); });
    el.querySelector('.add').addEventListener('click', function () {
      if (cart.indexOf(p.n) === -1) adicionar(p.n); else remover(p.n);
    });
    el._busca = norm(pad(p.n) + ' ' + p.n + ' ' + titulo(p.n) + ' ' + (p.autor || ''));
    cards[p.n] = el; grade.appendChild(el);
  });

  $('filtro').addEventListener('input', function () {
    var q = norm(this.value.trim()), vis = 0;
    P.forEach(function (p) { var ok = !q || cards[p.n]._busca.indexOf(q) !== -1; cards[p.n].hidden = !ok; if (ok) vis++; });
    $('semResultado').hidden = vis > 0;
  });

  /* ---------- carrinho ---------- */
  try { cart = JSON.parse(localStorage.getItem(KEY) || '[]').filter(disponivel); } catch (e) { cart = []; }
  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }

  function render() {
    cart.sort(function (a, b) { return a - b; });
    var ul = $('chips'); ul.innerHTML = '';
    cart.forEach(function (n) {
      var li = document.createElement('li'); li.className = 'chip';
      li.innerHTML = '<span><b>' + pad(n) + '</b></span><button type="button" aria-label="Remover hino ' + pad(n) + '">×</button>';
      li.querySelector('span').appendChild(document.createTextNode(' ' + titulo(n)));
      li.querySelector('button').addEventListener('click', function () { remover(n); });
      ul.appendChild(li);
    });
    var q = cart.length, total = q * C.precoAvulso;
    $('vazio').hidden = q > 0;
    $('totalBox').hidden = q === 0;
    $('qtd').textContent = q;
    $('total').textContent = brl(total);
    $('btnPedido').disabled = q === 0;
    $('btnLimpar').hidden = q === 0;
    P.forEach(function (p) {
      var no = cart.indexOf(p.n) !== -1, el = cards[p.n], b = el.querySelector('.add');
      el.classList.toggle('no-carrinho', no);
      b.textContent = no ? '✓ No pedido' : 'Adicionar';
      b.classList.toggle('btn-done', no); b.classList.toggle('btn-gold', !no);
      b.setAttribute('aria-pressed', no ? 'true' : 'false');
    });
    fabCheck();
    salvar();
  }
  function adicionar(n) {
    if (!(n >= 1 && n <= C.totalHinos)) return erro('Digite um número de 1 a ' + C.totalHinos + '.');
    if (!disponivel(n)) return erro('O hino ' + pad(n) + ' ainda não saiu. Ele entra aqui quando o vídeo for publicado no canal.');
    if (cart.indexOf(n) !== -1) return erro('O hino ' + pad(n) + ' já está no seu pedido.');
    cart.push(n); erro(''); render(); fecharResultados();
    $('busca').value = ''; toast('Hino ' + pad(n) + ' adicionado');
  }
  function remover(n) { cart = cart.filter(function (x) { return x !== n; }); render(); }
  function erro(m) { var e = $('erroBusca'); e.textContent = m; e.hidden = !m; }

  /* ---------- busca ---------- */
  var res = $('resultados'), inp = $('busca');
  function fecharResultados() { res.hidden = true; res.innerHTML = ''; }
  function achar(v) {
    var itens = [];
    if (/^\d+$/.test(v)) {
      var n = parseInt(v, 10);
      if (n >= 1 && n <= C.totalHinos) itens.push(n);
    } else {
      var q = norm(v);
      Object.keys(H).forEach(function (k) { if (norm(H[k]).indexOf(q) !== -1) itens.push(+k); });
    }
    return itens;
  }
  function sugerir() {
    erro('');
    var v = inp.value.trim(); res.innerHTML = '';
    if (!v) return fecharResultados();
    var itens = achar(v);
    if (!itens.length) {
      var li = document.createElement('li'); li.className = 'indisp';
      li.textContent = /^\d+$/.test(v) ? 'Número fora da lista (1 a ' + C.totalHinos + ')' : 'Nenhum título encontrado. Digite o número do hino.';
      res.appendChild(li); res.hidden = false; return;
    }
    var total = itens.length;
    itens = itens.slice(0, 30);
    itens.forEach(function (n) {
      var li = document.createElement('li'); li.setAttribute('role', 'option');
      li.innerHTML = '<b>' + pad(n) + '</b>'; li.appendChild(document.createTextNode(titulo(n)));
      if (disponivel(n)) {
        li.tabIndex = 0;
        var add = function () { adicionar(n); };
        li.addEventListener('click', add);
        li.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
      } else {
        li.className = 'indisp';
        var s = document.createElement('span'); s.className = 'tag-soon'; s.textContent = 'em breve'; li.appendChild(s);
      }
      res.appendChild(li);
    });
    if (total > itens.length) {
      var mais = document.createElement('li'); mais.className = 'indisp';
      mais.textContent = '+ ' + (total - itens.length) + ' resultados. Digite mais letras para filtrar.';
      res.appendChild(mais);
    }
    res.hidden = false;
  }
  inp.addEventListener('input', sugerir);
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); $('btnAdd').click(); }
  });
  $('btnAdd').addEventListener('click', function () {
    var v = inp.value.trim();
    if (!v) return erro('Digite o número ou o nome do hino.');
    if (/^\d+$/.test(v)) return adicionar(parseInt(v, 10));
    var achou = achar(v).filter(disponivel);
    if (achou.length === 1) return adicionar(achou[0]);
    sugerir();
  });
  $('btnLimpar').addEventListener('click', function () { cart = []; render(); });

  /* ---------- WhatsApp ---------- */
  function zap(texto) {
    window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  }
  $('btnPedido').addEventListener('click', function () {
    var linhas = cart.map(function (n) { return '• ' + pad(n) + ' – ' + titulo(n); }).join('\n');
    zap('Olá! Quero comprar ' + cart.length + ' hino(s) do ' + NOME + ':\n\n' + linhas +
      '\n\nTotal: R$ ' + brl(cart.length * C.precoAvulso) + '\nPode me passar os dados para o pagamento via Pix?');
  });
  if (C.youtube) {
    var yt = $('btnCanal'); yt.href = C.youtube; yt.hidden = false;
    var ft = $('ftCanal'); ft.href = C.youtube; ft.hidden = false;
  }
  $('btnCopiar').addEventListener('click', function () {
    var t = C.pix.chave;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { toast('Chave Pix copiada'); }, function () { toast('Copie manualmente a chave'); });
    } else {
      var r = document.createRange(); r.selectNodeContents($('pixChave'));
      var s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('Selecionada: toque em copiar');
    }
  });

  /* ---------- aparecer ao rolar + botão flutuante ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else { document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  var fab = $('fab'), compra = $('comprar');
  function fabCheck() {
    var r = compra.getBoundingClientRect();
    fab.hidden = !(window.scrollY > 500 && (r.top > innerHeight * .9 || r.bottom < 0));
    fab.innerHTML = cart.length ? 'Meu pedido <small>' + cart.length + ' · R$ ' + brl(cart.length * C.precoAvulso) + '</small>' : 'Comprar';
  }
  addEventListener('scroll', fabCheck, { passive: true });

  /* ---------- instalar (PWA) ---------- */
  var promptInstall;
  addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); promptInstall = e; $('btnInstalar').hidden = false;
  });
  $('btnInstalar').addEventListener('click', function () {
    if (!promptInstall) return;
    promptInstall.prompt(); promptInstall.userChoice.then(function () { promptInstall = null; $('btnInstalar').hidden = true; });
  });
  addEventListener('appinstalled', function () { $('btnInstalar').hidden = true; });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  render();
})();
