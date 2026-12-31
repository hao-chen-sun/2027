// One painted horizon, with a separate interchangeable pop-up in the sky.
// The main card retains the original cloud insert until a choice is made.
const options = {
  flamingos: { label: "Flamingos", width: 1.26 },
  falcons: { label: "Falcons", width: 1.18 },
  sadu: { label: "Al Sadu", width: 1.34 },
  pearls: { label: "Pearls", width: 1.34 },
  lanterns: { label: "Lanterns", width: 1.27 },
  clouds: { label: "Clouds", width: 1.24 },
};
const params = new URLSearchParams(location.search);
export const comparing = params.has("compare");
const requested = params.get(comparing ? "compare" : "sky");
export let selection = Object.hasOwn(options, requested) ? requested : comparing ? "flamingos" : "clouds";
export const choices = comparing ? Object.keys(options) : [selection];

export function arrange(art) {
  return choices.map((name) => {
    const width = options[name].width;
    const height = (width * art[name].height) / art[name].width;
    const original = name === "clouds";
    return {
      name,
      width,
      height,
      x: original ? -0.02 : name === "pearls" ? 0.024 : 0.012,
      z: original ? 0.1 : 0.024,
      lift: original ? 0.5 : (name === "sadu" ? 0.527 : 0.598) - height / 2,
    };
  });
}

// Keep the foreground gulls clear of the insert and the hanging moon.
export function hangingLength() {
  return selection === "clouds" ? 1 : 0.55;
}
export function gullScale() {
  return selection === "clouds" ? 1 : 0.7;
}
export function gullDrop(index) {
  return selection === "clouds" ? 0 : index === 0 ? -0.047 : -0.065;
}

export function compare(card) {
  if (!comparing) return;
  document.querySelector(".rotate").remove();
  const bar = document.createElement("nav");
  bar.className = "compare";
  bar.setAttribute("aria-label", "Compare cloud replacements");
  const buttons = [];
  function select(name) {
    selection = name;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.value === name)));
    const next = new URL(location.href);
    next.searchParams.set("compare", name);
    history.replaceState(null, "", next);
    if (!card.isOpen()) card.open();
  }
  for (const name of choices) {
    const button = document.createElement("button");
    button.type = "button";
    button.value = name;
    button.textContent = options[name].label;
    button.setAttribute("aria-pressed", String(name === selection));
    button.addEventListener("click", () => select(name));
    buttons.push(button);
    bar.append(button);
  }
  document.querySelector(".stage").append(bar);
  card.setOpenInstant(true);
}
