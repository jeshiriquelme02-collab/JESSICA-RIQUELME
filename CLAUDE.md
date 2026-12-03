@HEBERGEMENT.md

## Proyecto

PasalO: marketplace de segunda mano para Paraguay, sin comisión. Producción en https://pasalo.kazflow.com (servidor de Briac).

- `client/`: React 19 + Vite. `npm run build` en la raíz compila a `dist/`.
- `server/`: Express 5, SQLite (libsql) y fotos en disco procesadas con sharp. Arranca con `npm start`.
- `client/android` y `client/ios`: app nativa con Capacitor; le pide todo a `PRODUCTION_URL` (`client/src/api.js`).
- Publicar: `npm run publicar` (ver `scripts/publicar.mjs` y la sección 4 de HEBERGEMENT.md).
- Probar: `npm run probar` arranca una copia temporal del servidor con datos de ejemplo y comprueba lo principal (entrar, publicar con foto, mensajes, permisos). `npm run publicar` la corre sola antes de enviar.
- `.github/workflows/app-movil.yml`: GitHub compila la app (APK de prueba Android, AAB firmado si hay keystore en los Secrets, chequeo iOS). Ver STORES.md.
- Emulador de Android en esta PC: SDK y Java 21 en `D:/Android`, teléfono virtual `PasalO`. Cómo abrirlo e instalar la app: sección "Probar en un celular virtual" de STORES.md.
