import { compare } from "./sky.js";
import { prepareArt } from "./paper.js";
import { Sound } from "./sound.js";

const stage = document.querySelector(".stage");
const scene = document.querySelector(".scene");
const toggle = document.querySelector(".toggle");
const volume = document.querySelector(".sound");
const actions = document.getElementById("actions");
const sound = new Sound();
let card;

function popup(className, x, y, text, ms) {
  const el = document.createElement("p");
  el.className = className;
  el.textContent = text;
  el.setAttribute("aria-live", "polite");
  el.style.left = x + "px";
  el.style.animationDuration = ms + "ms";
  stage.appendChild(el);
  el.style.top = Math.max(el.offsetHeight + 12, Math.min(y, stage.clientHeight - 12)) + "px";
  const inset = el.offsetWidth / 2 + 12;
  el.style.left = Math.max(inset, Math.min(x, stage.clientWidth - inset)) + "px";
  setTimeout(() => el.remove(), ms);
}
const callbacks = {
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
  onState(open) {
    actions.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Open";
    if (!open) stage.querySelectorAll(".greet,.wish").forEach((x) => x.remove());
  },
  onGreet(x, y) {
    if (!card?.isOpen()) return;
    stage.querySelector(".greet")?.remove();
    popup("greet", x, y, "here is to a 2027 of staying curious", 5600);
  },
  onBlessing(x, y, text) {
    stage.querySelector(".wish")?.remove();
    popup("wish", x, Math.max(98, y), text, 3400);
  },
};

volume.onclick = () => {
  const mute = volume.getAttribute("aria-pressed") === "true";
  volume.setAttribute("aria-pressed", String(!mute));
  volume.setAttribute("aria-label", mute ? "Unmute sound" : "Mute sound");
  volume
    .querySelector(".sound-waves")
    .setAttribute("d", mute ? "M16 9l5 6M21 9l-5 6" : "M16 8.5c1.4 1 1.4 6 0 7M18.5 6c3 2.4 3 9.6 0 12");
  if (card) card.setMuted(mute);
  else sound.setMuted(mute);
};
actions.addEventListener("click", (e) => card?.[e.target.dataset.action]?.());
toggle.onclick = () => card?.toggle();
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && card?.isOpen()) card.close();
  if ((e.key === "Enter" || e.key === " ") && !e.repeat && e.target === document.body) {
    e.preventDefault();
    card?.toggle();
  }
});
async function start() {
  const art = await prepareArt();
  const surface = document.createElement("canvas");
  const gl = surface.getContext("webgl2", { antialias: true, alpha: true });
  if (gl) {
    try {
      const { card3d } = await import("./scene.js");
      card = await card3d(scene, callbacks, art, sound, surface, gl);
    } catch (error) {
      console.warn("3D card fallback", error);
      scene.replaceChildren();
    }
  }
  if (!card) {
    const { flat } = await import("./flat.js");
    card = await flat(scene, callbacks, art, sound);
  }
  compare(card);
  scene.classList.add("is-ready");
  toggle.disabled = false;
}
start().catch((error) => {
  console.error(error);
  toggle.disabled = false;
  toggle.textContent = "Try again";
  toggle.onclick = () => location.reload();
});
