/* Shared by every page: colours from config.js, site name, and the Works / About links. */
(() => {
  const S = window.SITE || {};
  Object.entries(S.theme || {}).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
  const brand = document.getElementById("brand");
  if (brand) brand.textContent = S.name || "";
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".pagenav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === here));
})();
