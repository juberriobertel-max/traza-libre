const filter = document.querySelector("#detalle-filtro");
if (filter) {
  const cards = [...document.querySelectorAll("[data-categoria]")];
  const count = document.querySelector("#detalle-total");
  const update = () => {
    for (const card of cards) card.hidden = Boolean(filter.value) && card.dataset.categoria !== filter.value;
    const visible = cards.filter(card => !card.hidden).length;
    count.textContent = visible === 1 ? "1 detalle" : `${visible} detalles`;
  };
  filter.addEventListener("change", update);
  filter.closest(".detalle-filter").hidden = false;
  update();
}

const drawing = document.querySelector(".detail-art");
if (drawing) {
  const links = [...drawing.querySelectorAll(".llamada")];
  const sync = () => {
    for (const link of links) link.classList.toggle("activa", location.hash === link.getAttribute("href"));
  };
  window.addEventListener("hashchange", sync);
  for (const link of links) link.addEventListener("click", () => {
    const note = document.getElementById(link.getAttribute("href").slice(1));
    note?.focus({preventScroll:true});
  });
  sync();

  const print = document.querySelector("#detalle-print");
  print.hidden = false;
  print.addEventListener("click", () => window.print());
}
