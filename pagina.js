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
    const modelo = document.getElementById(botao.dataset.exercise);
    treino.replaceChildren(modelo.content.cloneNode(true));
    amostra.showModal();
    amostra.scrollTop = 0;
  });
});
amostra.addEventListener("click", event => {
  if (event.target === amostra || event.target.closest("a, .close")) amostra.close();
});
