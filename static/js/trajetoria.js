/* Aba Trajetória: abrir marcos, filtros, carrossel e foto ampliada. Sem JavaScript, a página mostra tudo aberto. */
(function () {
  "use strict";
  var raiz = document.getElementById("tj");
  if (!raiz) return;
  var todos = function (s, r) { return Array.prototype.slice.call((r || raiz).querySelectorAll(s)); };
  var suave = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  function abrir(li, sim) {
    li.classList.toggle("tj-aberto", sim);
    li.querySelector(".tj-cab").setAttribute("aria-expanded", String(sim));
    if (sim) todos(".tj-trilho", li).forEach(function (t) { atualizar(t); });
  }
  todos(".tj-marco").forEach(function (li) {
    li.querySelector(".tj-cab").addEventListener("click", function () { abrir(li, !li.classList.contains("tj-aberto")); });
  });

  /* filtros */
  var botoes = todos("[data-filtro]");
  function filtrar(k) {
    botoes.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.filtro === k)); });
    todos(".tj-linha > li").forEach(function (li) { li.hidden = k !== "todos" && li.dataset.cat.split(" ").indexOf(k) < 0; });
  }
  botoes.forEach(function (b) { b.addEventListener("click", function () { filtrar(b.dataset.filtro); }); });

  /* ligação direta (#fagundes, por exemplo): abre o marco e rola até ele */
  function irPara(id) {
    var li = id && document.getElementById(id);
    if (!li || !li.classList.contains("tj-marco")) return false;
    filtrar("todos"); abrir(li, true);
    li.scrollIntoView({ behavior: suave });
    li.querySelector(".tj-cab").focus({ preventScroll: true });
    return true;
  }
  todos(".tj-lig a").forEach(function (a) {
    a.addEventListener("click", function (e) { if (irPara(a.hash.slice(1))) e.preventDefault(); });
  });
  if (location.hash) irPara(location.hash.slice(1));

  /* carrossel */
  function passo(t) { return t.children[1] ? t.children[1].offsetLeft - t.children[0].offsetLeft : t.clientWidth; }
  function atualizar(t) {
    var pag = t.parentNode.querySelector(".tj-pag"); if (!pag) return;
    var n = t.children.length, fim = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
    pag.querySelector("span").textContent = (fim ? n : Math.round(t.scrollLeft / passo(t)) + 1) + " de " + n;
    pag.querySelector('[data-passo="-1"]').disabled = t.scrollLeft < 4;
    pag.querySelector('[data-passo="1"]').disabled = fim;
  }
  todos(".tj-trilho").forEach(function (t) {
    t.addEventListener("scroll", function () { requestAnimationFrame(function () { atualizar(t); }); }, { passive: true });
    todos("[data-passo]", t.parentNode).forEach(function (b) {
      b.addEventListener("click", function () { t.scrollBy({ left: passo(t) * Number(b.dataset.passo), behavior: suave }); });
    });
    todos(".tj-foto button", t).forEach(function (b, i, l) { b.addEventListener("click", function () { ver(l, i, b); }); });
  });

  /* foto ampliada */
  var tela = document.getElementById("tj-tela"), img = tela.querySelector("img"), lista, pos, origem, x0 = null;
  var ant = tela.querySelector('[data-vai="-1"]'), pro = tela.querySelector('[data-vai="1"]'), fechar = tela.querySelector("[data-fechar]");
  document.body.appendChild(tela); tela.classList.add("tj");   /* fora do conteúdo: cobre o cabeçalho fixo */
  tela.style.maxWidth = "none";
  function mostra() {
    var f = lista[pos].querySelector("img");
    img.src = f.currentSrc || f.src; img.alt = f.alt;
    tela.querySelector(".tj-tela-pe p").textContent = f.alt;
    tela.querySelector(".tj-tela-topo span").textContent = (pos + 1) + " de " + lista.length;
    ant.disabled = pos === 0; pro.disabled = pos === lista.length - 1;
  }
  function ver(l, i, o) {
    lista = l; pos = i; origem = o; mostra(); tela.hidden = false;
    document.documentElement.style.overflow = "hidden"; fechar.focus();
    try { history.pushState({ tjFoto: 1 }, ""); } catch (e) {}
  }
  function some() {
    if (tela.hidden) return;
    tela.hidden = true; document.documentElement.style.overflow = "";
    if (origem) origem.focus({ preventScroll: true });
  }
  function sair() { if (history.state && history.state.tjFoto) history.back(); else some(); }
  function vai(n) { if (pos + n >= 0 && pos + n < lista.length) { pos += n; mostra(); } }
  window.addEventListener("popstate", some);
  fechar.addEventListener("click", sair);
  ant.addEventListener("click", function () { vai(-1); });
  pro.addEventListener("click", function () { vai(1); });
  var palco = tela.querySelector(".tj-tela-palco");
  palco.addEventListener("click", function (e) { if (e.target === palco) sair(); });
  palco.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  palco.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var d = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(d) > 45) vai(d < 0 ? 1 : -1);
  });
  document.addEventListener("keydown", function (e) {
    if (tela.hidden) return;
    if (e.key === "Escape") sair();
    else if (e.key === "ArrowRight") vai(1);
    else if (e.key === "ArrowLeft") vai(-1);
    else if (e.key === "Tab") {
      var b = [fechar, ant, pro].filter(function (x) { return !x.disabled; }), i = b.indexOf(document.activeElement);
      e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  });
})();
