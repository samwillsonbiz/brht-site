// The gallery uses footage of the full game. Only load the browser games when requested.
(() => {
  const games = [
    [
      "Jailbreak",
      "Co-op",
      "Slip past the searchlights, grab both keys and get the whole crew through the gate. Three wings. One escape.",
    ],
    [
      "Boulder Dash",
      "Race",
      "Sprint through the canyon. Vault the fences and beat the boulder to the finish line.",
    ],
    [
      "Press Panic",
      "Survival",
      "Jump the spinning bar. Get off the marked tiles before the presses slam down.",
    ],
    [
      "Sky Sumo",
      "Versus",
      "The ring keeps shrinking. Grab your rivals and toss them over the edge before the wind gets you.",
    ],
    [
      "Thin Ice",
      "Survival",
      "Every step cracks the floor. Keep moving, jump the gaps and be the last one standing.",
    ],
    [
      "Honey Hustle",
      "Heist",
      "Carry honey back to the hive before someone knocks it out of you. Deposits count double in the final stretch.",
    ],
    [
      "Paintquake",
      "Turf war",
      "Run to paint tiles. Jump to splash your colour. Dodge the rollers and own the most tiles when time runs out.",
    ],
    [
      "Disco UFO",
      "Reaction",
      "Find the symbol on the UFO and scramble onto a matching tile before the floor drops. Gold borders score extra.",
    ],
    [
      "Hot Spud",
      "Tag",
      "Pass the ticking potato by bumping into a rival. Get as far away as possible before the timer hits zero.",
    ],
    [
      "Kraken Volley",
      "Co-op",
      "A top hat. Eight arms. Terrible manners. Punch cannonballs back at the kraken and keep your ship afloat.",
    ],
    [
      "Book It!",
      "Stealth",
      "Race across a giant book and freeze when the owl looks up. First to seven deliveries wins.",
    ],
    [
      "Body Bowling",
      "Sport",
      "You’re the bowling ball. Launch down the lane, steer past the bumper and aim for the gold pin.",
    ],
    [
      "Bob & Weave",
      "Bobsled",
      "Steer through the gates, jump the logs and dodge snowballs on a kilometre of twisting ice.",
    ],
    [
      "Roof Express",
      "Race",
      "Sprint across a moving train. Jump the gaps and hit launch pads to beat everyone to the engine.",
    ],
    [
      "Orbit Drop",
      "Skydive",
      "Freefall through an orbital scrapyard. Line yourself up with the rings and hit the centre for double points.",
    ],
    [
      "Snack Stampede",
      "Dodge",
      "Grab fries and hurdle rolling tomatoes. If you see a giant shadow, get out from under the burger.",
    ],
    [
      "Ink Rising",
      "Climb",
      "Bounce up 96 books before the ink catches you. Mint covers launch you two shelves at a time.",
    ],
    [
      "Pirate Panic",
      "Co-op",
      "Race across collapsing docks, dodge tentacles and collect enough gold together before anyone crosses the line.",
    ],
  ];
  const demos = [7, 8, 5],
    film = el("#game-film"),
    play = el(".screen-toggle"),
    grid = el(".level-grid"),
    arcade = el("#arcade");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let selected = 7,
    visible = false,
    userPaused = reduced.matches;
  reduced.addEventListener("change", () => {
    userPaused = reduced.matches;
    syncFilm();
  });
  const path = (i, ext) => local("party/" + i + "." + ext);
  function syncFilm() {
    if (!visible || userPaused || document.hidden || document.querySelector("dialog[open]")) {
      film.pause();
      return;
    }
    if (!film.getAttribute("src")) film.src = path(selected, "mp4");
    film.play().catch(() => {});
  }
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      syncFilm();
    },
    { threshold: 0.15 },
  ).observe(film);
  new MutationObserver(syncFilm).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["open"],
  });
  document.addEventListener("visibilitychange", syncFilm);
  film.onplay = film.onpause = () => {
    play.setAttribute("aria-label", (film.paused ? "Play" : "Pause") + " gameplay preview");
    play.firstElementChild.textContent = film.paused ? "▶" : "Ⅱ";
  };
  play.onclick = () => {
    userPaused = !film.paused;
    syncFilm();
  };
  function pick(i) {
    selected = ((i + 17) % 18) + 1;
    const pack = Math.floor((selected - 1) / 6);
    const [name, mode, blurb] = games[selected - 1];
    el("#kind").textContent = mode;
    el("#seats").textContent = ([4, 9].includes(selected) ? "2" : "1") + "–4 players";
    el("#level-title").textContent = name;
    el("#objective").textContent = blurb;
    el("#which").textContent = count(selected - 1, 18);
    film.pause();
    film.removeAttribute("src");
    film.poster = path(selected, "webp");
    film.setAttribute("aria-label", name + " gameplay");
    film.load();
    const available = demos.includes(selected);
    el("#try-game span").textContent = available ? "Play " + name : "Join the playtest";
    el("#try-game").onclick = () => {
      if (available) openDemo(selected);
      else location.hash = "playtest";
    };
    all("[data-pack]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.pack === pack)));
    if (grid.dataset.page !== String(pack)) {
      grid.dataset.page = pack;
      grid.replaceChildren();
      for (let j = pack * 6 + 1; j <= pack * 6 + 6; j++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.game = j;
        const pic = new Image(320, 180);
        pic.loading = "lazy";
        pic.src = path(j, "webp");
        pic.alt = "";
        btn.append(pic);
        let title = document.createElement("span");
        title.textContent = games[j - 1][0];
        btn.append(title);
        btn.onclick = () => {
          pick(j);
          if (film.getBoundingClientRect().top < 0)
            el(".spotlight").scrollIntoView({
              block: "center",
              behavior: reduced.matches ? "instant" : "smooth",
            });
        };
        grid.append(btn);
      }
    }
    for (const b of grid.children) b.setAttribute("aria-pressed", String(+b.dataset.game === selected));
    syncFilm();
  }
  all("[data-step]").forEach((btn) => (btn.onclick = () => pick(selected + Number(btn.dataset.step))));
  all("[data-pack]").forEach((btn) => (btn.onclick = () => pick(+btn.dataset.pack * 6 + 1)));
  pick(7);
  let dispose;
  async function openDemo(id) {
    const container = el("#demo-body");
    container.innerHTML = '<h2 id="demo-title">Loading games…</h2>';
    arcade.showModal();
    try {
      const { start } = await import(local("arcade.js"));
      if (!arcade.open) return;
      dispose = start(container, id === "pick" ? 0 : Number(id), games, local);
    } catch {
      container.innerHTML =
        '<h2 id="demo-title">Games couldn’t load</h2><p>Check your connection and try again.</p>';
    }
  }
  arcade.addEventListener("close", () => {
    dispose?.();
    dispose = null;
    el("#demo-body").replaceChildren();
  });
  // Allow a campaign link to take a visitor straight to the game picker.
  function openFromLink() {
    if (location.hash === "#arcade" && !document.querySelector("dialog[open]")) openDemo("pick");
  }
  window.addEventListener("hashchange", openFromLink);
  openFromLink();
  all("[data-arcade]").forEach((btn) => (btn.onclick = () => openDemo(btn.dataset.arcade)));
})();
