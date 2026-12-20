// Cole o link de pagamento entre as aspas para ativar o botão.
const checkoutURL = "https://pay.cakto.com.br/w8624f7_1513113";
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
function mostrarFicha(i, lista = fichas) {
  const livro = lista !== fichas;
  const ficha = lista[i];
  const titulo = ficha.querySelector('strong').textContent;
  const resumo = livro ? ficha.querySelector('img').alt : ficha.querySelector('strong + span').textContent;
  const imagem = ficha.querySelector('img').cloneNode();
  imagem.alt = titulo + '. ' + resumo;
  imagem.loading = 'eager';
  treino.innerHTML = '<div class="sheet-head"><h2 id="exercicio"></h2><div class="sheet-controls"><button type="button" data-zoom aria-pressed="false">Ampliar</button><button type="button" data-next>Próxima ficha</button></div></div><div class="sheet-body" tabindex="0"></div>';
  treino.querySelector('h2').textContent = titulo;
  const pagina = treino.querySelector('.sheet-body');
  pagina.append(imagem);
  if(livro) treino.querySelector("[data-next]").textContent="Próxima página";
  const zoom = treino.querySelector('[data-zoom]');
  zoom.addEventListener('click', () => {
    const ampliada = pagina.classList.toggle('zoom');
    zoom.textContent = ampliada ? 'Reduzir' : 'Ampliar';
    zoom.setAttribute('aria-pressed', String(ampliada));
    pagina.scrollTo(0,0);
  });
  treino.querySelector('[data-next]').addEventListener('click', () => {
    mostrarFicha((i+1) % lista.length,lista);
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
function indicador(){ if(trilho.hidden)return;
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
    timer=setTimeout(()=>{mover(1);programar()},6100);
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
new IntersectionObserver(([e])=>{visivel=e.intersectionRatio>=.55;programar()},{threshold:[0,.55]}).observe(trilho);
document.addEventListener('visibilitychange',programar);
amostra.addEventListener('close',programar);
reduzir.addEventListener('change',()=>automatico(false));
automatico(rodar);indicador();


;(()=>{
 const el=document.querySelector('.folhas'),orig=[...el.children],bar=el.nextElementSibling,play=bar.querySelector('.auto')
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let active=!media.matches,hover=false,visible=false,frame,x=0,last=0
 for(const node of orig){const copy=node.cloneNode(true);copy.tabIndex=-1;copy.setAttribute('aria-hidden','true');el.append(copy)}
 const ciclo=()=>el.children[5].offsetLeft-orig[0].offsetLeft
 function tick(t){
   x=(x+Math.min(50,t-last)*(el.clientWidth<600?.024:.04))%ciclo()
   el.scrollLeft=x;last=t;frame=requestAnimationFrame(tick)
 }
 function sync(){
   cancelAnimationFrame(frame)
   play.textContent=active?'Pausar':'Iniciar'
   if(active&&visible&&!hover&&!document.hidden&&!amostra.open){
     x=el.scrollLeft;last=performance.now();frame=requestAnimationFrame(tick)
   }
 }
 function stop(){active=false;sync()}
 play.onclick=()=>{active=!active;sync()}
 function step(d){
   stop()
   const w=ciclo()/5
   el.scrollTo({left:((Math.round(el.scrollLeft/w)+d+5)%5)*w,behavior:media.matches?'instant':'smooth'})
 }
 bar.querySelector('.prev').onclick=()=>step(-1)
 bar.querySelector('.next').onclick=()=>step(1)
 el.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;sync()}}
 el.onpointerleave=()=>{hover=false;sync()}
 el.onpointerdown=stop;el.onfocusin=stop
 el.addEventListener('wheel',e=>{if(e.deltaX)stop()},{passive:true})
 el.onclick=e=>{
   const b=e.target.closest('.folha');if(!b)return
   stop();mostrarFicha(Number(b.dataset.page),orig)
   amostra.classList.add('sheet-modal')
   amostra.querySelector('.close').setAttribute('aria-label','Fechar página')
   amostra.showModal();amostra.scrollTop=0
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(el)
 document.addEventListener('visibilitychange',sync);amostra.addEventListener('close',sync);media.addEventListener('change',stop);sync()
})()



;(()=>{
const box=document.querySelector('.showcase'), stage=box.querySelector('.stage'), videos=[...stage.children], dots=[...box.querySelectorAll('.timeline button')], pause=box.querySelector('.stop')
let index=0,active=!reduzir.matches,visible=false,start,elapsed=0,raf,previous,stamp=0
const interval=8000
function load(i){
 const video=videos[i]
 if(!video.hasAttribute('src')){video.muted=true;video.src=video.dataset.src}
 return video
}
function progress(t){
 const video=videos[index]
 if(!video.paused&&video.readyState>=2)elapsed+=Math.min(100,t-previous)
 previous=t
 dots[index].firstChild.style.setProperty('--fill',elapsed/interval*100+'%')
 if(elapsed>=interval)return go(index+1)
 raf=requestAnimationFrame(progress)
}
function sync(){
 cancelAnimationFrame(raf)
 pause.setAttribute('aria-label',active?'Pausar cenas':'Reproduzir cenas')
 pause.querySelector('path').setAttribute('d',active?'M5 3h5v18H5zM14 3h5v18h-5z':'M5 2v20l17-10Z')
 const v=videos[index]
 if(!visible||document.hidden||!active||amostra.open){v.pause();return}
 load(index).play().catch(e=>{if(v===videos[index]&&e.name!=='AbortError'){active=false;sync()}})
 previous=performance.now();raf=requestAnimationFrame(progress)
}
function go(n){
 const dir=n>index?1:-1, old=videos[index],id=++stamp
 index=(n+videos.length)%videos.length
 const current=videos[index]
 videos.forEach(v=>{v.getAnimations().forEach(a=>a.cancel());v.hidden=v!==current;v.pause()})
 if(current.readyState)current.currentTime=0
 if(old!==current&&!reduzir.matches){
   old.hidden=false
   const move=(v,a,b)=>v.animate([{transform:'translateX('+a+'%)'},{transform:'translateX('+b+'%)'}],{duration:560,easing:'cubic-bezier(.3,.7,.25,1)'})
   move(old,0,-100*dir).onfinish=()=>{if(stamp===id)old.hidden=true}
   move(current,100*dir,0)
 }
 elapsed=0
 dots.forEach((d,i)=>{d.setAttribute('aria-current',i===index);d.firstChild.style.setProperty('--fill',i<index?'100%':i===index?'5%':'0%')})
 box.querySelector('h3').textContent=current.getAttribute('aria-label')
 box.querySelector('.caption').textContent=current.dataset.tip
 sync()
}
pause.onclick=()=>{active=!active;sync()}
box.querySelector('.back').onclick=()=>go(index-1)
box.querySelector('.forward').onclick=()=>go(index+1)
dots.forEach((b,i)=>b.onclick=()=>go(i))
stage.onpointerdown=e=>{if(e.isPrimary){start=e.clientX;stage.setPointerCapture(e.pointerId)}}
stage.onpointercancel=()=>start=null
stage.onpointerup=e=>{if(start!=null&&Math.abs(e.clientX-start)>42)go(index+(e.clientX<start?1:-1));start=null}
box.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}}
new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.5;sync()},{threshold:[0,.5]}).observe(stage)
document.addEventListener('visibilitychange',sync)
new MutationObserver(sync).observe(amostra,{attributes:true,attributeFilter:['open']})
reduzir.addEventListener('change',()=>{active=!reduzir.matches;sync()})
go(0)
})()

