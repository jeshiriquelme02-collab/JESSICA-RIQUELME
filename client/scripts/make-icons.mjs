// Genera los íconos y las pantallas de inicio de la app (tiendas y PWA).
// Uso: npm run icons   (corre esto y después capacitor-assets generate)
//
// El ícono de la app (el que se ve en el celular y en las tiendas) es la frutillita con anteojos
// de sol caminando, sobre el rosa del ropero. La pantalla de inicio lleva el nombre completo, y
// la pestaña del navegador conserva la "P" blanca sobre rojo. Los dibujos salen de
// resources/marca/ (guardados como imagen porque sharp no conoce la tipografía del sitio).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.join(import.meta.dirname, '..');
const RES = path.join(ROOT, 'resources');
const MARCA = path.join(RES, 'marca');
const PUB = path.join(ROOT, 'public', 'icons');
fs.mkdirSync(PUB, { recursive: true });

const CREAM = '#f7f5f0';
const DARK = '#0f0e0c';
const RED = '#d61f26';
const PINK = '#fbe9e3';
const TIENDA = path.join(ROOT, '..', 'tienda', 'google-play');

// Un lienzo cuadrado de color `bg` (o transparente) con `art` centrado. `scale` es qué parte
// del alto (letra) o del ancho (nombre) ocupa. `radius` redondea las esquinas (0 a 0.5).
async function compose(out, size, art, { bg = null, scale, by = 'height', radius = 0 }) {
  const side = Math.round(size * scale);
  const piece = await sharp(path.join(MARCA, art))
    .resize(by === 'height' ? { height: side } : { width: side })
    .toBuffer();
  let img = sharp({
    create: { width: size, height: size, channels: 4, background: bg || { r: 0, g: 0, b: 0, alpha: 0 } },
  }).composite([{ input: piece, gravity: 'centre' }]);
  if (radius) {
    const r = Math.round(size * radius);
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}"/></svg>`);
    img = sharp(await img.png().toBuffer()).composite([{ input: mask, blend: 'dest-in' }]);
  }
  await img.png().toFile(out);
}

const P = 'p-blanca.png';
const F = 'frutillita.png';
await Promise.all([
  // Para @capacitor/assets. En Android el celular recorta el ícono (círculo, cuadrado redondeado…):
  // por eso en icon-foreground el dibujo va más chico, dentro de la zona que nunca se recorta.
  compose(path.join(RES, 'icon-only.png'), 1024, F, { bg: PINK, scale: 0.8 }),
  compose(path.join(RES, 'icon-foreground.png'), 1024, F, { scale: 0.5 }),
  compose(path.join(RES, 'icon-background.png'), 1024, F, { bg: PINK, scale: 0.001 }),
  compose(path.join(RES, 'splash.png'), 2732, 'nombre-negro.png', { bg: CREAM, scale: 0.24, by: 'width' }),
  compose(path.join(RES, 'splash-dark.png'), 2732, 'nombre-claro.png', { bg: DARK, scale: 0.24, by: 'width' }),
  // Para la PWA y el navegador
  compose(path.join(PUB, 'icon-192.png'), 192, F, { bg: PINK, scale: 0.8 }),
  compose(path.join(PUB, 'icon-512.png'), 512, F, { bg: PINK, scale: 0.8 }),
  compose(path.join(PUB, 'maskable-512.png'), 512, F, { bg: PINK, scale: 0.58 }),
  compose(path.join(PUB, 'apple-touch-icon.png'), 180, F, { bg: PINK, scale: 0.8 }),
  compose(path.join(PUB, 'favicon.png'), 96, P, { bg: RED, scale: 0.6, radius: 0.22 }),
  // Para la ficha de Google Play
  compose(path.join(TIENDA, 'icono-512x512.png'), 512, F, { bg: PINK, scale: 0.8 }),
]);

console.log('Íconos generados en resources/, public/icons/ y tienda/google-play/');
