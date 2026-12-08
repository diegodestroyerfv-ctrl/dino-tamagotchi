DINO TAMAGOTCHI — ACTUALIZACIÓN DINO ARCADE v6

Incluye tres minijuegos táctiles:
1) DINO 21: blackjack contra un rival IA. Pedir carta / plantarse, As 1 u 11, figuras 10. Premios por victoria o empate.
2) Caza del Meteorito: carrera de 3 carriles, 12 tramos, obstáculos, meteoritos y 3 vidas.
3) Entrenamiento Relámpago: memoriza una secuencia de luces en una cuadrícula 3x3 y repítela exactamente durante 3 rondas.

INSTALACIÓN EN GITHUB DESDE ANDROID
1. Descomprime este ZIP.
2. Abre tu repositorio de GitHub y elige Add file > Upload files.
3. Sube estos archivos a la raíz del repositorio y reemplaza los existentes cuando GitHub lo indique:
   - index.html
   - style.css
   - service-worker.js
   - arcade.js (archivo nuevo)
4. game.js y manifest.json vienen incluidos para que tengas el paquete completo. No es necesario reemplazar game.js si no quieres; el paquete lo conserva igual que la versión gráfica v5.
5. Pulsa Commit changes.
6. Espera a que GitHub Pages termine la publicación y abre el sitio con ?v=6 al final para evitar la caché anterior.

Los meteoritos, récords y recompensas se guardan en la misma partida local (dinoTamagotchiSave). No uses Reiniciar partida si quieres conservar tu mascota.

No se requiere crear carpetas ni instalar motores gráficos. Los sprites existentes siguen integrados dentro de game.js.
