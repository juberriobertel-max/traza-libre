const controls = document.querySelector("[data-mockup-controls]");
if (controls) {
  const buttons = [...controls.querySelectorAll("[data-mockup-filter]")];
  const cards = [...document.querySelectorAll("[data-mockup-group]")];
  const result = document.querySelector("[data-mockup-result]");
  const normalize = text => text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const haystacks = cards.map(card => normalize(card.dataset.mockupFind));
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Buscar una pieza…";
  search.setAttribute("aria-label", "Buscar una pieza");
  controls.append(search);
  controls.hidden = false;
  const queryGroup = () => {
    const group = new URLSearchParams(location.hash.split("?")[1]).get("grupo");
    return buttons.some(button => button.dataset.mockupFilter === group) ? group : "all";
  };
  let group = queryGroup();

  function update() {
    const words = normalize(search.value).trim().split(/\s+/);
    let count = 0;
    for (const [index, card] of cards.entries()) {
      card.hidden = (group !== "all" && card.dataset.mockupGroup !== group) ||
        !words.every(word => haystacks[index].includes(word));
      if (!card.hidden) count += 1;
    }
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.mockupFilter === group));
    result.textContent = count ? count + (count === 1 ? " familia" : " familias") : "No hay piezas para esta búsqueda.";
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      group = button.dataset.mockupFilter;
      history.replaceState(null, "", group === "all" ? "#piezas" : "#piezas?grupo=" + group);
      update();
    });
  }
  search.addEventListener("input", update);
  function fromHash() {
    group = queryGroup();
    update();
    if (location.hash.startsWith("#piezas?")) document.getElementById("piezas").scrollIntoView();
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
}
