const slides = Array.from(document.querySelectorAll(".slide"));
const deck = document.querySelector("#deck");
const previous = document.querySelector("#prev");
const next = document.querySelector("#next");
const statusLabel = document.querySelector("#status");
const counter = document.querySelector("#counter");
let current = 0;

function show(index) {
  if (index < 0 || index >= slides.length) return;
  const outgoing = slides[current];
  const hadSlideFocus = outgoing.contains(document.activeElement);
  current = index;
  const active = slides[current];
  slides.forEach(slide => { slide.hidden = slide !== active; });
  active.scrollTop = 0;
  document.body.toggleAttribute("data-night", active.classList.contains("night"));
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  statusLabel.textContent = active.dataset.label;
  counter.textContent = String(current + 1).padStart(2, "0") + " / " + slides.length;
  if (hadSlideFocus) {
    active.tabIndex = -1;
    active.focus({ preventScroll: true });
  }
}

function fromHash() {
  const index = slides.findIndex(slide => "#" + slide.id === location.hash);
  show(index < 0 ? 0 : index);
}

function move(index) {
  if (!slides[index] || index === current) return;
  location.hash = slides[index].id;
}

document.body.classList.add("presenting");
document.querySelector(".controls").hidden = false;
fromHash();
window.addEventListener("hashchange", fromHash);
previous.addEventListener("click", () => move(current - 1));
next.addEventListener("click", () => move(current + 1));
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  if (event.key === " " && event.target.closest("button, a")) return;
  const destinations = {
    ArrowRight: current + 1, PageDown: current + 1, " ": current + 1,
    ArrowLeft: current - 1, PageUp: current - 1, Backspace: current - 1,
    Home: 0, End: slides.length - 1
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  move(destinations[event.key]);
});

let touchOrigin;
let ignoreClickUntil = 0;
deck.addEventListener("touchstart", event => {
  touchOrigin = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
deck.addEventListener("touchcancel", () => { touchOrigin = null; });
deck.addEventListener("touchend", event => {
  if (!touchOrigin) return;
  const dx = event.changedTouches[0].clientX - touchOrigin.clientX;
  const dy = event.changedTouches[0].clientY - touchOrigin.clientY;
  touchOrigin = null;
  if (Math.abs(dx) < 55 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
  ignoreClickUntil = performance.now() + 500;
  move(current + (dx < 0 ? 1 : -1));
}, { passive: true });
deck.addEventListener("click", event => {
  if (performance.now() < ignoreClickUntil) { event.preventDefault(); return; }
  if (event.target.closest("button, a") || window.getSelection()?.toString()) return;
  move(current + (event.clientX < window.innerWidth / 3 ? -1 : 1));
});
