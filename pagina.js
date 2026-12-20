// Cole o link de pagamento entre as aspas para ativar o botão.
const checkoutURL = "";
const compra = document.querySelector("#compra");
if (/^https:\/\//i.test(checkoutURL)) {
  compra.disabled = false;
  compra.addEventListener("click", () => location.assign(checkoutURL));
}

const menu = document.querySelector(".toggle");
const nav = document.querySelector("#links");
function mostrarMenu(aberto) {
  nav.classList.toggle("open", aberto);
  menu.setAttribute("aria-expanded", String(aberto));
  menu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
}
menu.addEventListener("click", () => mostrarMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) mostrarMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    mostrarMenu(false);
    menu.focus();
  }
});
const amostra = document.querySelector("#amostra");
const treino = document.querySelector("#treino");
document.querySelectorAll("[data-exercise]").forEach(botao => {
  botao.addEventListener("click", () => {
    amostra.classList.remove("sheet-modal");
    amostra.querySelector(".close").setAttribute("aria-label", "Fechar treino");
    const modelo = document.getElementById(botao.dataset.exercise);
    treino.replaceChildren(modelo.content.cloneNode(true));
    amostra.showModal();
    amostra.scrollTop = 0;
  });
});
amostra.addEventListener("click", event => {
  if (event.target === amostra || event.target.closest("a, .close")) amostra.close();
});

// Prévia navegável do guia.
const paginas = [...document.querySelectorAll('.training-page')];
const voltar = document.querySelector('[data-go="-1"]');
const avancar = document.querySelector('[data-go="1"]');
let passo = 0;
function trocarPasso(n) {
  passo = (n + paginas.length) % paginas.length;
  paginas.forEach((pag, i) => pag.hidden = i !== passo);
  document.querySelectorAll('.progress i').forEach((el, i) => el.classList.toggle('on', i <= passo));
  voltar.disabled = passo === 0;
  avancar.textContent = passo === paginas.length - 1 ? 'Recomeçar' : 'Próximo passo';
}
voltar.addEventListener('click', () => trocarPasso(passo - 1));
avancar.addEventListener('click', () => trocarPasso(passo + 1));
const tablet = document.querySelector('.tablet');
let toque;
tablet.addEventListener('touchstart', ev => {
  toque = ev.touches.length === 1 ? ev.touches[0] : null;
}, {passive:true});
tablet.addEventListener('touchend', ev => {
  if (!toque || !ev.changedTouches.length) return;
  const fim = ev.changedTouches[0];
  const dx = fim.clientX - toque.clientX;
  const dy = fim.clientY - toque.clientY;
  toque = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)*2) {
    if (dx < 0 && passo < paginas.length-1) trocarPasso(passo + 1);
    else if (dx > 0 && passo > 0) trocarPasso(passo - 1);
  }
}, {passive:true});

// As fichas usam o mesmo leitor dos exercícios, com ampliação para as telas menores.
const fichas = [...document.querySelectorAll('[data-sheet]')];
function mostrarFicha(i) {
  const ficha = fichas[i];
  const titulo = ficha.querySelector('strong').textContent;
  const resumo = ficha.querySelector('strong + span').textContent;
  const imagem = ficha.querySelector('img').cloneNode();
  imagem.alt = titulo + '. ' + resumo;
  imagem.loading = 'eager';
  treino.innerHTML = '<div class="sheet-head"><h2 id="exercicio"></h2><div class="sheet-controls"><button type="button" data-zoom aria-pressed="false">Ampliar</button><button type="button" data-next>Próxima ficha</button></div></div><div class="sheet-body" tabindex="0"></div>';
  treino.querySelector('h2').textContent = titulo;
  const pagina = treino.querySelector('.sheet-body');
  pagina.append(imagem);
  const zoom = treino.querySelector('[data-zoom]');
  zoom.addEventListener('click', () => {
    const ampliada = pagina.classList.toggle('zoom');
    zoom.textContent = ampliada ? 'Reduzir' : 'Ampliar';
    zoom.setAttribute('aria-pressed', String(ampliada));
    pagina.scrollTo(0,0);
  });
  treino.querySelector('[data-next]').addEventListener('click', () => {
    mostrarFicha((i+1) % fichas.length);
    treino.querySelector('[data-next]').focus();
  });
}
fichas.forEach((ficha,i) => ficha.addEventListener('click', () => {
  mostrarFicha(i);
  amostra.classList.add('sheet-modal');
  amostra.querySelector('.close').setAttribute('aria-label','Fechar ficha');
  amostra.showModal();
  amostra.scrollTop = 0;
}));
