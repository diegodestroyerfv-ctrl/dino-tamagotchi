# Dino Tamagotchi – actualización de niveles y evoluciones

Esta versión se sube reemplazando archivos en la raíz del repositorio. No hay que subir carpetas.

## Archivos que debes reemplazar en GitHub
- `index.html`
- `game.js`
- `style.css`
- `service-worker.js`

Conserva `manifest.json` y los demás archivos que ya tienes.

## Progresión
- Cada nivel requiere 100 XP.
- Entrenamiento completado: +25 XP.
- Muslo de oso negro: +6 XP.
- Dinocroquetas: +4 XP.
- Acariciar: +2 XP.
- Normal: evoluciona en niveles 12 y 24.
- Raro: evoluciona en niveles 16 y 28.
- Épico: evoluciona en niveles 20 y 40.
- La rareza se conserva durante toda la línea evolutiva.

Los 30 sprites de las 10 especies y sus 3 etapas siguen incorporados dentro de `game.js`, así que no necesitas subir carpetas de imágenes.

## Publicación
GitHub Pages ya está configurado para `main` y `/(root)`. Después de reemplazar los cuatro archivos, espera a que Pages publique y recarga el juego. Si el teléfono muestra la versión anterior, cierra la pestaña y vuelve a abrirla; el service worker tiene una caché nueva.
