/* Shared by every page: colours from config.js, site name, and the Works / About links. */
(() => {
  const S = window.SITE || {};
  Object.entries(S.theme || {}).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
  // The homepage can have its own background colour (theme.homeBg).
  if (S.theme?.homeBg && document.body.classList.contains("home")) document.documentElement.style.setProperty("--bg", S.theme.homeBg);
  // Address of a project's own page: "<slug>.html" (written by build.py), or its outside link.
  window.projectUrl = p => p.link || `${encodeURIComponent(p.slug || p.id)}.html`;
  const brand = document.getElementById("brand");
  if (brand) brand.textContent = S.name || "";
  // Footer: the copyright year is always the current year.
  document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".pagenav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === here));
})();
