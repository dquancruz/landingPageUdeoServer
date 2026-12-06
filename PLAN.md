# Plan: Landing page del Servidor UdeO

> Pega este archivo en la raíz de un repo vacío y dile a Claude Code:
> **"Lee PLAN-landing-servidor-udeo.md y ejecútalo fase por fase. Al terminar cada fase, muéstrame el resultado antes de seguir."**

---

## 0. Contexto (para Claude Code)

Proyecto universitario de 4to año de Ingeniería en la **Universidad de Occidente (UdeO Montesquieu)**, Guatemala. El equipo montó una infraestructura de servidores **físicos** (nada virtualizado):

- **UDEOServer** — Windows Server 2019 con Active Directory (controlador de dominio, DNS).
- **Ubuntu Server** — corre un sistema ya desarrollado en **Docker**. Esta landing page se va a servir desde aquí.
- **Clientes unidos al dominio** — máquinas Ubuntu, Windows y Debian.

La landing es la "cara" del servidor: lo que ves al entrar por el navegador a la IP o dominio del Ubuntu Server. Debe verse como parte de la universidad y llevar un distintivo del curso.

**Objetivo:** una página estática, rápida, que funcione **sin internet** (red de laboratorio), servida con Nginx en un contenedor Docker.

---

## 1. Identidad visual (tomada de universidaddeoccidente.org)

- **Nombre:** Universidad de Occidente — "UdeO Montesquieu"
- **Lema:** "Eleva tu nivel profesional"
- **Frase institucional:** "Educar es promover la filosofía de la libertad en todos los campos de la vida humana" — Manuel F. Ayau Cordón
- **Logos oficiales** (descargarlos a `assets/img/`, NO enlazarlos en caliente):
  - Oscuro: `https://universidaddeoccidente.org/wp-content/uploads/2024/11/202411-Logo-Dark-Header-MTQ.png`
  - Blanco: `https://universidaddeoccidente.org/wp-content/uploads/2024/11/202411-Logo-Blanco-Header-MTQ.png`
- **Colores:** extraerlos tú mismo.
  1. Descarga el CSS de la página principal (`curl -s https://universidaddeoccidente.org/ | grep -o 'href="[^"]*\.css[^"]*"'`) y busca los colores de marca (variables del tema Impeka, botones, header).
  2. Verifica con el logo (ej. `python3 -c` con Pillow para sacar los colores dominantes).
  3. Define las variables CSS `--udeo-primary`, `--udeo-secondary`, `--udeo-accent`, `--udeo-dark`, `--udeo-light` y **muéstrame la paleta antes de seguir**.
- **Contacto (footer):** 17 Av. 52-54 zona 12, Interior Condominio Altos de la Colina · Tel. 2231-0303 · infoudeo@montesquieu.edu.gt
- **Redes:** facebook.com/udeomontesquieu · instagram.com/udeomontesquieu · tiktok.com/@udeomontesquieu

---

## 2. El distintivo del curso

Un badge/sello visible en el hero (y versión pequeña en el header o footer):

```
4to Año · Ingeniería 2026
Análisis de Redes 2  ·  Sistemas Operativos y Servidores 2
```

Requisitos:
- Estilo "insignia": píldora o sello circular con borde, colores de la UdeO, ícono de servidor/red (SVG inline, sin librerías externas).
- Las dos materias como dos chips separados debajo del texto principal.
- Legible en móvil (se apila en dos líneas).
- Hacerlo como componente reutilizable (`.badge-curso`) para poder usarlo en otras páginas del proyecto.

---

## 3. Stack y restricciones

- **HTML + CSS + JS vanilla.** Sin frameworks, sin paso de build, sin CDN.
- Fuentes **auto-hospedadas** en `assets/fonts/` (descargar una sans moderna tipo Inter o Montserrat en `.woff2`) — la red del laboratorio puede no tener salida a internet.
- Íconos como SVG inline.
- Responsive (mobile-first), modo oscuro opcional vía `prefers-color-scheme`.
- Accesible: contraste AA, `alt` en imágenes, navegación con teclado.
- Peso total < 1 MB.

### Estructura de archivos

```
landing-udeo/
├── index.html
├── assets/
│   ├── css/styles.css
│   ├── js/main.js
│   ├── img/            (logos, favicon)
│   └── fonts/
├── nginx/default.conf
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 4. Secciones de la página

1. **Header** — logo UdeO (blanco sobre fondo oscuro o viceversa), nombre "Servidor UdeO", menú ancla: Inicio · Infraestructura · Servicios · Equipo.
2. **Hero** — título tipo "Infraestructura de Servidores UdeO", subtítulo con el lema, **el distintivo del curso**, y botón "Ver infraestructura". Fondo con gradiente de los colores de la UdeO y un patrón sutil de red/nodos (SVG o CSS).
3. **Infraestructura** — tarjetas por servidor:
   - UDEOServer · Windows Server 2019 · Active Directory / DNS
   - Ubuntu Server · Docker · aloja el sistema del proyecto y esta página
   - Clientes del dominio · Ubuntu · Windows · Debian
   - Incluir un **diagrama de topología** en SVG (router → servidor → switch → clientes), simple y limpio.
4. **Servicios** — lista de lo que corre (AD, DNS, contenedores Docker, sistema web). Cada uno con un indicador de estado.
   - Versión 1: estados estáticos definidos en `main.js` (un array fácil de editar).
   - Versión 2 (opcional): `main.js` hace `fetch` a `/status.json`, que un script/cron en el servidor actualiza.
5. **Datos del servidor** — hostname, IP, SO, uptime. Placeholders editables en `main.js` (`SERVER_INFO = {...}`).
6. **Equipo** — tarjetas con nombre y rol de cada integrante (placeholders: "Integrante 1", etc.). Catedrático(s) del curso.
7. **Frase** — la cita de Ayau Cordón, estilo bloque destacado.
8. **Footer** — logo, dirección, contacto, redes, distintivo pequeño, "© 2026 Universidad de Occidente — Proyecto académico".

---

## 5. Despliegue en el Ubuntu Server

**Dockerfile**
```dockerfile
FROM nginx:alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
```

**docker-compose.yml**: servicio `landing`, puerto `80:80` (o `8080:80` si el 80 ya lo usa el sistema del proyecto), `restart: unless-stopped`.

**nginx/default.conf**: gzip activo, cache para `/assets/`, `try_files $uri /index.html`, headers básicos de seguridad (`X-Content-Type-Options`, `X-Frame-Options`).

**Opcional:** registrar en el DNS de UDEOServer un registro A (ej. `servidor.<dominio>` → IP del Ubuntu) para entrar por nombre desde los clientes del dominio. Documentarlo en el README, no automatizarlo.

---

## 6. Fases de ejecución

| Fase | Qué hace Claude Code | Checkpoint |
|---|---|---|
| 1 | Descargar logos, extraer paleta, elegir fuente | Mostrar paleta y logos |
| 2 | `index.html` + `styles.css` con todas las secciones y el distintivo | Abrir local (`python3 -m http.server`) y revisar |
| 3 | `main.js`: menú móvil, scroll suave, datos editables, estados | Probar en móvil (DevTools) |
| 4 | Dockerfile, compose, nginx | `docker compose up -d` y `curl -I localhost` |
| 5 | README con: cómo editar datos, cómo desplegar, cómo actualizar | Revisión final |

---

## 7. Criterios de "terminado"

- [ ] Se reconoce como de la UdeO (logo, colores, lema).
- [ ] El distintivo "4to Año Ingeniería 2026 — Análisis de Redes 2 · Sistemas Operativos y Servidores 2" se ve claro en el hero.
- [ ] Funciona sin internet (cero requests externos — verificar en la pestaña Network).
- [ ] Se ve bien en móvil y desktop.
- [ ] Levanta con un solo `docker compose up -d` en el Ubuntu Server.
- [ ] Datos del servidor, servicios y equipo se editan en un solo lugar (`main.js`).