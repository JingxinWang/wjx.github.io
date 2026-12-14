/* Project page: reads ?id=... and builds the page from window.PROJECTS in js/config.js */
(() => {
  const S = window.SITE || {};
  const P = window.PROJECTS || [];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  Object.entries(S.theme || {}).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
  document.getElementById("brand").textContent = S.name || "";

  // Each project has its own page (<slug>.html, made by build.py) that sets PROJECT_ID.
  // The old address project.html?id=... still works: it forwards to the new page.
  const id = window.PROJECT_ID || new URLSearchParams(location.search).get("id");
  const projectUrl = window.projectUrl || (p => p.link || `${p.slug || p.id}.html`);
  const i = P.findIndex(p => p.id === id);
  const el = document.getElementById("proj");
  // Arriving from a click in the cloud: start on the same full-screen image, then dissolve it into the page.
  let enter = null;
  try {
    enter = JSON.parse(sessionStorage.getItem("zoom-enter") || "null");
    sessionStorage.removeItem("zoom-enter");
  } catch (e) {}
  // Coming from the cloud: the page itself zooms in from slightly smaller while it fades in.
  if (enter && Date.now() - enter.at < 4000) document.body.classList.add("zoom-in");
  const show = () => requestAnimationFrame(() => document.body.classList.add("ready"));

  if (i < 0) {
    el.innerHTML = `<p class="notfound">Project not found. <a href="index.html">Back to all work →</a></p>`;
    return show();
  }

  const p = P[i];
  const next = P[(i + 1) % P.length];
  if (!window.PROJECT_ID) {
    if (/^https?:$/.test(location.protocol)) return location.replace(projectUrl(p) + location.hash);
    document.title = `${p.title} — ${S.name || ""}`;
  }
  const alt = esc(`${p.title} by ${(S.seo || {}).person || S.name || ""}`);

  const paragraphs = String(p.description || "").split(/\n\s*\n/).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join("");
  const credits = (p.credits || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  const gallery = (p.images || []).filter(src => src !== p.cover);

  // .mp4 files play like GIFs (muted loop); everything else is an image.
  // Images with a caption use it in their alt text (same rule as build.py).
  const altOf = cap => { const c = String(cap || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); return c ? `${esc(c)} — ${alt}` : alt; };
  const media = (src, cap) => /\.(mp4|webm)$/i.test(src)
    ? `<video src="${esc(src)}" poster="${esc(src.replace(/\.(mp4|webm)$/i, "-poster.jpg"))}" autoplay muted loop playsinline preload="metadata"></video>`
    : `<img src="${esc(src)}" alt="${altOf(cap)}" loading="lazy">`;

  // Content blocks. The html inside them is written by you (config.js / content.js), so it is trusted.
  const block = b => {
    switch (b.type) {
      case "text": return `<div${b.id ? ` id="${esc(b.id)}"` : ""} class="b-text${b.align === "center" ? " center" : ""}${b.size === "small" ? " small" : ""}">${b.html || ""}</div>`;
      case "heading": return `<h2 class="b-heading">${b.html || ""}</h2>`;
      case "quote": return `<blockquote class="b-quote">${b.html || ""}</blockquote>`;
      case "pullquote": return `<blockquote class="b-pullquote">${b.html || ""}</blockquote>`;
      case "image": return `<figure class="b-image" style="${b.width ? `max-width:${+b.width}px` : ""}">${media(b.src, b.caption)}${b.caption ? `<figcaption>${b.caption}</figcaption>` : ""}</figure>`;
      case "images": return `<div class="b-row${b.crop === "square" ? " square" : ""}">${(b.items || []).map(s => `<div class="b-cell">${media(s)}</div>`).join("")}</div>`;
      // Grid like WordPress: { cols, square, items: [src | { src, caption, big }] }; big = 2 columns × 2 rows.
      case "grid": return `<div class="b-grid${b.square ? " square" : ""}" style="--cols:${+b.cols || 3}">${(b.items || []).map(it => {
        const o = typeof it === "string" ? { src: it } : it;
        return `<figure class="b-cell${o.big ? " big" : ""}">${media(o.src, o.caption)}${o.caption ? `<figcaption>${o.caption}</figcaption>` : ""}</figure>`;
      }).join("")}</div>`;
      case "slideshow": return `<div class="b-slides" data-i="0">
          <div class="b-slides-track">${(b.items || []).map(s => `<div class="b-slide">${media(s)}</div>`).join("")}</div>
          ${(b.items || []).length > 1 ? `<button class="b-prev" type="button" aria-label="Previous">←</button><button class="b-next" type="button" aria-label="Next">→</button>
          <div class="b-count">1 / ${b.items.length}</div>` : ""}
        </div>`;
      case "compare": return `<div class="b-compare" style="--pos:50%">
          ${media(b.after)}<div class="b-compare-before">${media(b.before)}</div>
          <input type="range" min="0" max="100" value="50" aria-label="Before / after"><span class="b-compare-handle"></span>
        </div>`;
      case "video": return `<figure class="b-videofig"><div class="b-video"><iframe src="${esc(b.src)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Video"></iframe></div>${b.caption ? `<figcaption>${b.caption}</figcaption>` : ""}</figure>`;
      // Instagram post shown in the page (Instagram's own embed; the link stays as a fallback if it can't load).
      case "instagram": return `<div class="b-insta"><blockquote class="instagram-media" data-instgrm-permalink="${esc(b.href)}?utm_source=ig_embed" data-instgrm-version="14"><a href="${esc(b.href)}" target="_blank" rel="noopener">View this post on Instagram →</a></blockquote></div>`;
      case "link": return `<p class="b-link"><a href="${esc(b.href)}" target="_blank" rel="noopener">${b.html || esc(b.href)}</a>${b.caption ? `<br><small>${b.caption}</small>` : ""}</p>`;
      case "divider": return `<hr class="b-divider">`;
      case "spacer": return `<div style="height:${Math.max(0, +b.height || 40) - 40}px"></div>`;
      case "columns": return `<div class="b-columns">${(b.cols || []).map(c =>
          `<div class="b-col" style="flex:${c.basis ? `${c.basis} 1 0%` : "1 1 0%"}">${(c.blocks || []).map(block).join("")}</div>`).join("")}</div>`;
      default: return "";
    }
  };
  const blockList = p.blocks || (window.PROJECT_BLOCKS || {})[p.id];
  const blocks = blockList ? `<div class="proj-body">${blockList.map(block).join("")}</div>` : "";

  el.innerHTML = `
    <div class="proj-head">
      <div>
        <h1 class="proj-title">${esc(p.title)}</h1>
        ${p.subtitle ? `<div class="proj-subtitle">${esc(p.subtitle)}</div>` : ""}
        <div class="proj-meta">${[p.category, p.year].filter(Boolean).map(esc).join(" · ")}</div>
      </div>
      <div class="proj-desc">
        ${paragraphs}
        ${credits ? `<dl class="proj-credits">${credits}</dl>` : ""}
      </div>
    </div>
    ${p.video ? `<div class="proj-video"><iframe src="${esc(p.video)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(p.title)}"></iframe></div>` : ""}
    ${blocks || `<div class="proj-gallery">
      ${gallery.map(src => `<img src="${esc(src)}" alt="${alt}" loading="lazy">`).join("")}
    </div>`}
    ${next && next !== p ? `<a class="proj-next" href="${esc(projectUrl(next))}"><small>Next project</small><span>${esc(next.title)} →</span></a>` : ""}
  `;

  // Landscape images span the full width of the gallery.
  el.querySelectorAll(".proj-gallery img").forEach(img => {
    const mark = () => img.naturalWidth > img.naturalHeight * 1.2 && img.classList.add("wide");
    img.complete ? mark() : img.addEventListener("load", mark);
  });

  if (el.querySelector(".instagram-media")) {
    if (window.instgrm) window.instgrm.Embeds.process();
    else { const s = document.createElement("script"); s.async = true; s.src = "https://www.instagram.com/embed.js"; document.body.appendChild(s); }
  }

  // Opened with #section in the URL: jump there once the content exists.
  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "instant" }), 50);
  }

  // Image rows: each item gets a width share equal to its aspect ratio, so the row has one even height.
  el.querySelectorAll(".b-row:not(.square) .b-cell").forEach(cell => {
    const m = cell.firstElementChild;
    const set = (w, h) => { if (w && h) cell.style.flex = `${(w / h).toFixed(4)} 1 0%`; };
    if (m.tagName === "VIDEO") {
      m.readyState >= 1 ? set(m.videoWidth, m.videoHeight) : m.addEventListener("loadedmetadata", () => set(m.videoWidth, m.videoHeight));
    } else {
      m.complete ? set(m.naturalWidth, m.naturalHeight) : m.addEventListener("load", () => set(m.naturalWidth, m.naturalHeight));
    }
  });

  // Slideshows: arrows, swipe, and keyboard arrows.
  el.querySelectorAll(".b-slides").forEach(box => {
    const track = box.querySelector(".b-slides-track"), n = track.children.length, count = box.querySelector(".b-count");
    const go = k => {
      const i = (k + n) % n;
      box.dataset.i = i;
      track.style.transform = `translateX(${-i * 100}%)`;
      if (count) count.textContent = `${i + 1} / ${n}`;
    };
    box.querySelector(".b-prev")?.addEventListener("click", () => go(+box.dataset.i - 1));
    box.querySelector(".b-next")?.addEventListener("click", () => go(+box.dataset.i + 1));
    let x0 = null;
    box.addEventListener("pointerdown", e => { x0 = e.clientX; });
    box.addEventListener("pointerup", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) go(+box.dataset.i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    box.tabIndex = 0;
    box.addEventListener("keydown", e => { if (e.key === "ArrowRight") go(+box.dataset.i + 1); if (e.key === "ArrowLeft") go(+box.dataset.i - 1); });
  });

  // Before / after slider.
  el.querySelectorAll(".b-compare input").forEach(r => r.addEventListener("input", () => r.parentElement.style.setProperty("--pos", r.value + "%")));

  show();
})();
