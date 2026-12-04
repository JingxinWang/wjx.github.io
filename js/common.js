/* Shared by every page: colours from config.js, site name, and the Works / About links. */
(() => {
  const S = window.SITE || {};
  Object.entries(S.theme || {}).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
  // The homepage can have its own background colour (theme.homeBg).
  if (S.theme?.homeBg && document.body.classList.contains("home")) document.documentElement.style.setProperty("--bg", S.theme.homeBg);
  const brand = document.getElementById("brand");
  if (brand) brand.textContent = S.name || "";
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".pagenav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === here));
})();
