/* Ant background, drawn in code.
   Homepage: ants walk random paths through the corridors of the nest map
   (assets/ants/map-walk.png = where they may walk, white; map-lines.png = the drawing shown faintly).
   Other pages (set window.ANTS_PAGE before loading this file, e.g. "works"): no map — ants crawl in from an
   edge, wander along random paths across the screen and leave again.
   Settings: SITE.ants (homepage) and SITE.worksAnts (Works page) in js/config.js. */
(() => {
  const S = window.SITE || {};
  // Where ants may walk (= assets/ants/map-walk.png, embedded so the page also works when index.html is
  // opened by double-click: browsers block reading pixels from image files on file:// pages).
  const WALK_MASK = "data:image/png;base64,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";
  const page = window.ANTS_PAGE || "home";
  const pageCfg = page === "home" ? S.ants : S[page + "Ants"];
  if (pageCfg === false || (page !== "home" && !pageCfg)) return;
  const A = {
    count: 70,            // number of ants
    groups: 0.6,          // share of ants walking in lines behind a leader (0 = all alone, 1 = all in lines)
    size: 9,              // ant length in pixels
    speed: 1,             // walking speed multiplier
    color: null,          // ant colour (default: the site's text colour)
    map: true,            // show the nest drawing
    mapOpacity: 0.35,     // how strong the drawing is
    scale: 1,             // map size: 1 = as tall as the screen
    opacity: 0.8,         // ants' opacity
    depth: 0.45,          // parallax zoom: 0 = background stays still, 1 = zooms as much as the image cloud
    ...(pageCfg || {})
  };
  const roam = page !== "home" || A.map === "none";   // no map: free crawling across the screen
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // mode: "code" = ants drawn by code, "gif" = your animation (Frontpage_bg.gif, converted to assets/ants/ants.mp4).
  // index.html?ants=gif / ?ants=code overrides it, to compare the two.
  const urlMode = roam ? null : new URLSearchParams(location.search).get("ants");
  const mode = roam ? "code" : urlMode || A.mode || "code";
  if (urlMode || S.antsToggle) addToggle(mode);
  if (mode === "gif") {
    const v = document.createElement("video");
    v.className = "ants-bg ants-video";
    v.src = "assets/ants/ants.mp4"; v.poster = "assets/ants/ants-poster.jpg";
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = !reduceMotion;
    v.setAttribute("aria-hidden", "true");
    v.style.opacity = A.gifOpacity ?? 1;
    v.style.height = (100 * A.scale) + "vh";
    document.body.prepend(v);
    return;
  }

  // Small switch in the corner for comparing the two versions.
  function addToggle(cur) {
    const box = document.createElement("div");
    box.className = "ants-toggle";
    box.innerHTML = `蚂蚁：${["code", "gif"].map(m => {
      const q = new URLSearchParams(location.search); q.set("ants", m);
      return `<a href="?${q}" class="${m === cur ? "on" : ""}">${m === "code" ? "代码" : "GIF"}</a>`;
    }).join("")}`;
    document.body.appendChild(box);
  }
  const fg = A.color || getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#111";

  const canvas = document.createElement("canvas");
  canvas.className = "ants-bg";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  // The map lines get their own canvas, redrawn only when the view moves (not every frame).
  const mapCanvas = document.createElement("canvas");
  mapCanvas.className = "ants-bg";
  mapCanvas.setAttribute("aria-hidden", "true");
  document.body.prepend(mapCanvas);
  const mctx = mapCanvas.getContext("2d");

  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  Promise.all(roam ? [null, null] : [load(WALK_MASK), A.map ? load("assets/ants/map-lines.png") : null]).then(([walkImg, linesImg]) => {
    // Units: on the map, distances are map pixels (map is 2000 px tall); when roaming, screen pixels.
    const U = roam ? 0.45 : 1;
    let MAP_W, MAP_H, free, randomSpot;
    if (roam) {
      MAP_W = innerWidth; MAP_H = innerHeight;
      free = () => true; // no walls
      randomSpot = () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight });
    } else {
      // Walkable mask (quarter resolution of the map).
      const mw = walkImg.width, mh = walkImg.height;
      MAP_W = mw * 4; MAP_H = mh * 4;
      const c = document.createElement("canvas"); c.width = mw; c.height = mh;
      const cx = c.getContext("2d"); cx.drawImage(walkImg, 0, 0);
      const px = cx.getImageData(0, 0, mw, mh).data;
      const walk = new Uint8Array(mw * mh);
      const open = [];
      for (let i = 0; i < walk.length; i++) if (px[i * 4] > 128) { walk[i] = 1; open.push(i); }
      free = (x, y) => { const gx = x >> 2, gy = y >> 2; return gx >= 0 && gy >= 0 && gx < mw && gy < mh && walk[gy * mw + gx] === 1; };
      randomSpot = () => { const i = open[(Math.random() * open.length) | 0]; return { x: (i % mw) * 4 + 2, y: ((i / mw) | 0) * 4 + 2 }; };
    }

    // The map drawing, tinted with the ant colour.
    let lines = null;
    if (linesImg) {
      lines = document.createElement("canvas"); lines.width = linesImg.width; lines.height = linesImg.height;
      const lx = lines.getContext("2d");
      lx.drawImage(linesImg, 0, 0);
      lx.globalCompositeOperation = "source-in"; lx.fillStyle = fg; lx.fillRect(0, 0, lines.width, lines.height);
    }

    // Map -> screen placement (centred, as tall as the screen × scale).
    const phone = matchMedia("(pointer: coarse)").matches;
    let k = 1, ox = 0, oy = 0, dpr = 1, mapView = "";
    function resize() {
      dpr = Math.min(phone ? 1.25 : 2, devicePixelRatio || 1); // phones: fewer pixels to draw
      canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
      mapCanvas.width = canvas.width; mapCanvas.height = canvas.height; mapView = "";
      if (roam) { MAP_W = innerWidth; MAP_H = innerHeight; k = 1; ox = oy = 0; return; }
      k = innerHeight * A.scale / MAP_H;
      ox = (innerWidth - MAP_W * k) / 2; oy = (innerHeight - MAP_H * k) / 2;
    }
    resize(); addEventListener("resize", resize);

    /* ---------- ants ---------- */
    const rand = (a, b) => a + Math.random() * (b - a);
    const ants = [];
    const SPACING = 34 * U; // average gap between ants in a line (map px; the map is ~2000 px tall)
    const n = Math.round(A.count * (phone ? 0.6 : 1)); // phones: fewer ants
    let leftInLines = Math.round(n * A.groups);
    while (ants.length < n) {
      const s = randomSpot();
      const leader = { x: s.x, y: s.y, a: rand(0, 6.283), v: rand(0.8, 1.2), pause: 0, step: rand(0, 6), trail: [], leader: null };
      ants.push(leader);
      // A line of followers walking the leader's path.
      if (leftInLines > 0 && ants.length < n) {
        const [lo, hi] = A.lineLength || [12, 30];
        const m = Math.min(leftInLines, Math.round(rand(lo, hi)), n - ants.length);
        // Uneven spacing: mostly close, sometimes a straggler with a big gap.
        let dist = 0;
        for (let j = 1; j <= m; j++) {
          dist += SPACING * (Math.random() < 0.12 ? rand(1.8, 3.5) : rand(0.55, 1.4));
          ants.push({ x: s.x, y: s.y, a: leader.a, step: rand(0, 6), leader, dist,
            side: rand(-1, 1) * 3,                     // resting offset from the line
            wob: rand(2, 7), wf: rand(0.3, 1.1), wp: rand(0, 6.283),   // drifting off the line and back
            sf: rand(0.15, 0.5), sp: rand(0, 6.283), clock: 0 });      // bunching up and stretching out
        }
        leftInLines -= m;
      }
    }
    // A whisker is clear only if every point along it is open (walls are thin; don't see through them).
    // Roaming: a gone group comes back in from a random edge, heading inward.
    function respawn(t) {
      const W = innerWidth, H = innerHeight, side = (Math.random() * 4) | 0, m = 40;
      const x = side === 0 ? -m : side === 1 ? W + m : rand(0, W);
      const y = side === 2 ? -m : side === 3 ? H + m : rand(0, H);
      const inward = Math.atan2(H / 2 + rand(-H, H) * 0.35 - y, W / 2 + rand(-W, W) * 0.35 - x);
      Object.assign(t, { x, y, a: inward, goal: inward, ra: inward, w: 0, cur: t.v, pause: 0, trail: [] });
      for (const f of ants) if (f.leader === t) { f.x = x; f.y = y; f.ra = inward; }
    }
    const sense = (x, y, a, d) => {
      const c = Math.cos(a), s = Math.sin(a);
      for (let r = 4; r <= d; r += 4) if (!free(x + c * r, y + s * r)) return false;
      return true;
    };

    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    const MAX_TURN = 3.2; // rad/s — ants never spin faster than this

    // Leaders: smooth heading (turn rate eases in and out), steer away from walls, short pauses.
    function moveLeader(t, dt) {
      t.w = t.w || 0; t.cur = t.cur ?? 0;
      if (t.pause > 0) { t.pause -= dt; t.cur += (0 - t.cur) * Math.min(1, dt * 8); }
      else {
        if (Math.random() < dt * 0.05) t.pause = rand(0.4, 1.4);
        t.cur += (t.v - t.cur) * Math.min(1, dt * 3);
      }
      // Gentle wandering: the turn rate drifts slowly instead of jumping.
      t.w += rand(-1, 1) * 7 * dt;
      if (Math.random() < dt * 0.7) t.w += rand(-2.5, 2.5);   // now and then a sharper kink in the path
      if (roam) {
        // Keep roughly to a travel direction that slowly changes, so ants cross the screen and leave.
        t.goal = wrap((t.goal ?? t.a) + rand(-1, 1) * 0.6 * dt);
        t.w += wrap(t.goal - t.a) * 0.5 * dt;
        const M = 60 + A.size * 2;
        if (t.x < -M || t.y < -M || t.x > innerWidth + M || t.y > innerHeight + M) return respawn(t);
      }
      t.w *= 1 - Math.min(1, dt * 1.1);
      // Feel ahead with three whiskers; steer toward the open side.
      const look = 30 * U;
      const f = sense(t.x, t.y, t.a, look), l = sense(t.x, t.y, t.a - 0.5, look), r = sense(t.x, t.y, t.a + 0.5, look);
      let steer = 0;
      if (!f || !l || !r) {
        if (l && !r) steer = -1; else if (r && !l) steer = 1;
        else if (!f) steer = t.turnDir || (t.turnDir = Math.random() < 0.5 ? -1 : 1); // dead end: keep turning one way
      } else t.turnDir = 0;
      const turn = Math.max(-MAX_TURN, Math.min(MAX_TURN, t.w + steer * MAX_TURN));
      t.a = wrap(t.a + turn * dt);
      const sp = 50 * U * t.cur * A.speed * dt;
      const nx = t.x + Math.cos(t.a) * sp, ny = t.y + Math.sin(t.a) * sp;
      if (sp > 0 && free(nx, ny)) {
        t.x = nx; t.y = ny; t.step += sp;
        const last = t.trail[0];
        if (!last || Math.hypot(last.x - t.x, last.y - t.y) > 2 * U) {
          t.trail.unshift({ x: t.x, y: t.y });
          if (t.trail.length > 3000) t.trail.length = 3000;
        }
      } else if (sp > 0) { t.cur *= 0.8; t.turnDir = t.turnDir || 1; t.a = wrap(t.a + t.turnDir * MAX_TURN * dt); }
      t.ra = t.ra ?? t.a;
      t.ra = wrap(t.ra + wrap(t.a - t.ra) * Math.min(1, dt * 10));
    }
    // Followers: sit a fixed distance back along the leader's trail and face along it.
    function moveFollower(t, dt) {
      const L = t.leader;
      t.clock += dt;
      const want = Math.max(SPACING * 0.4, t.dist + Math.sin(t.clock * t.sf + t.sp) * SPACING * 0.45);
      const off = (t.side + Math.sin(t.clock * t.wf + t.wp) * t.wob) * U;
      let acc = 0, i = 1;
      for (; i < L.trail.length; i++) {
        const a = L.trail[i - 1], b = L.trail[i];
        const seg = Math.hypot(a.x - b.x, a.y - b.y);
        if (acc + seg >= want) {
          const u = (want - acc) / seg;
          const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
          const dir = Math.atan2(a.y - b.y, a.x - b.x);                     // toward the leader
          const nx = x + Math.cos(dir + 1.5708) * off, ny = y + Math.sin(dir + 1.5708) * off;
          t.step += Math.hypot(nx - t.x, ny - t.y);
          t.x = nx; t.y = ny;
          t.ra = t.ra ?? dir;
          const lim = MAX_TURN * 1.5 * dt;
          t.ra = wrap(t.ra + Math.max(-lim, Math.min(lim, wrap(dir - t.ra) * Math.min(1, dt * 8))));
          return;
        }
        acc += seg;
      }
    }

    // One ant: abdomen, thorax, head, six legs swinging with its step, two antennae.
    function drawAnt(t) {
      const sx = V.ox + t.x * V.k, sy = V.oy + t.y * V.k, L = A.size * V.zb;
      ctx.save();
      ctx.translate(sx, sy); ctx.rotate(t.ra ?? t.a);
      const sw = Math.sin(t.step * 0.35) * 0.45;
      ctx.lineWidth = Math.max(0.6, L * 0.07);
      ctx.beginPath();
      for (let i = -1; i <= 1; i++) for (const side of [-1, 1]) {
        const phase = (i % 2 === 0 ? 1 : -1) * side * sw;
        const bx = i * L * 0.11;
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + L * (0.04 + i * 0.16) + phase * L * 0.18, side * L * 0.3);
      }
      ctx.moveTo(L * 0.4, 0); ctx.lineTo(L * 0.58, -L * 0.14);
      ctx.moveTo(L * 0.4, 0); ctx.lineTo(L * 0.58, L * 0.14);
      ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-L * 0.3, 0, L * 0.24, L * 0.15, 0, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(L * 0.04, 0, L * 0.14, L * 0.08, 0, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(L * 0.33, 0, L * 0.11, L * 0.1, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    }

    // Parallax zoom: the background follows the cloud's zoom / pan, but less — it is "farther away".
    // depth 0 = background never moves, 1 = moves exactly like the cloud.
    const V = { k, ox, oy, zb: 1 };
    function view() {
      const cam = window.CLOUD_CAM || { z: 1, x: 0, y: 0 };
      const d = A.depth, W = innerWidth, H = innerHeight;
      const zb = Math.pow(cam.z, d);
      V.zb = zb; V.k = k * zb;
      V.ox = (ox - W / 2) * zb + W / 2 + cam.x * d;
      V.oy = (oy - H / 2) * zb + H / 2 + cam.y * d;
    }
    function draw() {
      view();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const key = lines ? `${V.ox.toFixed(1)},${V.oy.toFixed(1)},${V.k.toFixed(4)}` : "";
      if (lines && key !== mapView) {
        mapView = key;
        mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mctx.clearRect(0, 0, innerWidth, innerHeight);
        mctx.globalAlpha = A.mapOpacity; mctx.drawImage(lines, V.ox, V.oy, MAP_W * V.k, MAP_H * V.k);
      }
      ctx.globalAlpha = A.opacity; ctx.fillStyle = fg; ctx.strokeStyle = fg;
      for (const t of ants) drawAnt(t);
      ctx.globalAlpha = 1;
    }

    // Let leaders build up a trail first so lines start spread out.
    for (let i = 0; i < 600; i++) ants.forEach(t => (t.leader ? moveFollower(t, 1 / 30) : moveLeader(t, 1 / 30)));

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!reduceMotion) for (const t of ants) t.leader ? moveFollower(t, dt) : moveLeader(t, dt);
      draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }).catch(err => console.warn("Ant background could not load:", err));
})();
