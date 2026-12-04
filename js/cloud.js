/* Image cloud homepage. Settings live in js/config.js — normally no need to edit this file. */
(() => {
  const S = window.SITE || {};
  const P = (window.PROJECTS || []).filter(p => p && p.id);
  const stage = document.getElementById("stage");
  const label = document.getElementById("label");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const noHover = matchMedia("(hover: none)").matches;

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const projectUrl = p => p.link || `project.html?id=${encodeURIComponent(p.id)}`;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- static text (theme + site name are set by common.js) ---------- */
  const taglineEl = document.getElementById("tagline");   // not on the current homepage
  if (taglineEl) taglineEl.textContent = S.tagline || "";
  if (S.name) document.title = S.name;

  if (!P.length) {
    stage.innerHTML = window.SITE
      ? '<p style="padding:30vh 16px;text-align:center">No projects in js/config.js</p>'
      : '<p style="padding:30vh 16px;text-align:center;line-height:1.7">js/config.js 有格式错误，网站读不到设置。<br>请检查最后一次修改的地方：括号 { } [ ] 是否成对，每行末尾的逗号，引号是否成对。<br><small>（按 F12 打开 Console 可以看到出错的行号）</small></p>';
    return;
  }

  /* ---------- shapes ---------- */
  // Each shape returns { bounds:[x,y,w,h], draw(ctx) } in its own coordinate space.
  function pathShape(path, bounds, stroke) {
    return { bounds, draw: g => stroke ? (g.lineWidth = stroke, g.lineCap = "round", g.stroke(path)) : g.fill(path, "evenodd") };
  }
  function polyPath(pts) { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; }
  function boundsOf(pts) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
  }

  const SHAPES = {
    circle: () => { const p = new Path2D(); p.arc(0, 0, 1, 0, 7); return pathShape(p, [-1, -1, 2, 2]); },
    ellipse: () => { const p = new Path2D(); p.ellipse(0, 0, 1.6, 1, 0, 0, 7); return pathShape(p, [-1.6, -1, 3.2, 2]); },
    ring: () => { const p = new Path2D(); p.arc(0, 0, 1, 0, 7); p.moveTo(0.52, 0); p.arc(0, 0, 0.52, 0, 7); return pathShape(p, [-1, -1, 2, 2]); },
    heart: () => {
      const pts = [];
      for (let t = 0; t < Math.PI * 2; t += 0.02)
        pts.push([16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]);
      return pathShape(polyPath(pts), boundsOf(pts));
    },
    star: () => {
      const pts = [];
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.48 : 1, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      return pathShape(polyPath(pts), boundsOf(pts));
    },
    spiral: () => {
      const p = new Path2D(), pts = [], turns = 2.6;
      for (let t = 0.6; t < turns * Math.PI * 2; t += 0.05) pts.push([Math.cos(t) * t, Math.sin(t) * t]);
      pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
      const b = boundsOf(pts), w = 2.6;
      return pathShape(p, [b[0] - w, b[1] - w, b[2] + w * 2, b[3] + w * 2], w * 2);
    },
    logo: () => resolveShape(window.LOGO_SHAPE || "circle")
  };

  function resolveShape(spec) {
    if (typeof spec === "string") return (SHAPES[spec] || SHAPES.circle)();
    if (spec.type === "svg") {
      const vb = spec.viewBox || [0, 0, 100, 100];
      return pathShape(new Path2D(spec.d), vb);
    }
    if (spec.type === "text") {
      const font = `900 100px ${spec.font || '"Noto Serif SC", "Songti SC", serif'}`;
      const c = document.createElement("canvas").getContext("2d");
      c.font = font;
      const m = c.measureText(spec.text);
      const b = [-m.actualBoundingBoxLeft, -m.actualBoundingBoxAscent, m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent];
      return { bounds: b, draw: g => { g.font = font; g.fillText(spec.text, 0, 0); } };
    }
    if (spec.type === "image") return { image: spec.src };
    return SHAPES.circle();
  }

  const loadImg = src => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });

  // Rasterise the shape into a low-res grid that has the viewport's aspect ratio.
  async function rasterize(spec, gw, gh, box) {
    const c = document.createElement("canvas");
    c.width = gw; c.height = gh;
    const g = c.getContext("2d", { willReadFrequently: true });
    const shape = resolveShape(spec);
    const fit = ([x, y, w, h]) => {
      const s = Math.min(box.w / w, box.h / h);
      g.setTransform(s, 0, 0, s, box.x + (box.w - w * s) / 2 - x * s, box.y + (box.h - h * s) / 2 - y * s);
    };
    let inside;
    try {
      if (shape.image) {
        const im = await loadImg(shape.image);
        fit([0, 0, im.naturalWidth, im.naturalHeight]);
        g.fillStyle = "#fff"; g.fillRect(0, 0, im.naturalWidth, im.naturalHeight);
        g.drawImage(im, 0, 0);
        const d = g.getImageData(0, 0, gw, gh).data; // throws when opened via file://
        inside = i => d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 384;
      } else {
        fit(shape.bounds);
        g.fillStyle = g.strokeStyle = "#000";
        shape.draw(g);
        const d = g.getImageData(0, 0, gw, gh).data;
        inside = i => d[i * 4 + 3] > 127;
      }
    } catch (err) {
      console.warn("Shape could not be drawn, falling back to circle.", err);
      return rasterize("circle", gw, gh, box);
    }
    const mask = new Uint8Array(gw * gh);
    for (let i = 0; i < mask.length; i++) mask[i] = inside(i) ? 1 : 0;
    return mask;
  }

  // Two-pass chamfer distance: how far (in grid cells) each inside cell is from the edge.
  function distanceField(mask, gw, gh) {
    const INF = 1e6, d = new Float32Array(gw * gh);
    for (let i = 0; i < d.length; i++) d[i] = mask[i] ? INF : 0;
    const a = 1, b = Math.SQRT2;
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x; if (!d[i]) continue;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + a); else v = Math.min(v, a);
      if (y > 0) { v = Math.min(v, d[i - gw] + a); if (x > 0) v = Math.min(v, d[i - gw - 1] + b); if (x < gw - 1) v = Math.min(v, d[i - gw + 1] + b); } else v = Math.min(v, a);
      d[i] = v;
    }
    for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) {
      const i = y * gw + x; if (!d[i]) continue;
      let v = d[i];
      if (x < gw - 1) v = Math.min(v, d[i + 1] + a); else v = Math.min(v, a);
      if (y < gh - 1) { v = Math.min(v, d[i + gw] + a); if (x < gw - 1) v = Math.min(v, d[i + gw + 1] + b); if (x > 0) v = Math.min(v, d[i + gw - 1] + b); } else v = Math.min(v, a);
      d[i] = v;
    }
    return d;
  }

  /* ---------- tiles ---------- */
  // Every image of a project: its `images` list plus everything inside its page blocks.
  // Looping videos (.mp4) appear as their first frame. Covers are left out unless cloudUseCovers is true.
  function cloudImages(p) {
    const found = [...(S.cloudUseCovers ? [p.cover] : []), ...(p.images || [])];
    const walk = blocks => (blocks || []).forEach(b => {
      [b.src, b.before, b.after, ...(b.items || []).map(it => typeof it === "string" ? it : it && it.src)].forEach(s => s && found.push(s));
      if (Array.isArray(b.cols)) b.cols.forEach(c => walk(c.blocks));
    });
    walk(p.blocks || (window.PROJECT_BLOCKS || {})[p.id]);
    const list = [...new Set(found.filter(s => s && !/^https?:/.test(s))
      .map(s => s.replace(/\.(mp4|webm)$/i, "-poster.jpg")))];
    return list.length ? list : [p.cover].filter(Boolean);
  }
  // Small copies for the cloud (made by make-thumbs.py); falls back to the full image if missing.
  const thumb = src => S.cloudThumbs === false ? src : src.replace(/^assets\/img\//, "assets/thumb/").replace(/\.\w+$/, ".webp");

  // Images removed from the cloud: SITE.cloudHidden in config.js, plus unsaved changes made in edit mode.
  // (They stay on their project pages; this only takes them out of the cloud.)
  const editMode = new URLSearchParams(location.search).has("edit");
  const HIDE_KEY = "cloud-hidden-draft";
  let hideDraft = {};
  if (editMode) { try { hideDraft = JSON.parse(localStorage.getItem(HIDE_KEY) || "{}"); } catch (e) { hideDraft = {}; } }
  // Saved settings: js/cloud-settings.js (written by the editor's Save button) + the older config.js fields.
  const CS = window.CLOUD_SETTINGS || {};
  const baseSizes = { ...(S.cloudSizes || {}), ...(CS.sizes || {}) };
  const hiddenBase = new Set([...(S.cloudHidden || []), ...(CS.hidden || [])]);
  const isHidden = full => hideDraft[full] ?? hiddenBase.has(full);

  // Each image at least once, then repeats (picked at random) until the requested count.
  // In edit mode removed images still show (faded) so they can be restored.
  const pairs = P.flatMap(p => cloudImages(p).filter(src => editMode || !isHidden(src)).map(src => ({ p, src })));
  if (!pairs.length) pairs.push(...P.map(p => ({ p, src: p.cover })));
  const count = Math.max(S.tiles || 60, pairs.length);
  while (pairs.length < count) pairs.push(pairs[(Math.random() * pairs.length) | 0]);

  const tiles = [];
  for (const { p, src: full } of pairs) {
    const src = thumb(full);

    const a = document.createElement("a");
    a.className = "tile";
    a.href = projectUrl(p);
    if (p.link) { a.target = "_self"; }
    a.innerHTML = `<img src="${esc(src)}" alt="${esc(p.title)}" decoding="async" draggable="false">`;
    a.firstChild.addEventListener("error", e => { if (e.target.src.indexOf(full) < 0) e.target.src = full; }, { once: true });
    stage.appendChild(a);

    tiles.push({
      el: a, p, src, full, r: Math.random(),
      x: innerWidth / 2, y: innerHeight / 2, bx: innerWidth / 2, by: innerHeight / 2,
      size: 0, s: 0, rx: 0, ry: 0,
      depth: Math.random(), phase: rand(0, 6.283), speed: rand(0.25, 0.6),
      rot: rand(-1, 1) * (S.rotate || 0),
      bornAt: 0, h: 0
    });
  }
  // Shuffle draw order so repeats of one project don't stack together.
  tiles.sort(() => Math.random() - 0.5).forEach((t, i) => { t.el.style.zIndex = 10 + Math.round(t.depth * 50); t.order = i; });

  /* ---------- importance (size) per image ----------
     SITE.cloudSizes in config.js: { "assets/img/...webp": 2 } -> 2 = bigger and central, 0.5 = smaller.
     A project can also have cloudSize: 1.5 to make all of its images bigger. */
  const EDIT_KEY = "cloud-sizes-draft";
  let draft = {};
  if (editMode) { try { draft = JSON.parse(localStorage.getItem(EDIT_KEY) || "{}"); } catch (e) { draft = {}; } }
  const weightOf = t => {
    const key = t.full.replace(/-poster\.jpg$/, ".mp4");
    const v = draft[t.full] ?? baseSizes[t.full] ?? baseSizes[key] ?? t.p.cloudSize ?? 1;
    return Math.max(0.2, Math.min(5, +v || 1));
  };

  /* ---------- layout ---------- */
  let shapeSpec = S.shape || "circle";
  let layoutToken = 0;

  async function layout(spec, intro) {
    const token = ++layoutToken;
    const W = innerWidth, H = innerHeight;
    const mobile = W < 720;
    const box = { x: W * (mobile ? 0.04 : 0.1), y: H * (mobile ? 0.17 : 0.12), w: W * (mobile ? 0.92 : 0.8), h: H * (mobile ? 0.72 : 0.78) };
    const gw = 220, gh = Math.max(40, Math.round(gw * H / W)), cell = W / gw;
    const gbox = { x: box.x / cell, y: box.y / cell, w: box.w / cell, h: box.h / cell };

    const mask = await rasterize(spec, gw, gh, gbox);
    if (token !== layoutToken) return;
    const dist = distanceField(mask, gw, gh);
    const cells = [];
    for (let i = 0; i < mask.length; i++) if (mask[i]) cells.push(i);
    if (!cells.length) return;

    const area = cells.length * cell * cell;
    const base = Math.sqrt(area / tiles.length) * 1.4 * (S.tileSize || 1);
    const variety = S.sizeVariety ?? 1;
    const minSize = Math.max(26, base * 0.32);

    // Biggest wanted sizes first, each looking for the most open spot it fits in.
    // weight > 1 = more important: bigger, placed first, and drawn toward the thick middle of the shape.
    const order = tiles.map(t => {
      const w = weightOf(t);
      const auto = w === 1 ? 1 + variety * (Math.pow(t.r, 1.6) * 1.1 - 0.35) : 1;
      return { t, w, want: base * auto * w };
    }).sort((a, b) => b.want - a.want);
    const placed = [];
    for (const { t, w, want } of order) {
      let best = null, bestScore = -Infinity;
      for (let k = 0; k < 40; k++) {
        const ci = cells[(Math.random() * cells.length) | 0];
        const gx = ci % gw, gy = (ci / gw) | 0;
        const x = (gx + Math.random()) * cell, y = (gy + Math.random()) * cell;
        // Thin parts of the shape (wing tips) get smaller images.
        const size = Math.max(minSize * Math.min(1, w), Math.min(want, dist[ci] * cell * 2.9 * Math.max(1, w)));
        let gap = Infinity;
        for (const q of placed) gap = Math.min(gap, Math.hypot(x - q.x, y - q.y) - (size + q.size) * 0.5);
        const core = w > 1 ? dist[ci] * cell * 1.5 * w : 0;
        const score = (gap === Infinity ? core : gap + core) + size * 0.15;
        if (score > bestScore) { bestScore = score; best = { x, y, size }; }
      }
      t.bx = best.x; t.by = best.y; t.size = best.size;
      t.el.dataset.weight = w === 1 ? "" : w;
      t.weightNow = w;
      placed.push(best);
    }
    cam.drawnZ = -1; // re-apply image widths on the next frame

    if (intro) {
      const now = performance.now();
      const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
      tiles.forEach(t => {
        t.x = cx + (t.bx - cx) * 0.15; t.y = cy + (t.by - cy) * 0.15;
        const d = Math.hypot(t.bx - cx, t.by - cy) / Math.hypot(box.w, box.h);
        t.bornAt = now + (reduceMotion ? 0 : 150 + d * 1300 + Math.random() * 350);
      });
    }
  }

  /* ---------- interaction ---------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, sx: 0, sy: 0 };
  let hovered = null, filter = null;

  addEventListener("pointermove", e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (hovered) label.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 18}px)`;
  }, { passive: true });

  function setHover(t) {
    if (hovered === t) return;
    hovered = t;
    stage.classList.toggle("has-hover", !!t);
    tiles.forEach(o => {
      o.el.classList.toggle("is-hover", o === t);
      o.el.classList.toggle("is-related", !!t && o !== t && o.p.id === t.p.id);
    });
    if (t) {
      label.querySelector(".label-title").textContent = t.p.title || "";
      label.querySelector(".label-meta").textContent = editMode
        ? `${t.full} · ${isHidden(t.full) ? "已删除" : SIZE_NAMES[weightOf(t)] || "×" + weightOf(t)}`
        : [t.p.category, t.p.year].filter(Boolean).join(" · ");
      label.style.transform = `translate(${mouse.x + 16}px, ${mouse.y + 18}px)`;
    }
    label.classList.toggle("show", !!t && !noHover);
  }

  tiles.forEach(t => {
    // While a hover-zoom is showing, images sliding under the still cursor must not change the hover.
    t.el.addEventListener("pointerenter", e => e.pointerType !== "touch" && !dwell.active && setHover(t));
    t.el.addEventListener("pointerleave", () => hovered === t && !dwell.active && setHover(null));
    t.el.addEventListener("focus", () => setHover(t));
    t.el.addEventListener("blur", () => hovered === t && setHover(null));
    t.el.addEventListener("click", e => openProject(e, t));
  });

  // Zoom the clicked image to full screen, then go to the project page.
  function openProject(e, t) {
    if (editMode) { e.preventDefault(); return tool === "delete" ? toggleHidden(t) : cycleSize(t); }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1 || t.p.link) return;
    e.preventDefault();
    dwellOff();
    const r = t.el.getBoundingClientRect();
    t.el.classList.add("clicked");
    document.body.classList.add("leaving");
    setHover(null);
    // The whole cloud zooms in toward the clicked image while everything fades to the page colour;
    // halfway through we switch to the project page, which continues the zoom as it fades in.
    // No image is ever blown up to full screen.
    zoomAt(r.left + r.width / 2, r.top + r.height / 2, 4, true);
    const go = () => {
      try { sessionStorage.setItem("zoom-enter", JSON.stringify({ at: Date.now() })); } catch (err) {}
      location.href = t.el.href;
    };
    if (reduceMotion) return go();
    setTimeout(go, 420);
  }

  // Coming back with the browser's back button: undo the leaving state.
  addEventListener("pageshow", e => {
    if (!e.persisted) return;
    document.body.classList.remove("leaving");
    document.querySelectorAll(".zoom-clone").forEach(n => n.remove());
    tiles.forEach(t => { t.el.classList.remove("clicked"); t.el.style.visibility = ""; });
    cam.tz = 1; cam.tx = cam.ty = 0;
  });

  /* ---------- edit mode: index.html?edit ---------- */
  // Two tools: "size" — click cycles normal -> big -> biggest -> small -> normal;
  //            "delete" — click removes an image from the cloud, click again restores it.
  // "Save" writes js/cloud-settings.js through serve.py, so the normal homepage shows the changes.
  let tool = "size";
  const SIZES = [1, 2, 3, 0.5];
  const SIZE_NAMES = { 1: "normal", 2: "big ×2", 3: "biggest ×3", 0.5: "small ×0.5" };
  function cycleSize(t) {
    const cur = weightOf(t);
    const next = SIZES[(SIZES.indexOf(cur) + 1) % SIZES.length] ?? 1;
    tiles.filter(o => o.full === t.full).forEach(o => (o.el.dataset.weight = next === 1 ? "" : next));
    draft[t.full] = next;
    try { localStorage.setItem(EDIT_KEY, JSON.stringify(draft)); } catch (e) {}
    label.querySelector(".label-meta").textContent = `${t.full} · ${SIZE_NAMES[next]}`;
    markDirty();
    layout(shapeSpec, false);
  }
  function toggleHidden(t) {
    const now = !isHidden(t.full);
    hideDraft[t.full] = now;
    try { localStorage.setItem(HIDE_KEY, JSON.stringify(hideDraft)); } catch (e) {}
    markHidden();
    label.querySelector(".label-meta").textContent = `${t.full} · ${now ? "已删除（再点一次恢复）" : "已恢复"}`;
  }
  function hiddenList() {
    return [...new Set([...hiddenBase, ...Object.keys(hideDraft)])].filter(isHidden);
  }
  function markHidden() {
    tiles.forEach(t => t.el.classList.toggle("is-hidden", isHidden(t.full)));
    const n = hiddenList().length, c = document.getElementById("hiddenCount");
    if (c) c.textContent = n ? `已删除 ${n} 张` : "";
    markDirty();
  }
  // Everything as it should be saved: sizes that aren't normal, and the removed images.
  function currentState() {
    const all = { ...baseSizes, ...draft };
    const sizes = Object.fromEntries(Object.entries(all).filter(([k, v]) => +v !== 1 && !isHidden(k)));
    return { sizes, hidden: hiddenList() };
  }
  function isDirty() {
    return Object.entries(draft).some(([k, v]) => +v !== +(baseSizes[k] ?? 1)) ||
      Object.entries(hideDraft).some(([k, v]) => v !== hiddenBase.has(k));
  }
  function markDirty() {
    const el = document.getElementById("saveState");
    if (el) el.textContent = isDirty() ? "● 有未保存的修改" : "";
    document.body.classList.toggle("unsaved", isDirty());
  }
  // Save button: serve.py writes js/cloud-settings.js. Without serve.py (e.g. on GitHub Pages)
  // the text is shown so it can be pasted into that file by hand.
  async function save() {
    const state = currentState();
    const el = document.getElementById("saveState");
    try {
      const res = await fetch("/__save-cloud-settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(state) });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || res.status);
      // Saved: the saved file is now the truth, so clear the browser's temporary copy.
      Object.keys(baseSizes).forEach(k => delete baseSizes[k]);
      Object.assign(baseSizes, state.sizes);
      hiddenBase.clear(); state.hidden.forEach(k => hiddenBase.add(k));
      draft = {}; hideDraft = {};
      try { localStorage.removeItem(EDIT_KEY); localStorage.removeItem(HIDE_KEY); } catch (e) {}
      markDirty();
      if (el) el.textContent = `已保存 ✓（删除 ${out.hidden} 张，调整大小 ${out.sizes} 张）`;
    } catch (err) {
      const text = `window.CLOUD_SETTINGS = ${JSON.stringify(state, null, 2)};\n`;
      prompt("这里不能直接保存（需要用 python serve.py 打开网站）。\n请复制下面的内容，替换 js/cloud-settings.js 的全部内容：", text);
    }
  }
  if (editMode) {
    document.body.classList.add("editing");
    const bar = document.createElement("div");
    bar.className = "editbar";
    bar.innerHTML = `<b>编辑模式</b>
      <span class="editbar-tools"><button type="button" data-tool="size" class="on">调整大小</button><button type="button" data-tool="delete">删除 / 恢复</button></span>
      <span class="editbar-hint" id="editHint">点击图片：普通 → 大 → 最大 → 小</span>
      <span id="hiddenCount"></span>
      <button type="button" data-a="save" class="primary">保存</button><span id="saveState"></span>
      <button type="button" data-a="restore">恢复所有删除</button>
      <button type="button" data-a="reset">大小全部普通</button>
      <a href="index.html">退出</a>`;
    document.body.appendChild(bar);
    markHidden();
    bar.addEventListener("click", async e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tool) {
        tool = b.dataset.tool;
        bar.querySelectorAll("[data-tool]").forEach(x => x.classList.toggle("on", x === b));
        document.body.classList.toggle("tool-delete", tool === "delete");
        document.getElementById("editHint").textContent = tool === "delete"
          ? "点击图片：从云里删除（变淡），再点一次恢复" : "点击图片：普通 → 大 → 最大 → 小";
        return;
      }
      const a = b.dataset.a;
      if (a === "save") await save();
      if (a === "restore") {
        hiddenList().forEach(k => (hideDraft[k] = false));
        try { localStorage.setItem(HIDE_KEY, JSON.stringify(hideDraft)); } catch (err) {}
        markHidden();
      }
      if (a === "reset") {
        Object.keys({ ...baseSizes, ...draft }).forEach(k => (draft[k] = 1));
        try { localStorage.setItem(EDIT_KEY, JSON.stringify(draft)); } catch (err) {}
        tiles.forEach(t => (t.el.dataset.weight = ""));
        markDirty();
        layout(shapeSpec, false);
      }
    });
    // Leaving with unsaved changes: ask first.
    bar.querySelector('a[href="index.html"]').addEventListener("click", e => {
      if (isDirty() && !confirm("有未保存的修改，退出后普通主页不会显示这些修改。\n确定不保存就退出吗？")) e.preventDefault();
    });
  }

  /* ---------- category filter ---------- */
  const cats = [...new Set(P.map(p => p.category).filter(Boolean))];
  const filtersEl = document.getElementById("filters");
  if (filtersEl && cats.length > 1) {   // only if the page has the filter menu (the current homepage doesn't)
    filtersEl.innerHTML = ["All", ...cats].map((c, i) => `<button type="button" class="${i ? "" : "on"}" data-cat="${i ? esc(c) : ""}">${esc(c)}</button>`).join("");
    filtersEl.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      filter = b.dataset.cat || null;
      filtersEl.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      tiles.forEach(t => t.el.classList.toggle("out", !!filter && t.p.category !== filter));
    });
  }

  /* ---------- shape switcher ---------- */
  const shapesEl = document.getElementById("shapes");
  if (shapesEl && S.showShapeSwitcher && S.shapeOptions?.length) {
    const name = s => typeof s === "string" ? s : (s.text || s.type);
    shapesEl.innerHTML = S.shapeOptions.map((s, i) =>
      `<button type="button" data-i="${i}" class="${JSON.stringify(s) === JSON.stringify(shapeSpec) ? "on" : ""}">${esc(name(s))}</button>`).join("");
    shapesEl.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      shapeSpec = S.shapeOptions[+b.dataset.i];
      shapesEl.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      layout(shapeSpec, false);
    });
  }

  let resizeTimer;
  addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => layout(shapeSpec, false), 150); });

  /* ---------- zoom (mouse wheel) + drag to move ---------- */
  const zMin = S.zoom?.min ?? 0.6, zMax = S.zoom?.max ?? 4;
  const cam = { z: 1, tz: 1, x: 0, y: 0, tx: 0, ty: 0, drawnZ: 0, touching: 0 };
  const phone = matchMedia("(pointer: coarse)").matches;
  window.CLOUD_CAM = cam; // the ant background (js/ants.js) follows this camera at a distance
  const clampZ = z => Math.min(zMax, Math.max(zMin, z));
  // Keep the cloud from being dragged off screen.
  function clampPan() {
    const mx = Math.max(0, innerWidth / 2 * (cam.tz - 1) + innerWidth * 0.1 * Math.min(1, cam.tz - 1));
    const my = Math.max(0, innerHeight / 2 * (cam.tz - 1) + innerHeight * 0.1 * Math.min(1, cam.tz - 1));
    cam.tx = Math.min(mx, Math.max(-mx, cam.tx));
    cam.ty = Math.min(my, Math.max(-my, cam.ty));
  }
  function zoomAt(px, py, factor, free) {
    const W = innerWidth, H = innerHeight;
    const nz = free ? cam.tz * factor : clampZ(cam.tz * factor);
    // The point under the cursor stays under the cursor.
    const wx = (px - W / 2 - cam.tx) / cam.tz, wy = (py - H / 2 - cam.ty) / cam.tz;
    cam.tx = px - W / 2 - wx * nz;
    cam.ty = py - H / 2 - wy * nz;
    cam.tz = nz;
    if (!free) clampPan();
  }
  if (S.zoom?.enabled !== false) {
    addEventListener("wheel", e => {
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(e.clientX, e.clientY, Math.exp(-Math.max(-120, Math.min(120, dy)) * 0.0022));
    }, { passive: false });

    // Drag with the mouse to move around once zoomed in.
    let drag = null, dragged = false;
    stage.addEventListener("pointerdown", e => {
      if (e.button !== 0 || e.pointerType === "touch") return;
      drag = { x: e.clientX, y: e.clientY, tx: cam.tx, ty: cam.ty };
      dragged = false;
    });
    addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!dragged && Math.hypot(dx, dy) > 6) { dragged = true; stage.classList.add("dragging"); setHover(null); }
      if (dragged) { cam.tx = drag.tx + dx; cam.ty = drag.ty + dy; clampPan(); }
    });
    addEventListener("pointerup", () => { drag = null; stage.classList.remove("dragging"); });
    // A drag should not count as a click on an image.
    stage.addEventListener("click", e => { if (dragged) { e.preventDefault(); e.stopImmediatePropagation(); dragged = false; } }, true);
    // Double-click empty space to reset.
    stage.addEventListener("dblclick", e => { if (!e.target.closest(".tile")) { cam.tz = 1; cam.tx = cam.ty = 0; } });

    /* Phones and tablets: two fingers pinch to zoom (and move), one finger drags once zoomed in.
       A tap still opens the project; a tap after a drag or pinch does not. */
    const fingers = new Map();
    let pinch = null, swipe = null;
    const mid = () => { const p = [...fingers.values()]; return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1 }; };
    stage.addEventListener("pointerdown", e => {
      if (e.pointerType !== "touch") return;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      cam.touching = fingers.size;
      if (fingers.size === 2) { pinch = mid(); swipe = null; dragged = true; setHover(null); }
      else if (fingers.size === 1) { swipe = { x: e.clientX, y: e.clientY, tx: cam.tx, ty: cam.ty }; dragged = false; }
    });
    addEventListener("pointermove", e => {
      if (e.pointerType !== "touch" || !fingers.has(e.pointerId)) return;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && fingers.size >= 2) {
        const m = mid();
        zoomAt(m.x, m.y, m.d / pinch.d);                       // pinch: zoom around the point between the fingers
        cam.tx += m.x - pinch.x; cam.ty += m.y - pinch.y; clampPan();   // ...and follow the fingers as they move
        cam.z = cam.tz; cam.x = cam.tx; cam.y = cam.ty;         // track the fingers directly, no easing lag
        pinch = m;
      } else if (swipe) {
        const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
        if (!dragged && Math.hypot(dx, dy) > 8) dragged = true;
        if (dragged) { cam.tx = swipe.tx + dx; cam.ty = swipe.ty + dy; clampPan(); cam.x = cam.tx; cam.y = cam.ty; }
      }
    });
    const lift = e => {
      if (!fingers.delete(e.pointerId)) return;
      cam.touching = fingers.size;
      if (fingers.size < 2) pinch = null;
      // One finger left after a pinch: carry on dragging from where it is.
      if (fingers.size === 1) { const p = [...fingers.values()][0]; swipe = { x: p.x, y: p.y, tx: cam.tx, ty: cam.ty }; }
      if (fingers.size === 0) swipe = null;
    };
    addEventListener("pointerup", lift);
    addEventListener("pointercancel", lift);
    // Double-tap empty space to reset (phones do not always send dblclick).
    let lastTap = 0;
    stage.addEventListener("pointerup", e => {
      if (e.pointerType !== "touch" || dragged || e.target.closest(".tile")) return;
      const now = performance.now();
      if (now - lastTap < 320) { cam.tz = 1; cam.tx = cam.ty = 0; lastTap = 0; } else lastTap = now;
    });
  }

  /* ---------- hover-zoom: rest the mouse on an image -> the cloud zooms in on it; move -> zoom back out ----------
     SITE.hoverZoom in config.js: { delay: ms, fill: share of the screen the image fills }, false = off. */
  const dwellCfg = S.hoverZoom === false || editMode || reduceMotion ? null
    : { delay: 1000, fill: 0.6, max: 8, ...(S.hoverZoom || {}) };
  const dwell = { timer: 0, active: false, saved: null, x: 0, y: 0 };
  function dwellOff() { clearTimeout(dwell.timer); dwell.active = false; dwell.saved = null; }
  function dwellArm() {
    clearTimeout(dwell.timer);
    if (!dwellCfg || !hovered || dwell.active) return;
    const t = hovered;
    dwell.x = mouse.x; dwell.y = mouse.y;
    dwell.timer = setTimeout(() => dwellStart(t), dwellCfg.delay);
  }
  function dwellStart(t) {
    if (hovered !== t || stage.classList.contains("dragging") || document.body.classList.contains("leaving")) return;
    const W = innerWidth, H = innerHeight;
    const r = t.el.getBoundingClientRect();
    const onScreen = Math.max(r.width / W, r.height / H) || 0.01;
    const nz = Math.min(dwellCfg.max, Math.max(cam.tz, cam.tz * dwellCfg.fill / onScreen));
    dwell.saved = { tz: cam.tz, tx: cam.tx, ty: cam.ty };
    dwell.active = true;
    // Put the image in the middle of the screen at the new zoom.
    cam.tz = nz; cam.tx = -(t.x - W / 2) * nz; cam.ty = -(t.y - H / 2) * nz;
    label.classList.remove("show");
    // The cloud uses small thumbnails; load the full image so the zoomed one stays sharp.
    const img = t.el.firstChild;
    if (!t.sharp && img.getAttribute("src") !== t.full) {
      t.sharp = true;
      const pre = new Image();
      pre.onload = () => { img.src = t.full; };
      pre.src = t.full;
    }
  }
  function dwellEnd() {
    const s = dwell.saved;
    dwellOff();
    if (s) { cam.tz = s.tz; cam.tx = s.tx; cam.ty = s.ty; }
    // Hover whatever is under the cursor now.
    const el = document.elementFromPoint(mouse.x, mouse.y)?.closest(".tile");
    setHover(tiles.find(o => o.el === el) || null);
  }
  if (dwellCfg) {
    addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      const moved = Math.hypot(e.clientX - dwell.x, e.clientY - dwell.y);
      if (dwell.active) { if (moved > 6) dwellEnd(); }
      else if (moved > 2) dwellArm();
    }, { passive: true });
    stage.addEventListener("pointerover", () => !dwell.active && dwellArm());
    addEventListener("wheel", dwellOff, { passive: true });       // the visitor takes over the zoom
    stage.addEventListener("pointerdown", () => { if (!dwell.active) clearTimeout(dwell.timer); });
  }

  /* ---------- animation loop ---------- */
  const drift = reduceMotion ? 0 : (S.drift ?? 6);
  const par = reduceMotion ? 0 : (S.parallax ?? 36);

  // SITE.airy in config.js (false = every image fully solid). Off in edit mode so every image is easy to see.
  const airy = S.airy && !editMode ? { min: 0.35, breathe: 0.25, spotlight: 260, ...S.airy } : null;
  addEventListener("pointermove", () => (mouse.seen = true), { once: true });

  /* ---------- phone tilt (gyroscope), like the NUTEMPEROR spheres ----------
     Tilting the phone shifts the cloud in layers (near images move more) and leans every image.
     The "neutral" angle slowly follows how the phone is held, so it reacts to movement, not posture.
     SITE.tilt in config.js: { strength, lean } or false = off. */
  const tiltCfg = S.tilt === false || reduceMotion ? null : { strength: 1.6, lean: 14, ...(S.tilt || {}) };
  const tilt = { active: false, b: 0, g: 0, b0: null, g0: null, x: 0, y: 0, sx: 0, sy: 0 };
  window.CLOUD_TILT = tilt; // the ant background can follow it too
  if (tiltCfg && window.DeviceOrientationEvent) {
    const onOrientation = e => {
      if (e.beta == null || e.gamma == null) return;
      let b = e.beta, g = e.gamma;
      const ang = screen.orientation?.angle ?? window.orientation ?? 0;
      if (ang === 90) [b, g] = [-g, b]; else if (ang === -90 || ang === 270) [b, g] = [g, -b];
      if (tilt.b0 === null) { tilt.b0 = b; tilt.g0 = g; }
      tilt.b = b; tilt.g = g; tilt.active = true;
    };
    const D = DeviceOrientationEvent;
    if (typeof D.requestPermission === "function") {
      // iPhone: motion access can only be asked for inside a tap, so ask on the first touch.
      addEventListener("touchend", () => {
        D.requestPermission().then(r => { if (r === "granted") addEventListener("deviceorientation", onOrientation); }).catch(() => {});
      }, { once: true });
    } else addEventListener("deviceorientation", onOrientation); // Android: no prompt needed
  }
  let lastNow = 0;

  function frame(now) {
    const time = now / 1000;
    const W = innerWidth, H = innerHeight;
    mouse.sx += ((mouse.x / W - 0.5) - mouse.sx) * 0.06;
    mouse.sy += ((mouse.y / H - 0.5) - mouse.sy) * 0.06;
    const dt = Math.min(0.1, (now - (lastNow || now)) / 1000); lastNow = now;
    if (tilt.active) {
      const k = 1 - Math.exp(-dt / 3.5);                         // neutral drifts toward the current pose
      tilt.b0 += (tilt.b - tilt.b0) * k; tilt.g0 += (tilt.g - tilt.g0) * k;
      tilt.x = Math.max(-1, Math.min(1, (tilt.g - tilt.g0) / 22)); // left / right
      tilt.y = Math.max(-1, Math.min(1, (tilt.b - tilt.b0) / 22)); // forward / back
      tilt.sx += (tilt.x - tilt.sx) * 0.1; tilt.sy += (tilt.y - tilt.sy) * 0.1;
    }
    const tsx = tilt.active ? tilt.sx * tiltCfg.strength * 0.5 : 0;
    const tsy = tilt.active ? tilt.sy * tiltCfg.strength * 0.5 : 0;

    cam.z += (cam.tz - cam.z) * 0.14;
    cam.x += (cam.tx - cam.x) * 0.14;
    cam.y += (cam.ty - cam.y) * 0.14;
    // Resize images (instead of scaling them) so they stay sharp when zoomed in.
    // While zooming, images are only scaled (cheap: the graphics card does it); once the zoom
    // settles and the fingers lift, they are resized once so they are sharp again.
    const settled = !cam.touching && Math.abs(cam.z - cam.tz) < 0.003;
    if (cam.drawnZ <= 0 || (settled && Math.abs(cam.z - cam.drawnZ) > 0.002)) {
      cam.drawnZ = cam.z;
      for (const t of tiles) t.el.style.width = (t.size * cam.z).toFixed(1) + "px";
    }

    for (const t of tiles) {
      const born = now >= t.bornAt;
      if (born && !t.el.classList.contains("in")) t.el.classList.add("in");

      let x = t.bx + Math.sin(time * t.speed + t.phase) * drift - (mouse.sx + tsx) * par * (t.depth + 0.3);
      let y = t.by + Math.cos(time * t.speed * 0.8 + t.phase) * drift - (mouse.sy + tsy) * par * (t.depth + 0.3);

      // Neighbours make room around the hovered image.
      if (hovered && hovered !== t) {
        const dx = x - hovered.x, dy = y - hovered.y, d = Math.hypot(dx, dy) || 1;
        const R = hovered.size * 1.5 + t.size * 0.5;
        if (d < R) { const f = (1 - d / R) ** 2 * hovered.size * 0.45; x += dx / d * f; y += dy / d * f; }
      }

      const k = born ? 0.075 : 0;
      t.x += (x - t.x) * k;
      t.y += (y - t.y) * k;

      const isOut = filter && t.p.category !== filter;
      const targetS = !born ? 0.2 : t === hovered ? 1.22 : isOut ? 0.7 : 1;
      t.s += (targetS - t.s) * 0.1;

      // Screen position after zoom / pan.
      const sx = (t.x - W / 2) * cam.z + W / 2 + cam.x;
      const sy = (t.y - H / 2) * cam.z + H / 2 + cam.y;
      const zs = cam.z / cam.drawnZ; // extra scale until the images are resized

      // 3D tilt toward the cursor on the hovered image.
      let trx = 0, try_ = 0;
      if (t === hovered && !reduceMotion && !dwell.active) {
        const w = t.size * cam.z, h = t.el.offsetHeight || w;
        trx = Math.max(-1, Math.min(1, (mouse.y - sy) / (h / 2))) * -10;
        try_ = Math.max(-1, Math.min(1, (mouse.x - sx) / (w / 2))) * 10;
      }
      if (tilt.active) {                                          // every image leans with the phone
        const v = (0.8 + 0.2 * Math.sin(t.phase)) * tiltCfg.lean;  // each answers a little differently
        trx += -tilt.sy * v; try_ += tilt.sx * v;
      }
      t.rx += (trx - t.rx) * 0.12;
      t.ry += (try_ - t.ry) * 0.12;

      // Lighter cloud: far images are fainter, each one slowly breathes, and the area around the cursor clears up.
      if (airy) {
        let a = t.weightNow > 1 ? 1 : airy.min + (1 - airy.min) * t.depth;
        a *= 1 - airy.breathe * (0.5 + 0.5 * Math.sin(time * t.speed * 0.9 + t.phase * 3));
        if (mouse.seen && airy.spotlight > 0) {
          const near = Math.max(0, 1 - Math.hypot(mouse.x - sx, mouse.y - sy) / airy.spotlight);
          a += (1 - a) * near * near * (3 - 2 * near);
        }
        if (Math.abs(a - (t.a ?? -1)) > (phone ? 0.04 : 0.01)) { t.a = a; t.el.style.setProperty("--a", a.toFixed(2)); }
      }

      t.el.style.transform =
        `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) ` +
        `perspective(800px) rotateX(${t.rx.toFixed(2)}deg) rotateY(${t.ry.toFixed(2)}deg) rotate(${t.rot}deg) scale(${(t.s * zs).toFixed(3)})`;
      if (t === hovered) t.el.style.zIndex = 500;
      else if (t.el.style.zIndex === "500") t.el.style.zIndex = 10 + Math.round(t.depth * 50);
    }
    requestAnimationFrame(frame);
  }

  // Wait for fonts (needed for text shapes), but never more than 1.5 s on a slow connection.
  const fontsReady = Promise.race([document.fonts?.ready || Promise.resolve(), new Promise(r => setTimeout(r, 1500))]);
  fontsReady.then(() => layout(shapeSpec, true)).then(() => requestAnimationFrame(frame))
    .catch(err => console.error("Cloud layout failed:", err));
})();
