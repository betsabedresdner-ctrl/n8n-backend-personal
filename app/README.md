# Mi Gym - App de seguimiento personal

App web sencilla y bonita para registrar hábitos diarios, medidas corporales, fotos de progreso y rutinas de gimnasio.

Pensada para usarse en el móvil, con botones grandes y sin registro. **Todo se guarda solo en tu teléfono**, nadie más ve tus datos.

## Funciones

- **Inicio**: saludo personalizado, progreso del mes, racha de días y frase motivadora.
- **Mis días**: marca cada día los hábitos que has cumplido (gym, pasos, sueño, agua, alimentación, movilidad) y añade los tuyos. Incluye calendario visual del mes.
- **Mis rutinas**: crea entrenamientos con ejercicios (series, reps, peso, RPE, notas) y registra cada sesión para ir viendo cómo subes el peso.
- **Mi progreso**: registra medidas (peso, cintura, cadera, brazo, muslo) con gráfica de evolución, y guarda fotos antes/después.
- **Mis objetivos**: metas semanales y mensuales con checks.
- **Funciona sin internet** (PWA instalable en el móvil).

## Cómo usarla

### Opción 1 — Abrir directamente
1. Abre `index.html` en cualquier navegador moderno (Chrome, Safari, Firefox).

### Opción 2 — Servirla en local (recomendado para PWA)
```bash
# Desde la carpeta app/
python3 -m http.server 8080
# o con Node:
npx serve .
```
Luego abre `http://localhost:8080` en el navegador.

### Opción 3 — Instalarla en el móvil (como una app)
1. Subir la carpeta `app/` a cualquier hosting estático (GitHub Pages, Netlify, Vercel).
2. Abrirla en el móvil en Chrome (Android) o Safari (iPhone).
3. Menú → "Añadir a pantalla de inicio".
4. Listo: aparece como app en el móvil y funciona sin internet.

## Privacidad

Todos los datos (hábitos, medidas, fotos, rutinas) se guardan **únicamente en tu navegador** usando `localStorage`. No se envían a ningún servidor.

Puedes exportar tus datos como archivo JSON desde el botón de perfil, y borrarlos cuando quieras.

## Estructura

```
app/
├── index.html
├── manifest.webmanifest
├── sw.js              (service worker para funcionar offline)
├── css/styles.css
├── icons/icon.svg
└── js/
    ├── storage.js     (persistencia)
    ├── ui.js          (modal, toasts)
    ├── habits.js      (hábitos diarios + calendario)
    ├── progress.js    (medidas + fotos)
    ├── routines.js    (rutinas y sesiones)
    ├── goals.js       (objetivos)
    └── app.js         (orquestación, dashboard, navegación)
```

Sin dependencias: HTML + CSS + JS puro.
