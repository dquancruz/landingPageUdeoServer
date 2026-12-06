/* ==========================================================
   Landing Servidor UdeO — main.js
   ----------------------------------------------------------
   TODO lo editable vive en SITE_DATA (abajo). No hace falta
   tocar el HTML ni el resto del archivo.
   ========================================================== */

const SITE_DATA = {
  // --- Datos del servidor (sección "Datos del servidor") ---
  server: {
    hostname: "UDEOServer",
    ip: "192.168.1.10",
    os: "Windows Server 2019",
    remoto: "VPN Tailscale",
    puertos: "80 (landing) · 8080 (gestor de tareas)",
  },

  // --- Servicios ---
  // status: "ok" (Activo) | "warn" (Degradado) | "down" (Caído)
  services: [
    { name: "Active Directory",         desc: "Dominio y autenticación centralizada",     status: "ok" },
    { name: "DNS",                      desc: "Resolución de nombres del dominio",        status: "ok" },
    { name: "Servidor web (IIS)",       desc: "Landing page de UdeO · puerto 80",          status: "ok" },
    { name: "Gestor de red",            desc: "UDEOServer administra la red del laboratorio", status: "ok" },
    { name: "Gestor de tareas",         desc: "Aplicación desarrollada por el equipo · puerto 8080", status: "ok" },
  ],

  // --- Clientes del dominio (tarjeta y franja de estadísticas) ---
  clients: ["Windows 10", "Windows 11", "Ubuntu", "Debian", "macOS"],

  // --- Equipo ---
  team: [
    { name: "Daniel Enrique Quán Cruz",       carnet: "2304002008", role: "Ingeniería en Sistemas", photo: "assets/img/team/daniel-quan.jpg" },
    { name: "Daniel Alexander Oliva Estrada", carnet: "2304002037", role: "Ingeniería en Sistemas", photo: "assets/img/team/alexander.jpg" },
    { name: "Luis Enrique Matóm de Páz",      carnet: "2304002044", role: "Ingeniería en Sistemas", photo: "assets/img/team/matom.jpg" },
    { name: "Michael Zain de León Garrido",   carnet: "2304002021", role: "Ingeniería en Sistemas", photo: "assets/img/team/michael.jpg" },
    { name: "Daniel Alejandro Paz Sotoj",     carnet: "2104004017", role: "Ingeniería Electrónica", photo: "assets/img/team/daniel-paz.jpg" },
    { name: "Jerson Enrique Chiyal Chiroy",   carnet: "2304002011", role: "Ingeniería en Sistemas", photo: "assets/img/team/jerson.jpg" },
    { name: "Fredy Adalberto Roche Sierra",   carnet: "2304004026", role: "Ingeniería Electrónica", photo: "assets/img/team/fredy.jpg" },
    { name: "Randolfo Antonio Alemán Melgar", carnet: "2304004025", role: "Ingeniería Electrónica", photo: "assets/img/team/randolfo.jpg" },
    { name: "Heysson Oswaldo Garzo Pérez",    carnet: "2204003002", role: "Ingeniería en Telecomunicaciones", photo: "assets/img/team/heysson.jpg" },
    { name: "Ronald Denilson Escalante Melgar", carnet: "2304002043", role: "Ingeniería en Sistemas", photo: "assets/img/team/ronald.jpg" },
  ],
  teachers: [
    { name: "Ing. Israel Vasquez", role: "Análisis de Redes 2 · Sistemas Operativos y Servidores 2" },
  ],
};

// Opcional (versión 2): si existe este archivo en el servidor, sus valores
// reemplazan a SITE_DATA. Formato: { "server": {...}, "services": [{"name":"DNS","status":"down"}] }
// null = desactivado (por defecto, para no generar un 404 en consola).
// Para activarlo: crear status.json en la raíz y poner aquí "status.json".
const STATUS_URL = null;

/* ---------------------------------------------------------- */

const STATUS_LABEL = { ok: "Activo", warn: "Degradado", down: "Caído" };
const STATUS_CLASS = { ok: "", warn: "status--warn", down: "status--down" };

// Crea un elemento; el texto se inserta con textContent (nunca innerHTML).
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderServices(list) {
  const ul = document.getElementById("service-list");
  if (!ul) return;
  ul.replaceChildren(...list.map((s) => {
    const li = el("li", "service");
    const body = el("div", "service-body");
    body.append(el("div", "service-name", s.name), el("div", "service-desc", s.desc || ""));
    const state = STATUS_LABEL[s.status] ? s.status : "ok";
    li.append(body, el("span", ("status " + STATUS_CLASS[state]).trim(), STATUS_LABEL[state]));
    return li;
  }));
}

function renderServerInfo(info) {
  const dl = document.getElementById("server-info");
  if (!dl) return;
  const rows = [
    ["Hostname", info.hostname],
    ["Dirección IP", info.ip],
    ["Sistema operativo", info.os],
    ["Acceso remoto", info.remoto],
    ["Puertos", info.puertos],
  ];
  dl.replaceChildren(...rows.map(([label, value]) => {
    const item = el("div", "info-item");
    item.append(el("dt", "", label), el("dd", "", value || "—"));
    return item;
  }));
}

function renderPeople(containerId, people, useInitial) {
  const box = document.getElementById(containerId);
  if (!box) return;
  box.replaceChildren(...people.map((p, i) => {
    const card = el("article", "card team-card");
    const avatar = el("div", "avatar");
    if (p.photo) {
      // foto del integrante (alt vacío: el nombre ya aparece justo debajo)
      const img = el("img");
      img.src = p.photo; img.alt = ""; img.width = 240; img.height = 240; img.loading = "lazy";
      avatar.append(img);
    } else {
      avatar.textContent = useInitial ? (p.name.trim()[0] || "?").toUpperCase() : String(i + 1);
    }
    avatar.setAttribute("aria-hidden", "true");
    card.append(avatar, el("h3", "", p.name), el("p", "", p.role));
    if (p.carnet) card.append(el("p", "", "Carnet " + p.carnet));
    return card;
  }));
}

function renderClients(list) {
  const ul = document.getElementById("client-list");
  if (ul) ul.replaceChildren(...list.map((name) => el("li", "", name)));
}

// Franja de estadísticas: "activos" = servicios con status "ok" (un status desconocido se muestra como Activo).
function renderStats(data) {
  const values = {
    "stat-services": data.services.filter((s) => s.status !== "warn" && s.status !== "down").length,
    "stat-clients": data.clients.length,
    "stat-team": data.team.length,
  };
  Object.entries(values).forEach(([id, n]) => {
    const node = document.getElementById(id);
    if (node) node.textContent = String(n);
  });
}

function renderAll(data) {
  renderClients(data.clients);
  renderStats(data);
  renderServices(data.services);
  renderServerInfo(data.server);
  renderPeople("team-list", data.team, true);
  renderPeople("teacher-list", data.teachers, true);
}

/* ---------- Menú móvil ---------- */
function initMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("menu");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 820px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
}

/* ---------- Enlace activo según la sección visible ---------- */
function initScrollSpy() {
  const links = [...document.querySelectorAll(".site-nav a[href^='#']")];
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.remove("is-active"));
      const a = map.get(en.target.id);
      if (a) { a.classList.add("is-active"); a.setAttribute("aria-current", "true"); }
      links.filter((l) => l !== a).forEach((l) => l.removeAttribute("aria-current"));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* ---------- status.json opcional ---------- */
async function loadStatus() {
  if (!STATUS_URL) return SITE_DATA;
  try {
    const res = await fetch(STATUS_URL, { cache: "no-store" });
    if (!res.ok) return SITE_DATA; // sin archivo: se usan los datos estáticos
    const remote = await res.json();
    return {
      ...SITE_DATA,
      server: { ...SITE_DATA.server, ...(remote.server || {}) },
      services: Array.isArray(remote.services)
        ? SITE_DATA.services.map((s) => ({ ...s, ...(remote.services.find((r) => r.name === s.name) || {}) }))
        : SITE_DATA.services,
    };
  } catch (_) {
    return SITE_DATA;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderAll(SITE_DATA);   // render inmediato con datos estáticos
  initMenu();
  initScrollSpy();
  if (STATUS_URL) loadStatus().then(renderAll);
});
