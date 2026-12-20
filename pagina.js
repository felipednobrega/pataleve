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

const trilho = document.querySelector('.rail');
const cards = [...trilho.querySelectorAll('.lesson')];
const controles = document.querySelector('.gallery-controls');
const auto = controles.querySelector('.auto');
const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
let rodar = !reduzir.matches, visivel = false, sobre = false, timer, arrasto, bloqueio = false;
const distancia = () => cards[1].offsetLeft - cards[0].offsetLeft;
const fim = () => Math.round((trilho.scrollWidth-trilho.clientWidth)/distancia());
const atual = () => Math.max(0, Math.min(fim(), Math.round(trilho.scrollLeft/distancia())));
function indicador(){
  const inicio = atual()+1, ultimo = Math.min(cards.length, inicio+cards.length-fim()-1);
  controles.querySelector('output').value = (inicio===ultimo ? inicio : inicio+'–'+ultimo)+' de '+cards.length;
}
function mover(delta){
  const pos = (atual()+delta+fim()+1)%(fim()+1);
  trilho.scrollTo({left:pos*distancia(),behavior:reduzir.matches?'instant':'smooth'});
}
function programar(){
  clearTimeout(timer);
  if(rodar && visivel && !sobre && !document.hidden && !amostra.open)
    timer=setTimeout(()=>{mover(1);programar()},5200);
}
function automatico(ativo){
  rodar=ativo;
  auto.querySelector('span').textContent=ativo?'Pausar':'Iniciar';
  auto.setAttribute('aria-label',(ativo?'Pausar':'Iniciar')+' passagem automática');
  auto.querySelector('path').setAttribute('d',ativo?'M4 3h6v18H4zM14 3h6v18h-6z':'M5 2v20l17-10Z');
  programar();
}
auto.onclick=()=>automatico(!rodar);
for(const [seletor,delta] of [['.prev',-1],['.next',1]]) controles.querySelector(seletor).onclick=()=>{automatico(false);mover(delta)};
trilho.addEventListener('scroll',indicador,{passive:true});
trilho.addEventListener('focusin',()=>automatico(false));
trilho.addEventListener('keydown',event=>{
  if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
  event.preventDefault();
  const index=cards.indexOf(event.target);
  const d=event.key==='ArrowRight'?1:-1;
  if(index<0){mover(d);return}
  const prox=cards[(index+d+cards.length)%cards.length];
  prox.focus({preventScroll:true});
  prox.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduzir.matches?'instant':'smooth'});
});
trilho.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){sobre=true;programar()}});
trilho.addEventListener('pointerleave',()=>{sobre=false;programar()});
trilho.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))automatico(false)},{passive:true});
trilho.addEventListener('pointerdown',e=>{
  automatico(false);bloqueio=false;
  if(e.pointerType==='mouse' && !e.button)arrasto={x:e.clientX,inicio:trilho.scrollLeft,id:e.pointerId};
});
trilho.addEventListener('pointermove',e=>{
  if(!arrasto || arrasto.id!==e.pointerId || !e.buttons)return;
  const dx=arrasto.x-e.clientX;
  if(!bloqueio && Math.abs(dx)<6)return;
  if(!bloqueio){bloqueio=true;trilho.setPointerCapture(e.pointerId);trilho.classList.add('grabbing')}
  trilho.scrollLeft=arrasto.inicio+dx;
});
function soltar(){
  if(!arrasto)return;
  if(bloqueio){
    const pos=atual();
    trilho.classList.remove('grabbing');
    trilho.scrollTo({left:pos*distancia(),behavior:reduzir.matches?'instant':'smooth'});
    setTimeout(()=>bloqueio=false,0);
  }
  arrasto=null;
}
window.addEventListener('pointerup',soltar);
window.addEventListener('pointercancel',soltar);
trilho.addEventListener('click',e=>{if(bloqueio){e.preventDefault();e.stopPropagation()}},true);
new ResizeObserver(indicador).observe(trilho);
new IntersectionObserver(([e])=>{visivel=e.intersectionRatio>=.35;programar()},{threshold:[0,.35]}).observe(trilho);
document.addEventListener('visibilitychange',programar);
amostra.addEventListener('close',programar);
reduzir.addEventListener('change',()=>automatico(false));
automatico(rodar);indicador();

