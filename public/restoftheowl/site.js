"use strict";
const el = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const assets = new URL(".", document.currentScript.src);
const local = (path) => new URL(path, assets).href;
const slug = (name) => (name === "Monkey Bot" ? "monkey-bot-pbr" : name.toLowerCase().replaceAll(" ", "-"));
const count = (i, total) => [i + 1, total].map((n) => String(n).padStart(2, "0")).join(" / ");
const menu = el(".menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  el("nav").classList.toggle("open", open);
}
menu.onclick = () => toggleMenu(!el("nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && el("nav").classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
for (const dialog of all("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = (e) => {
    const r = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      dialog.close();
  };
}
const movie = el("#cinema video");
for (const btn of all("[data-watch]"))
  btn.onclick = () => {
    el("#cinema").showModal();
    movie.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
  };
el("#cinema").onclose = () => movie.pause();
el("#credits").onclick = () => el("#sources").showModal();

const fighters = [
  ["Monkey Bot", "Orange Hook", "Two hooks, one pink button and a very serious expression.", "#ffbb4b"],
  ["Disco Centipede", "Colorful Snap", "All those arms and still no idea how to clap.", "#68def5"],
  ["King Sploot", "Blob Bounce", "A crown, two teeth and a whole lot of bounce.", "#94d2ff"],
  ["Jawbreaker", "Fury Fin Swipe", "Four boxing gloves. Two wings. Still technically a fish.", "#ffce21"],
  ["Toast Malone", "Bread Bash", "Six limbs and one very burnt piece of toast.", "#8ce7fe"],
  ["Quack Coil", "Wobble Wing", "A duck with a spring for a neck and absolutely no chill.", "#a9eb69"],
  ["One Hit Wonder", "Glove Rush", "One eye, one enormous glove. Depth perception optional.", "#75e3fb"],
  ["Sir Squiggles", "Tentacle Tangle", "Three eyes and a top hat. The tentacles do the talking.", "#e3e54a"],
  ["Sledgehiss", "Mallet Rush", "No hands? No problem. That tail packs a hammer.", "#76dfc8"],
  ["Hog Exhaust", "Wheel Rush", "A jet-powered pig on a single wheel. Brakes sold separately.", "#ffbd58"],
];
let current = 0,
  view = "render",
  version = 0,
  viewer;
const cast = el("#roster");
fighters.forEach(([name], index) => {
  const btn = document.createElement("button");
  btn.setAttribute("aria-label", name);
  btn.title = name;
  const img = new Image(800, 800);
  img.alt = "";
  img.loading = "lazy";
  img.src = local("cast/" + slug(name) + ".webp");
  btn.append(img);
  btn.onclick = () => choose(index);
  cast.append(btn);
});
function choose(index) {
  current = (index + fighters.length) % fighters.length;
  const [name, move, bio, accent] = fighters[current];
  [...cast.children].forEach((btn, i) => btn.setAttribute("aria-pressed", String(i === current)));
  el("#number").textContent = count(current, fighters.length);
  el("#fighter-name").textContent = name;
  el("#move").textContent = move;
  el("#bio").textContent = bio;
  el(".comparison").style.setProperty("--accent", accent);
  el("#sketch").src = local("cast/" + slug(name) + "-sketch.webp");
  el("#sketch").alt = "Original drawing of " + name;
  showView(view);
}
async function showView(next) {
  view = next;
  const request = ++version;
  const [name] = fighters[current];
  const status = el(".viewer-status"),
    mesh = el("#mesh"),
    image = el("#render");
  all("[data-view]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.view === next)));
  viewer?.dispose();
  viewer = null;
  el("#rig-tools").hidden = true;
  mesh.hidden = true;
  image.hidden = false;
  const artwork = view === "art";
  image.classList.toggle("artwork", artwork);
  image.src = local("cast/" + slug(name) + (artwork ? "-art" : "") + ".webp");
  image.alt = (artwork ? "AI reference art for " : "In-engine render of ") + name;
  status.textContent = "";
  const reel = el("#moves");
  reel.pause();
  reel.loop = true;
  reel.hidden = next !== "moves";
  if (next === "moves") {
    reel.setAttribute("aria-label", name + " running and attacking in the game engine");
    reel.src = local("cast/" + slug(name) + ".mp4");
    image.hidden = true;
    reel.play().catch(() => {});
    return;
  }
  if (next !== "model") return;
  status.textContent = "Loading model…";
  try {
    const { model } = await import(local("viewer.js"));
    if (request !== version) return;
    const scene = await model(local("cast/" + slug(name) + ".glb"), name);
    if (request !== version) {
      scene.dispose();
      return;
    }
    viewer = scene;
    el("#rig-tools").hidden = false;
    const bones = el("#skeleton"),
      motion = el("#motion");
    bones.setAttribute("aria-pressed", "false");
    bones.textContent = "Show rig";
    bones.onclick = () => {
      const active = scene.toggleRig();
      bones.setAttribute("aria-pressed", String(active));
      bones.textContent = active ? "Hide rig" : "Show rig";
    };
    motion.textContent = scene.running() ? "Pause" : "Animate";
    motion.onclick = () => {
      motion.textContent = scene.toggleMotion() ? "Pause" : "Animate";
    };
    mesh.hidden = false;
    scene.mount(mesh);
    image.hidden = true;
    status.textContent = scene.count + " joints · Drag or use ← → to rotate";
  } catch {
    if (request !== version) return;
    showView("render");
    status.textContent = "3D unavailable. Showing the game render.";
  }
}
choose(0);
// Start the animated comparison as it comes into view. Respect manual choices
// and keep the lightweight still for people who prefer less motion or data.
const firstView = version;
const reveal = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return;
    reveal.disconnect();
    if (
      version === firstView &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !navigator.connection?.saveData
    ) showView("model");
  },
  { rootMargin: "140px 0px" },
);
reveal.observe(el("#viewer"));
all("[data-view]").forEach((btn) => (btn.onclick = () => showView(btn.dataset.view)));
all("[data-change]").forEach((btn) => (btn.onclick = () => choose(current + Number(btn.dataset.change))));

const descriptions = {
  "party-mode": "Choosing a lineup in Party Mode",
  "../party/10": "Friends returning cannonballs in Kraken Volley",
  "../party/13": "Four characters bobsledding in Bob & Weave",
  group39: "Four fighters in Ink City",
  sketchbook: "Saved drawings in Sketchbook",
  custom: "Selecting a fighter in Custom Match",
};
for (const panel of all(".mode-list details")) {
  panel.addEventListener("toggle", () => {
    if (!panel.open) return;
    el("#mode-img").src = local("media/" + panel.dataset.img + ".webp");
    el("#mode-img").alt = descriptions[panel.dataset.img];
  });
}
const maps = [
  ["Wreck Reef", "Break the bridge and drop to the lower deck."],
  ["Honey Heist", "Bounce off a pink pad to reach the canopy."],
  ["Boiler Room", "Ride a burst of steam across the gap."],
  ["Owl Archives", "Dodge through a glowing door to pop out on the other side."],
  ["Desk Jockey", "Uppercut a rival through three layers of stationery."],
  ["Ink City", "Watch for incoming fire on the long runway."],
  ["Deep Fry", "Catch the moving basket or land in the fryer."],
  ["Paper Peaks", "Double jump between the islands."],
  ["Moon Bounce", "Lower gravity means longer airtime."],
  ["Cold Snap", "Slide into a fight on the ice. Guard to brake."],
  ["Clockwork", "Launch a rival from a rising lift."],
  ["Rooftop", "Get up close on a tiny deck at sunset."],
];
let arena = 0;
el("#map-number").textContent = count(arena, maps.length);
all("[data-arena]").forEach(
  (btn) =>
    (btn.onclick = () => {
      arena = (arena + Number(btn.dataset.arena) + maps.length) % maps.length;
      const [name, tip] = maps[arena];
      el("#arena-img").src = local("stages/" + slug(name) + ".webp");
      el("#arena-img").alt = name + " arena";
      el("#arena-name").textContent = name;
      el("#arena-tip").textContent = tip;
      el("#map-number").textContent = count(arena, maps.length);
    }),
);

const form = el("#signup"),
  feedback = el("#status");
form.onsubmit = async (event) => {
  event.preventDefault();
  const submit = form.querySelector("button");
  if (submit.disabled) return;
  submit.disabled = true;
  feedback.textContent = "Adding your email…";
  try {
    const response = await fetch(local("playtest"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(12000),
    });
    if (response.status === 400) {
      feedback.textContent = "Check your email address and try again.";
      form.elements.email.focus();
      return;
    }
    if (!response.ok) throw new Error("Registration unavailable");
    const data = await response.json();
    if (!data.accepted) throw new Error("Missing confirmation");
    form.reset();
    form.hidden = true;
    feedback.textContent = data.preview
      ? "Saved in this local preview only. No invitation will be sent."
      : "You’re on the list! Watch your inbox for playtest invitations.";
    feedback.focus();
  } catch {
    feedback.textContent = "We couldn’t confirm your spot on the list. Please try again later.";
  } finally {
    submit.disabled = false;
  }
};
