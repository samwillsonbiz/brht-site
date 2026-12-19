// Fast local adaptations of the full game's three tile events. No signup, generation or storage.
export function start(root, initial, games, url) {
  const dialog = root.closest("dialog"),
    $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)];
  const heroes = ["jawbreaker", "king-sploot", "toast-malone", "sir-squiggles"];
  const labels = ["Jawbreaker", "King Sploot", "Toast Malone", "Sir Squiggles"];
  const demos = [7, 8, 5],
    title = (i) => games[i - 1][0];
  const instructions = {
    7: "Run to paint. Jump to splash more tiles. Dodge the rollers and own the most tiles after 30 seconds.",
    8: "Race to the matching symbol before the floor drops. Land on gold for a bonus. The last two rounds score double.",
    5: "Stay off the water. Jump from cracking ice to fresh tiles. You have three lives and 30 seconds.",
  };
  const colors = ["#44deff", "#ff5c9d"],
    ink = "#181423",
    cream = "#fff9e9",
    sun = "#ffe31b";
  const touch = matchMedia("(pointer:coarse)").matches || innerWidth < 641;
  const images = new Map();
  function image(path) {
    if (!images.has(path)) {
      const i = new Image();
      i.src = url(path);
      images.set(path, i);
    }
    return images.get(path);
  }
  const cast = heroes.map((h) => image("cast/" + h + ".webp")),
    sheets = heroes.map((h) => image("party/" + h + "-run.webp"));
  const sky = (i) => image("party/sky" + i + ".webp");
  const usable = (im) => im && im.complete && im.naturalWidth;
  let game = initial,
    hero = 0,
    opponent = 1,
    local2 = false,
    series = false,
    round = 0,
    standings = [0, 0],
    sticker = null;
  let playing = false,
    frame,
    last,
    sound = true,
    audio,
    keys = new Set(),
    stick = [0, 0],
    aim,
    jumping = false,
    disposed = false;
  const life = new AbortController();
  const listen = (el, event, func) => el.addEventListener(event, func, { signal: life.signal });
  const btn = (id, txt, cls = "btn yellow") =>
    ' <button id="' + id + '" class="' + cls + '">' + txt + "</button> ";
  const action = (id, cb) => ($("#" + id).onclick = cb);
  function screen(markup, run = false) {
    cancelAnimationFrame(frame);
    playing = run;
    keys.clear();
    stick = [0, 0];
    aim = null;
    jumping = false;
    root.classList.toggle("live", run);
    root.innerHTML = markup;
    dialog.scrollTop = 0;
    const label = $("#demo-title");
    label.tabIndex = -1;
    label.focus({ preventScroll: true });
  }
  function head(tag, name) {
    return `<span class="tape">${tag}</span><h2 id="demo-title">${name}</h2>`;
  }
  function choose() {
    screen(
      head("Browser demos", "Pick a mini-game") +
        `<p>Play a quick round against the computer or share a keyboard with a friend.</p><div class="picks">${demos.map((i) => `<button data-pick="${i}"><img src="${url("party/" + i + ".webp")}" alt=""><strong>${title(i)}</strong></button>`).join("")}</div>` +
        btn("series", "Play all three →") +
        '<p class="key-tip">Win the most rounds to take the crown.</p>',
    );
    for (const b of $$("[data-pick]")) b.onclick = () => setup(+b.dataset.pick, false);
    action("series", () => setup(7, true));
  }
  function setup(i, multi) {
    game = i;
    series = multi;
    round = 0;
    standings = [0, 0];
    sky(i);
    screen(
      head("Browser demo", multi ? "Three-game party" : title(i)) +
        `<p>${multi ? "Play Paintquake, Disco UFO and Thin Ice in order. Win a round to earn a point. First up, paint the most tiles in 30 seconds. Jump to splash more tiles." : instructions[i]}</p>
   <div class="seats" role="group" aria-label="Players"><button data-seat="1">Vs computer</button><button data-seat="2">Two players</button></div>
   <div class="players" role="group" aria-label="Choose your character">${heroes.map((h, j) => `<button data-hero="${j}"><img src="${cast[j].src}" alt="">${labels[j]}</button>`).join("")}
    <button class="custom" data-hero="4">${sticker ? '<canvas width="384" height="384"></canvas>My sticker' : "<b>+</b>Draw yours"}</button>
   </div>
   <p class="key-tip" id="controls"></p>
   <div class="end-actions">${btn("back", "All games", "link")}${btn("go", "Start " + (multi ? "party" : "round"))}${sticker ? btn("edit", "Redraw", "link") : ""}</div>`,
    );
    if (sticker) {
      $(".players canvas").getContext("2d").drawImage(sticker, 0, 0);
      action("edit", drawSticker);
    }
    function update() {
      opponent = (hero + 1) % 4;
      for (const b of $$("[data-seat]"))
        b.setAttribute("aria-pressed", String(+b.dataset.seat === (local2 ? 2 : 1)));
      for (const b of $$("[data-hero]")) b.setAttribute("aria-pressed", String(+b.dataset.hero === hero));
      const canJump = multi || game !== 8;
      $("#controls").textContent = !canJump
        ? local2
          ? "P1 uses WASD. P2 plays as " + labels[opponent] + " with the arrow keys."
          : touch
            ? "Drag on the board or use the stick to move."
            : "Move with WASD or the arrow keys."
        : local2
          ? "P1 uses WASD and Space. P2 plays as " + labels[opponent] + " with arrows and Enter."
          : touch
            ? "Drag on the board or use the stick. Tap Jump to leap."
            : "Move with WASD or arrows. Press Space to jump.";
    }
    for (const b of $$("[data-seat]"))
      b.onclick = () => {
        local2 = b.dataset.seat === "2";
        update();
      };
    for (const b of $$("[data-hero]"))
      b.onclick = () => {
        if (+b.dataset.hero === 4 && !sticker) return drawSticker();
        hero = Number(b.dataset.hero);
        update();
      };
    update();
    action("back", choose);
    action("go", () => {
      try {
        audio ??= new AudioContext();
        audio.resume().catch(() => {});
      } catch {}
      begin();
    });
  }
  function drawSticker() {
    screen(
      head("Your browser only", "Draw a sticker") +
        `<p>Your drawing plays as a flat sticker. The full game builds 3D characters.</p><canvas id="inkpad" width="384" height="384" aria-label="Draw your character here"></canvas><div class="swatches">${[ink, "#fe3982", "#f12c18", "#ffc300", "#6ad52d", "#1393ff", "#9731ed"].map((c, n) => `<button style="--swatch:${c}" data-ink="${c}" aria-label="${["Black", "Pink", "Red", "Yellow", "Green", "Blue", "Purple"][n]}" aria-pressed="${n === 0}"></button>`).join("")}</div><div class="tools">${btn("undo", "Undo", "")}${btn("clear", "Clear", "")}</div>${btn("cancel", "Back", "link")}${btn("use", "Use sticker")}`,
    );
    const pad = $("#inkpad"),
      ctx = pad.getContext("2d", { willReadFrequently: true }),
      history = [];
    let color = ink,
      active = null;
    const point = (e) => {
      let r = pad.getBoundingClientRect();
      return [((e.clientX - r.left) * 384) / r.width, ((e.clientY - r.top) * 384) / r.height];
    };
    const changed = () => {
      $("#use").disabled = !ctx.getImageData(0, 0, 384, 384).data.some((v) => v);
      $("#undo").disabled = !history.length;
    };
    const save = () => {
      if (history.length >= 25) history.shift();
      history.push(ctx.getImageData(0, 0, 384, 384));
    };
    pad.onpointerdown = (e) => {
      if (active !== null) return;
      active = e.pointerId;
      save();
      pad.setPointerCapture(active);
      ctx.beginPath();
      let [x, y] = point(e);
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.1, y);
      ctx.lineWidth = 16;
      ctx.lineJoin = ctx.lineCap = "round";
      ctx.strokeStyle = color;
      ctx.stroke();
      changed();
    };
    pad.onpointermove = (e) => {
      if (e.pointerId !== active) return;
      ctx.lineTo(...point(e));
      ctx.stroke();
    };
    pad.onlostpointercapture = () => {
      active = null;
    };
    for (const b of $$("[data-ink]"))
      b.onclick = () => {
        color = b.dataset.ink;
        for (const q of $$("[data-ink]")) q.setAttribute("aria-pressed", String(q === b));
      };
    action("undo", () => {
      if (history.length) ctx.putImageData(history.pop(), 0, 0);
      changed();
    });
    action("clear", () => {
      save();
      ctx.clearRect(0, 0, 384, 384);
      changed();
    });
    action("cancel", () => setup(game, series));
    action("use", () => {
      sticker = document.createElement("canvas");
      sticker.width = sticker.height = 384;
      const c = sticker.getContext("2d");
      c.drawImage(pad, 0, 0);
      c.globalCompositeOperation = "source-in";
      c.fillStyle = cream;
      c.fillRect(0, 0, 384, 384);
      const outline = document.createElement("canvas");
      outline.width = outline.height = 384;
      const edge = outline.getContext("2d");
      for (let j = 0; j < 20; j++) edge.drawImage(sticker, 9 * Math.cos(j * 0.314), 9 * Math.sin(j * 0.314));
      c.globalCompositeOperation = "source-over";
      c.drawImage(outline, 0, 0);
      c.drawImage(pad, 0, 0);
      hero = 4;
      setup(game, series);
    });
    changed();
  }
  function beep(note, duration = 0.1, level = 0.045) {
    if (!sound || !audio) return;
    const o = audio.createOscillator(),
      v = audio.createGain(),
      now = audio.currentTime;
    o.type = "triangle";
    o.frequency.value = note;
    o.frequency.exponentialRampToValueAtTime(note * 1.24, now + duration);
    v.gain.setValueAtTime(level, now);
    v.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    o.connect(v).connect(audio.destination);
    o.start();
    o.stop(now + duration);
  }
  let c,
    players,
    tiles,
    cols,
    rows,
    elapsed,
    countIn,
    phase,
    wave,
    target,
    prize,
    deadline,
    reveal,
    roller,
    particles,
    moveTimer,
    cpuGoal,
    slam,
    nextSlam;
  const icons = ["○", "×", "Ⅲ", "□"],
    hues = ["#0680e0", "#f12873", "#ffb818", "#10b484"];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    cell = (x, y) =>
      Math.min(cols - 1, Math.floor(x * cols)) + cols * Math.min(rows - 1, Math.floor(y * rows));
  const at = (k) => [((k % cols) + 0.5) / cols, (Math.floor(k / cols) + 0.5) / rows];
  const rand = (n) => Math.floor(Math.random() * n);
  const time = () => Math.max(0, 30 - elapsed);
  function begin() {
    game = series ? demos[round] : game;
    sky(game);
    [cols, rows] = game === 7 ? [11, 7] : game === 8 ? [4, 3] : [6, 4];
    tiles = Array.from({ length: cols * rows }, () => ({ owner: -1, due: Infinity, kind: 0, bounce: 0 }));
    players = [hero, opponent].map((id, i) => ({
      id,
      x: i ? 0.79 : 0.21,
      y: i ? 0.68 : 0.32,
      hop: 0,
      cool: 0,
      score: game === 5 ? 3 : 0,
      walk: 0,
      dir: i ? -1 : 1,
      stun: 0,
      safe: 0,
    }));
    elapsed = phase = wave = slam = moveTimer = 0;
    countIn = 2.4;
    target = -1;
    roller = cpuGoal = null;
    particles = [];
    nextSlam = 5;
    if (game === 8) disco();
    resume();
  }
  function disco() {
    wave++;
    target = target < 0 ? rand(4) : (target + 1 + rand(3)) % 4;
    prize = rand(12);
    tiles.forEach((t) => (t.kind = (target + 1 + rand(3)) % 4));
    for (const k of [prize, (prize + 4) % 12, (prize + 7) % 12]) tiles[k].kind = target;
    deadline = elapsed + 3.1 - 0.16 * wave;
    reveal = false;
    moveTimer = 0.48;
    cpuGoal = null;
  }
  function burst(p, color) {
    for (let j = 0; j < 14; j++)
      particles.push({
        x: p.x,
        y: p.y,
        vx: (Math.random() - 0.5) * 0.38,
        vy: -Math.random() * 0.55,
        life: 0.42,
        col: color,
      });
  }
  function own(k, i) {
    const t = tiles[k];
    if (t.owner === i) return;
    if (t.owner !== -1) players[t.owner].score--;
    t.owner = i;
    t.bounce = 0.17;
    if (i !== -1) players[i].score++;
  }
  function think(p) {
    if (game === 8 && reveal) return [0, 0, false];
    const distance = (k) => Math.hypot(at(k)[0] - p.x, (at(k)[1] - p.y) * 0.7);
    if (moveTimer <= 0) {
      moveTimer = game === 8 ? 4 : game === 5 ? 0.65 : 0.45;
      let best = -Infinity;
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i],
          d = distance(i);
        let value =
          game === 8
            ? (tile.kind === target ? 1 : 0) + (i === prize && wave > 3 ? 0.38 : 0) - d * 0.53
            : game === 5
              ? (tile.due === Infinity ? 1 : 0) - Math.abs(0.28 - d) * 1.8
              : (tile.owner === 0 ? 0.8 : tile.owner === -1 ? 0.66 : 0) - d;
        value += Math.random() * 0.44;
        if (value > best) {
          best = value;
          cpuGoal = at(i);
        }
      }
    }
    if (!cpuGoal) return [0, 0, false];
    const dx = cpuGoal[0] - p.x,
      dy = (cpuGoal[1] - p.y) * 0.72;
    return [
      Math.abs(dx) < 0.019 ? 0 : dx * 12,
      Math.abs(dy) < 0.019 ? 0 : dy * 12,
      game !== 8 && Math.random() < 0.017,
    ];
  }
  function drive(p, i, dt) {
    const cpu = i && !local2;
    let [dx, dy, up] = cpu ? think(p) : [0, 0, false];
    if (!cpu) {
      const down = (k) => Number(keys.has(k));
      if (!i) {
        dx = down("KeyD") - down("KeyA");
        dy = down("KeyS") - down("KeyW");
        up = down("Space") || jumping;
        if (aim) {
          dx = (aim[0] - p.x) * 17;
          dy = (aim[1] - p.y) * 13;
        }
        if (stick[0] || stick[1]) [dx, dy] = stick;
      }
      if (i || !local2) {
        dx += down("ArrowRight") - down("ArrowLeft");
        dy += down("ArrowDown") - down("ArrowUp");
        up ||= down("Enter");
      }
    }
    const n = Math.max(1, Math.hypot(dx, dy));
    const speed = ((dt * (cpu ? 0.36 : 0.52)) / n) * (game === 8 ? 0.97 : 1);
    p.cool -= dt;
    p.safe -= dt;
    p.stun -= dt;
    let landed = false;
    if (p.stun <= 0) {
      if (Math.abs(dx) > 0.03) p.dir = Math.sign(dx);
      p.x = clamp(p.x + dx * speed, 0.027, 0.973);
      p.y = clamp(p.y + dy * speed * 1.54, 0.05, 0.95);
      if (Math.hypot(dx, dy) > 0.08) p.walk += dt * 26;
      else p.walk = 0;
      if (up && p.cool <= 0 && game !== 8) {
        p.hop = 0.48;
        p.cool = cpu ? 1.15 : 0.64;
        beep(i ? 260 : 370, 0.13, 0.032);
      }
    }
    if (p.hop > 0) {
      p.hop = Math.max(0, p.hop - dt);
      landed = !p.hop;
    }
    const k = cell(p.x, p.y),
      t = tiles[k];
    if (game === 7 && !p.hop && p.stun <= 0) {
      own(k, i);
      if (landed) {
        for (let m = 0; m < tiles.length; m++)
          if (
            Math.hypot((m % cols) - (k % cols), Math.floor(m / cols) - Math.floor(k / cols)) <
            (time() <= 9 ? 1.46 : 1.1)
          )
            own(m, i);
        beep(500 + i * 90, 0.08, 0.024);
        burst(p, colors[i]);
      }
      if (roller && Math.abs(roller.x - p.x) < 0.045 && Math.abs(roller.y - p.y) < 0.205 && p.safe <= 0) {
        p.stun = 0.52;
        p.safe = 1.3;
        burst(p, sun);
        beep(92, 0.25);
      }
    }
    if (game === 5 && !p.hop && p.safe <= 0) {
      if (t.due === Infinity) t.due = elapsed + 1.61 - elapsed * 0.028;
      if (t.due <= elapsed) {
        p.score--;
        p.safe = 1.34;
        p.stun = 0.37;
        burst(p, cream);
        beep(96, 0.38);
        p.x = i ? 0.79 : 0.21;
        p.y = i ? 0.68 : 0.32;
        tiles[cell(p.x, p.y)].due = Infinity;
      }
    }
  }
  function tick(dt) {
    if (countIn > 0) {
      const old = Math.ceil(countIn / 0.8);
      countIn -= dt;
      if (old !== Math.ceil(countIn / 0.8)) beep(countIn > 0 ? 310 : 730, 0.2);
      return;
    }
    elapsed += dt;
    moveTimer -= dt;
    if (game === 7) {
      let beat = Math.floor(elapsed / 5),
        progress = (elapsed % 5) / 4.55;
      roller =
        beat && progress < 1 && time() > 1.1
          ? { x: beat % 2 ? progress : 1 - progress, y: [0.5, 0.28, 0.69][beat % 3] }
          : null;
      for (let k = 0; k < tiles.length; k++) {
        tiles[k].bounce -= dt;
        if (roller && Math.abs(at(k)[0] - roller.x) < 0.029 && Math.abs(at(k)[1] - roller.y) < 0.19)
          own(k, -1);
      }
    } else if (game === 5) {
      for (const t of tiles) if (t.due < elapsed - 3.4) t.due = Infinity;
      if (elapsed >= nextSlam) {
        const col = (slam++ * 5 + 1) % cols;
        for (let i = col; i < tiles.length; i += cols) tiles[i].due = Math.min(tiles[i].due, elapsed + 1.45);
        nextSlam += 4.8;
        beep(157, 0.28);
      }
    }
    players.forEach((p, i) => drive(p, i, dt));
    if (game === 8) {
      if (!reveal && elapsed >= deadline) {
        reveal = true;
        players.forEach((p) => {
          const k = cell(p.x, p.y);
          if (tiles[k].kind === target) {
            p.score += (wave > 6 ? 2 : 1) + (k === prize ? 1 : 0);
            burst(p, sun);
          }
        });
        beep(tiles[cell(players[0].x, players[0].y)].kind === target ? 667 : 148, 0.38);
      } else if (elapsed >= deadline + 0.8) {
        if (wave === 8) return end();
        disco();
      }
    } else if (time() <= 0 || players.some((p) => p.score <= 0 && game === 5)) return end();
    for (const s of particles) {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 1.28 * dt;
    }
    particles = particles.filter((s) => s.life > 0);
  }
  const pos = (x, y) => [576 + (x - 0.5) * (957 + 149 * y), 190 + 472 * y];
  function panel(x, y, w, h, bg, edge = ink, l = 4, r = 13) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = bg;
    c.fill();
    if (edge) {
      c.lineWidth = l;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function label(s, x, y, size, col = cream, face = "Condensed", weight = 800) {
    c.font = weight + " " + size + "px " + face + ", sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = col;
    c.fillText(s, x, y);
  }
  function render() {
    const bg = sky(game);
    c.fillStyle = ink;
    c.fillRect(0, 0, 1152, 720);
    if (usable(bg)) c.drawImage(bg, 0, 0, 1152, 720);
    c.fillStyle = "#140e293d";
    c.fillRect(0, 0, 1152, 720);
    function slab(k, offset, color, edge, w, depth = 0) {
      const u = (k % cols) / cols,
        v = Math.floor(k / cols) / rows;
      c.beginPath();
      for (const [x, y] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const p = pos(u + x / cols, v + y / rows);
        c.lineTo(p[0], p[1] + offset + depth);
      }
      c.closePath();
      c.fillStyle = color;
      c.fill();
      c.lineWidth = w;
      c.strokeStyle = edge;
      c.stroke();
    }
    for (let k = 0; k < tiles.length; k++) {
      const t = tiles[k],
        [x, y] = pos(...at(k)),
        p = t.due - elapsed;
      if ((game === 5 && p <= 0) || (game === 8 && reveal && t.kind !== target)) {
        slab(k, 23, "#18193ddb", "#3e5480", 3);
        continue;
      }
      const rise =
        game === 7
          ? (-8 * Math.max(0, t.bounce)) / 0.17
          : game === 8 && reveal
            ? -7
            : game === 5 && p < 0.5
              ? 3 * sinWave()
              : 0;
      const fill =
        game === 7
          ? t.owner < 0
            ? k % 2
              ? cream
              : "#eddfbd"
            : colors[t.owner]
          : game === 5
            ? p === Infinity
              ? k % 2
                ? "#9af3ff"
                : "#d7fbfd"
              : p > 0.51
                ? sun
                : "#ff5a6c"
            : hues[t.kind];
      slab(k, rise, game === 5 ? "#438cd6" : "#423a55", ink, 4, 19);
      slab(k, rise, fill, ink, 4);
      if (game === 8) {
        if (k === prize) {
          slab(k, rise, fill, sun, 12);
          label("★", x + 83, y - 44 + rise, 37, sun, "Arial");
        }
        label(icons[t.kind], x, y + rise, 95, t.kind === 2 ? ink : cream, "Arial");
      }
      if (game === 5)
        label(Number.isFinite(p) ? "ϟ" : "❄", x, y + rise, 65, Number.isFinite(p) ? ink : "#62c5e4", "Arial");
    }
    if (roller) {
      const [x, y] = pos(roller.x, roller.y);
      panel(x - 26, y - 106, 52, 189, "#494669", ink, 5, 12);
      for (let i = 0; i < 4; i++)
        panel(x - 20 + i * 11 + Math.sin(elapsed * 18) * 5, y - 100, 5, 176, "#a8a2ba", null);
      for (const h of [-108, 70]) panel(x - 31, y + h, 62, 23, sun, ink, 4, 9);
    }
    for (const s of particles) {
      const [x, y] = pos(s.x, s.y);
      c.fillStyle = s.col;
      c.fillRect(x, y - 15, s.life * 24, s.life * 26);
    }
    const order = [0, 1].sort((i, j) => players[i].y - players[j].y);
    for (const i of order) {
      const p = players[i],
        [x, y] = pos(p.x, p.y),
        h = Math.sin((Math.PI * p.hop) / 0.48) * 85;
      c.fillStyle = "#1410234a";
      c.beginPath();
      c.ellipse(x, y, 58 - h / 4, 17, 0, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(x, y - h);
      c.scale(p.dir, 1);
      c.rotate(p.stun > 0 ? Math.sin(p.stun * 24) * 0.35 : 0);
      const sheet = sheets[p.id],
        sprite = cast[p.id],
        sz = 154 + p.y * 23;
      c.shadowColor = "#160f28aa";
      c.shadowBlur = 6;
      c.shadowOffsetY = 4;
      if (p.id === 4) c.drawImage(sticker, -62, -128, 124, 124);
      else if (p.walk && usable(sheet)) {
        const frameId = Math.floor(p.walk) % 16;
        c.drawImage(
          sheet,
          (frameId % 4) * 192,
          Math.floor(frameId / 4) * 192,
          192,
          192,
          -sz * 0.5,
          -sz * 0.84,
          sz,
          sz,
        );
      } else if (usable(sprite)) c.drawImage(sprite, -sz * 0.5, -sz * 0.84, sz, sz);
      else panel(-40, -94, 80, 80, colors[i], ink, 5, 40);
      c.restore();
      const tagY = Math.max(104, y - 157 - h);
      panel(x - 37, tagY, 74, 35, colors[i], ink, 4, 6);
      label(i === 0 ? "P1" : local2 ? "P2" : "CPU", x, tagY + 17, 27, ink);
    }
    panel(18, 14, 294, 83, colors[0]);
    panel(840, 14, 294, 83, colors[1]);
    label("P1    " + players[0].score, 165, 56, 51, ink);
    label((local2 ? "P2" : "CPU") + "    " + players[1].score, 987, 56, 51, ink);
    panel(332, 14, 488, 83, ink, cream, 3);
    if (game === 8) {
      label(wave + "/8", 403, 55, 38);
      panel(470, 20, 173, 70, hues[target], cream, 3, 11);
      label(icons[target], 555, 52, 62, target === 2 ? ink : cream, "Arial");
      label(Math.max(0, deadline - elapsed).toFixed(1) + "s", 730, 55, 43, sun);
    } else
      label(
        Math.ceil(time()) + "s    /    " + (game === 7 ? "TILES" : "LIVES"),
        576,
        55,
        47,
        time() < 6 ? sun : cream,
      );
    if (countIn > 0 || elapsed < 0.42) {
      c.fillStyle = "#1a102236";
      c.fillRect(0, 98, 1152, 622);
      c.save();
      c.translate(576, 357);
      c.rotate(-0.075);
      panel(-135, -100, 270, 200, sun, ink, 8);
      label(countIn > 0 ? Math.min(3, Math.ceil(countIn / 0.8)) : "GO!", 0, 0, 126, ink, "Anton", 400);
      c.restore();
    }
  }
  function sinWave() {
    return Math.sin(elapsed * 42);
  }
  function loop(now) {
    if (!playing || disposed) return;
    let left = Math.min(0.08, (now - last) / 1000);
    last = now;
    while (left > 0 && playing) {
      const dt = Math.min(1 / 60, left);
      tick(dt);
      left -= dt;
    }
    if (playing) {
      render();
      frame = requestAnimationFrame(loop);
    }
  }
  function resume() {
    screen(
      `<div class="gamebar"><h2 id="demo-title">${title(game)}</h2><button id="mute"></button><button id="pause">Pause</button></div>
   <canvas width="1152" height="720" id="board" aria-label="${title(game)}. ${instructions[game]}" tabindex="0"></canvas>
   <div class="playtouch"><button id="stick" aria-label="Drag to move"><span></span></button><button id="jump" ${game === 8 ? "hidden" : ""}>JUMP</button></div>
   <p class="key-tip">${local2 ? (game === 8 ? "P1 · WASD &nbsp; / &nbsp; P2 · Arrows" : "P1 · WASD + Space &nbsp; / &nbsp; P2 · Arrows + Enter") : touch ? "Drag to move" : "WASD or arrows" + (game !== 8 ? " · Space to jump" : "")} &nbsp; / &nbsp; ${game === 8 ? "Match the symbol" : game === 7 ? "Paint the most tiles" : "Stay on the ice"}</p>`,
      true,
    );
    const board = $("#board");
    c = board.getContext("2d");
    function soundBtn() {
      $("#mute").textContent = sound ? "Sound on" : "Sound off";
      $("#mute").setAttribute("aria-pressed", String(sound));
    }
    soundBtn();
    action("mute", () => {
      sound = !sound;
      soundBtn();
      board.focus({ preventScroll: true });
      beep(573);
    });
    action("pause", pause);
    const joystick = $("#stick");
    function drag(e) {
      if (!joystick.hasPointerCapture(e.pointerId)) return;
      const r = joystick.getBoundingClientRect(),
        x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height / 2,
        h = Math.max(24, Math.hypot(x, y));
      stick = [x / h, y / h];
      joystick.firstElementChild.style.transform = "translate(" + stick[0] * 25 + "px," + stick[1] * 25 + "px)";
    }
    joystick.onpointerdown = (e) => {
      joystick.setPointerCapture(e.pointerId);
      drag(e);
    };
    joystick.onpointermove = drag;
    joystick.onlostpointercapture = () => {
      stick = [0, 0];
      joystick.firstElementChild.style.transform = "";
    };
    const jump = $("#jump");
    jump.onpointerdown = (e) => {
      jump.setPointerCapture(e.pointerId);
      jumping = true;
    };
    jump.onlostpointercapture = () => {
      jumping = false;
    };
    function point(e) {
      if (!board.hasPointerCapture(e.pointerId)) return;
      const r = board.getBoundingClientRect(),
        scale = Math.min(r.width / 1152, r.height / 720);
      const y = clamp(((e.clientY - r.top - r.height / 2) / scale + 170) / 472, 0, 1);
      aim = [clamp(0.5 + (e.clientX - r.left - r.width / 2) / scale / (957 + 149 * y), 0, 1), y];
    }
    board.onpointerdown = (e) => {
      board.setPointerCapture(e.pointerId);
      point(e);
    };
    board.onpointermove = point;
    board.onlostpointercapture = () => {
      aim = null;
    };
    board.focus({ preventScroll: true });
    last = performance.now();
    render();
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (!playing) return;
    screen(
      `<div class="mid">${head(title(game), "Time out!")}<p>${instructions[game]}</p><div class="end-actions">${btn("resume", "Resume")}${btn("restart", "Restart round", "btn cream")}${btn("leave", "All games", "link")}</div></div>`,
    );
    action("resume", resume);
    action("restart", begin);
    action("leave", choose);
  }
  function end() {
    const [a, b] = players.map((p) => p.score),
      rival = local2 ? "P2" : "CPU";
    if (a !== b) standings[a > b ? 0 : 1]++;
    const more = series && round < 2,
      final = series && !more;
    const [x, y] = final ? standings : [a, b];
    const winner = x === y ? "It’s a tie!" : (x > y ? "P1" : rival) + (final ? " wins the crown!" : " wins!");
    beep(x > y ? 850 : 260, 0.55);
    screen(`<div class="mid">${head(final ? "Final standings" : title(game), winner)}
  <p class="scores"><b>P1 &nbsp;${x}</b> &nbsp;/&nbsp; <b>${y} &nbsp;${rival}</b></p>
  <p>${final ? "Rounds won" : title(game) + " · " + (game === 5 ? "Lives left" : game === 7 ? "Tiles owned" : "Points")}</p>
  ${final ? `<p>Thin Ice · Lives left &nbsp; P1 ${a} – ${b} ${rival}</p>` : series ? `<p>Party score &nbsp; P1 ${standings[0]} – ${standings[1]} ${rival}</p>` : ""}
  ${more ? "<p>" + instructions[demos[round + 1]] + "</p>" : ""}
  <div class="end-actions">${btn("next", more ? "Next · " + title(demos[round + 1]) : "Play again")}${btn("all", "All games", "btn cream")}${btn("invite", "Join the playtest", "link")}</div></div>`);
    action("all", choose);
    action("next", () => {
      if (more) round++;
      else {
        round = 0;
        standings = [0, 0];
      }
      begin();
    });
    action("invite", () => {
      dialog.close();
      location.hash = "playtest";
    });
  }
  listen(window, "keydown", (e) => {
    if (!playing || !dialog.open) return;
    if (e.code === "KeyP") {
      if (!e.repeat) pause();
      return;
    }
    if (
      [
        "ArrowLeft",
        "ArrowUp",
        "ArrowDown",
        "ArrowRight",
        "KeyA",
        "KeyS",
        "KeyW",
        "KeyD",
        "Enter",
        "Space",
      ].includes(e.code)
    ) {
      if (e.target.tagName === "BUTTON" && (e.code === "Enter" || e.code === "Space")) return;
      e.preventDefault();
      keys.add(e.code);
    }
  });
  listen(window, "keyup", (e) => keys.delete(e.code));
  listen(window, "blur", pause);
  listen(document, "visibilitychange", () => {
    if (document.hidden) pause();
  });
  if (game) setup(game, false);
  else choose();
  return () => {
    disposed = true;
    playing = false;
    cancelAnimationFrame(frame);
    life.abort();
    audio?.close();
    root.classList.remove("live");
  };
}
