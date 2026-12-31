# Escape rooms de logopedia

Web estática para usar en sesión con una tablet. No necesita base de datos ni instalación.

## Archivos

- `index.html`: página.
- `estilos.css`: diseño. Los colores están al principio.
- `motor.js`: biblioteca, turnos, partidas guardadas y pantallas.
- `aventuras.js`: textos, ejercicios y salas (versión A).
- `aventuras-b.js`: ejercicios, finales y palabras de la versión B.
- `aventuras-2.js`: El submarino dormido, La casa del árbol, El tren de medianoche y El teatro vacío, con sus dos versiones y sus candados.
- `misiones.js`: misiones largas de cada prueba, textos con preguntas y listas de palabras.
- `retos.js`: series de ejercicios al azar y retos de candado (palabras, preguntas y mensajes).
- `faro.js`: dibujos y pruebas de «El faro apagado» y palabras por sonido.
- `iconos/`: iconos en PNG. La lista de nombres está en `iconos/LEEME.txt`.

## Publicar en GitHub Pages

1. Crea un repositorio público y sube todo el contenido de esta carpeta, con `index.html` en la raíz.
2. En **Settings → Pages**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. Espera un par de minutos y abre la dirección que aparece ahí.

## Instalar en la tablet

- **Android (Chrome):** abre la web y pulsa «Instalar en la tablet». Si no aparece, menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».
- **iPad (Safari):** botón Compartir → «Añadir a pantalla de inicio».

Ábrela una vez con internet antes de usarla sin conexión. Los iconos de `iconos/` se guardan la primera vez que se ven.

- `sw.js` y `manifest.webmanifest`: hacen que funcione como app. `app/`: su icono.

## Privacidad

No se guardan nombres ni datos en internet. Las partidas quedan solo en el navegador de la tablet.
