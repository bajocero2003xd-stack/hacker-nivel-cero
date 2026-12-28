# Hacker: Nivel Cero

Juego web instalable (PWA). Sin servidor propio, sin cuentas y sin dependencias. Todo el hacking es ficticio.

## Jugar en el Mac
    python3 -m http.server 8123
y abre http://localhost:8123

## Instalar en el iPhone
1. Sube esta carpeta a un alojamiento con HTTPS (GitHub Pages, Netlify, Cloudflare Pages…).
2. Abre la dirección en Safari → Compartir → Añadir a pantalla de inicio.

## Ampliar
- Misiones: `js/data/missions.js` · Casos: `js/data/cases.js` · Servidores: `js/data/hosts.js`
- Historia: `js/data/story.js` · Tienda: `js/data/items.js` · Logros: `js/data/achievements.js`
- Al publicar cambios, sube el número de `V` en `sw.js`. Si añades archivos JS, inclúyelos en `FILES`.

## Pruebas
    node tests/engine.mjs    # 60 partidas simuladas hasta el final
    node tests/games.mjs     # todos los retos generados tienen solución
