# Landing del Servidor UdeO

Página estática (HTML + CSS + JS vanilla) para la infraestructura de servidores del proyecto de
4to año de Ingeniería — Universidad de Occidente (UdeO Montesquieu).
Funciona **sin internet**: fuentes, íconos e imágenes son locales; no hay CDN ni requests externos
(los enlaces a redes sociales sí necesitan internet al abrirlos).

Se publica con **IIS** en **UDEOServer** (Windows Server 2019).

```
├── index.html
├── assets/ (css/, js/main.js, img/, fonts/)
└── web.config              ← configuración de IIS
```

> **Despliegue no probado** en un IIS real: solo se había validado que el XML de `web.config` esté bien formado.

**Diseño:** basado en [udeo.edu.gt](https://udeo.edu.gt/) (colores, tipografía Jost, logo, fotografías y textos
institucionales), usados porque la Universidad pidió la página para alojarla en su servidor.
Las imágenes son copias locales en `assets/img/`.

---

## 1. Editar los datos (`SITE_DATA`)

Todo lo editable está en un solo objeto al inicio de `assets/js/main.js`:

```js
const SITE_DATA = {
  server:   { hostname: "UDEOServer", ip: "192.168.1.10", os: "Windows Server 2019" },
  clients:  [ "Windows 10", "Windows 11", "Ubuntu", "Debian", "macOS" ],
  services: [ { name: "DNS", desc: "Resolución de nombres del dominio", status: "ok" }, ... ],
  team:     [ { name: "Nombre completo", carnet: "0000000000", role: "Carrera" }, ... ],
  teachers: [ { name: "Ing. Israel Vasquez", role: "Análisis de Redes 2 · Sistemas Operativos y Servidores 2" } ],
};
```

- `status` de cada servicio: `"ok"` (Activo), `"warn"` (Degradado) o `"down"` (Caído).
- Se pueden agregar o quitar integrantes y servicios; las tarjetas se generan solas.
- Los datos reales del servidor (IP) hay que escribirlos a mano; la IP actual es de ejemplo.
- `index.html` tiene una copia de respaldo de estos datos (para cuando no hay JavaScript); conviene actualizarla también.
- Después de editar, copiar los archivos cambiados a la carpeta del sitio (sección 2).

## 2. Despliegue con IIS (UDEOServer)

1. **Instalar el rol.** Administrador del servidor → *Agregar roles y características* → **Servidor web (IIS)**.
   Basta con los servicios por defecto (Contenido estático, Documento predeterminado, Compresión de contenido estático).
   O en PowerShell (como administrador): `Install-WindowsFeature Web-Server, Web-Stat-Compression -IncludeManagementTools`.
2. **Carpeta.** Copiar `index.html`, `assets\` y `web.config` a, por ejemplo, `C:\inetpub\landing-udeo\`.
3. **Permisos.** El grupo `IIS_IUSRS` necesita lectura:
   `icacls C:\inetpub\landing-udeo /grant "IIS_IUSRS:(OI)(CI)RX"`
4. **Sitio.** Administrador de IIS → *Sitios* → *Agregar sitio web*: nombre `landing-udeo`, ruta física la
   carpeta anterior, enlace HTTP en el puerto 80. Si el *Default Web Site* ya ocupa el 80, detenerlo o usar otro puerto.
5. **Firewall.** Si se usa un puerto distinto del 80, abrirlo en el Firewall de Windows.
6. **Verificar:** abrir `http://<IP-del-servidor>/` desde un cliente y comprobar que la fuente carga
   (pestaña Network: `jost-latin-wght-normal.woff2` con tipo `font/woff2`).

Sobre `web.config`:
- Antes de cada `<mimeMap>` hay un `<remove>` de la misma extensión (`.woff2`, `.webp`, `.svg`, `.json`). Sin él, IIS responde
  **error 500.19** si el tipo ya estaba definido a nivel de servidor.
- `.woff2` se sirve como `font/woff2`. Se añade `index.html` como documento predeterminado, caché de 7 días para
  los estáticos (excepto `index.html` y `status.json`), compresión estática y cabeceras de seguridad.
- Si IIS responde 500.19 con otro código de detalle (p. ej. `0x80070021`), la sección `system.webServer` está
  bloqueada en el servidor: *Editor de configuración* → desbloquear `system.webServer/staticContent`.

## 3. Activar `status.json` (versión 2, opcional)

Permite cambiar el estado de los servicios y los datos del servidor **sin tocar el código**.

1. En `assets/js/main.js`, cambiar `const STATUS_URL = null;` por `const STATUS_URL = "status.json";`.
2. Crear `status.json` junto a `index.html`. Solo se sobrescriben los campos que incluya:
   ```json
   {
     "server":   { "ip": "192.168.1.10" },
     "services": [ { "name": "DNS", "status": "down" }, { "name": "Servidor web (IIS)", "status": "warn" } ]
   }
   ```
   Los servicios se identifican por `name` (igual que en `SITE_DATA`).
3. Para actualizarlo automáticamente hace falta un script (p. ej. PowerShell con el Programador de tareas),
   que todavía no existe.

Mientras `STATUS_URL` sea `null`, la página no pide ese archivo (evita un 404 en la consola).

## 4. Registrar un nombre en el DNS (opcional)

Para entrar por nombre (p. ej. `servidor.udeo.local`) desde los clientes del dominio. No está automatizado.
Sustituir `udeo.local` por el nombre real de la zona y la IP por la de UDEOServer.

En **UDEOServer** (PowerShell como administrador):
```powershell
Add-DnsServerResourceRecordA -ZoneName "udeo.local" -Name "servidor" -IPv4Address "192.168.1.10"
```
O con la consola gráfica: *Administrador DNS* → zona de búsqueda directa → clic derecho → *Host nuevo (A)*.

Verificar desde un cliente unido al dominio: `nslookup servidor.udeo.local` y abrir `http://servidor.udeo.local/`.
Si la landing usa un puerto distinto del 80, añadirlo a la URL.
