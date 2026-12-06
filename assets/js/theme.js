/* Tema claro / oscuro. Se carga en <head> (sin defer) para evitar un destello al abrir.
   Sin elección guardada se sigue el tema del sistema; sin JavaScript se ve el tema claro. */
(() => {
  const KEY = "udeo-theme";
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (_) { /* almacenamiento bloqueado */ }
  if (saved !== "light" && saved !== "dark") saved = null;

  let button = null;
  const apply = (theme) => {
    root.dataset.theme = theme;
    if (!button) return;
    const label = theme === "dark" ? "Cambiar a colores claros" : "Cambiar a colores oscuros";
    button.setAttribute("aria-label", label);
    button.title = label;
  };
  apply(saved || (system.matches ? "dark" : "light"));

  system.addEventListener("change", (e) => { if (!saved) apply(e.matches ? "dark" : "light"); });

  document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector(".theme-toggle");
    if (!button) return;
    button.hidden = false;
    apply(root.dataset.theme);
    button.addEventListener("click", () => {
      saved = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(KEY, saved); } catch (_) { /* solo dura esta visita */ }
      apply(saved);
    });
  });
})();
