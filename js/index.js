const DEPTH = [
  { size: 24, glow: 1, width: 42, bottom: 6 },
  { size: 24, glow: 1, width: 37, bottom: 20 },
  { size: 20, glow: 0.95, width: 32.5, bottom: 31 },
  { size: 20, glow: 0.95, width: 28.5, bottom: 40 },
  { size: 18, glow: 0.9, width: 25, bottom: 47.5 },
  { size: 18, glow: 0.9, width: 22, bottom: 53.8 },
  { size: 14, glow: 0.85, width: 19.2, bottom: 59 },
  { size: 14, glow: 0.85, width: 16.8, bottom: 63.4 },
  { size: 10, glow: 0.8, width: 14.6, bottom: 67.2 },
  { size: 10, glow: 0.8, width: 12.8, bottom: 70.4 },
  { size: 10, glow: 0.75, width: 11.2, bottom: 73.2 },
  { size: 10, glow: 0.75, width: 9.8, bottom: 75.6 },
];

const EXIT = { size: 26, glow: 1, width: 48, bottom: -28 };

const stack = document.getElementById("stack");
const intro = document.getElementById("index-intro");
const projects = window.SHIKS_PROJECTS;
const cards = [];
const count = projects.length;

let progress = 0;
let target = 0;
let selecting = false;
let lastInput = 0;
let raf = 0;
let introOpen = true;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function glowShadow(opacity) {
  return `0 0 8px rgba(255,255,255,${opacity}), 0 0 18px rgba(255,255,255,${opacity})`;
}

function cardGlow(opacity) {
  return `0 0 14px rgba(255,255,255,${opacity}), 0 0 32px rgba(255,255,255,${opacity * 0.6}), 0 10px 30px rgba(0,0,0,0.18)`;
}

function dismissIntro() {
  if (!introOpen) return;
  introOpen = false;
  intro.classList.add("is-away");
  document.body.classList.remove("is-intro");
}

function specAt(depth) {
  if (depth <= 0) {
    const t = Math.min(1, Math.max(0, -depth));
    return {
      size: lerp(DEPTH[0].size, EXIT.size, t),
      glow: lerp(DEPTH[0].glow, EXIT.glow, t),
      width: lerp(DEPTH[0].width, EXIT.width, t),
      bottom: lerp(DEPTH[0].bottom, EXIT.bottom, t),
      opacity: 1 - t,
      front: t < 0.45,
    };
  }

  const max = DEPTH.length - 1;
  if (depth >= max) {
    const last = DEPTH[max];
    const fade = Math.min(1, depth - max);
    return { ...last, opacity: 1 - fade * 0.35, front: false };
  }

  const i = Math.floor(depth);
  const t = depth - i;
  const a = DEPTH[i];
  const b = DEPTH[i + 1];
  return {
    size: lerp(a.size, b.size, t),
    glow: lerp(a.glow, b.glow, t),
    width: lerp(a.width, b.width, t),
    bottom: lerp(a.bottom, b.bottom, t),
    opacity: 1,
    front: depth < 0.45,
  };
}

function depthOf(index) {
  let depth = (index - progress) % count;
  if (depth < 0) depth += count;
  // The wrapping card sits just behind the loop seam; show it leaving/entering the front.
  if (depth > count - 1) return depth - count;
  return depth;
}

function mount() {
  projects.forEach((project, index) => {
    const card = document.createElement("button");
    card.className = "card";
    card.type = "button";
    card.dataset.slug = project.slug;
    card.innerHTML = `
      <img src="${project.cover}" alt="${project.title}" />
      <span class="card-title">${project.title}</span>
    `;
    const title = card.querySelector(".card-title");
    card.addEventListener("click", () => selectProject(project.slug, card));
    stack.appendChild(card);
    cards.push({ card, title, index });
  });
}

function paint() {
  cards.forEach(({ card, title, index }) => {
    const depth = depthOf(index);
    const spec = specAt(depth);
    const visible = depth > -0.98 && depth < DEPTH.length - 0.15;
    card.style.width = `${spec.width}vw`;
    card.style.height = `${spec.width * 0.62}vw`;
    card.style.bottom = `${spec.bottom}vh`;
    card.style.opacity = selecting ? "" : String(spec.opacity);
    card.style.zIndex = String(Math.round(40 - depth * 2));
    card.style.pointerEvents = visible && spec.opacity > 0.2 ? "auto" : "none";
    card.style.visibility = visible ? "visible" : "hidden";
    card.querySelector("img").style.boxShadow = cardGlow(spec.glow);
    title.style.fontSize = `${spec.size}px`;
    title.style.textShadow = glowShadow(spec.glow);
    title.style.top = "8px";
    title.style.transform = "translate(-50%, 0)";
  });
}

function tick() {
  const now = performance.now();
  if (!selecting && now - lastInput > 140) {
    target += (Math.round(target) - target) * 0.18;
  }
  progress += (target - progress) * 0.16;
  if (Math.abs(target - progress) < 0.0008) progress = target;
  paint();
  raf = window.requestAnimationFrame(tick);
}

function nudge(step) {
  if (selecting) return;
  dismissIntro();
  lastInput = performance.now();
  target = Math.round(target) + step;
}

function selectProject(slug, card) {
  if (selecting) return;
  if (introOpen) {
    dismissIntro();
    return;
  }
  selecting = true;
  target = Math.round(progress);
  progress = target;
  paint();
  stack.classList.add("is-selecting");
  card.classList.add("is-selected", "is-hot");
  window.setTimeout(() => {
    window.location.href = `project.html?p=${encodeURIComponent(slug)}`;
  }, 520);
}

function wheelPixels(event) {
  if (event.deltaMode === 1) return event.deltaY * 16;
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
  return event.deltaY;
}

window.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    if (selecting) return;
    dismissIntro();
    lastInput = performance.now();
    target += wheelPixels(event) / 140;
  },
  { passive: false }
);

intro.addEventListener("click", dismissIntro);

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowRight") nudge(1);
  if (event.key === "ArrowUp" || event.key === "ArrowLeft") nudge(-1);
});

let touchY = null;
window.addEventListener(
  "touchstart",
  (event) => {
    touchY = event.changedTouches[0].clientY;
  },
  { passive: true }
);
window.addEventListener(
  "touchmove",
  (event) => {
    if (touchY == null || selecting) return;
    const y = event.changedTouches[0].clientY;
    const delta = touchY - y;
    touchY = y;
    dismissIntro();
    lastInput = performance.now();
    target += delta / 180;
  },
  { passive: true }
);
window.addEventListener(
  "touchend",
  () => {
    touchY = null;
  },
  { passive: true }
);

mount();
paint();
raf = window.requestAnimationFrame(tick);
