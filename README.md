# Reparto de horario — Sala de profesores

Página web estática (sin dependencias de build) para repartir asignaturas entre 8 profesores arrastrando fichas.

## Archivos

```
index.html    estructura de la página (HTML)
styles.css    todos los estilos visuales (CSS)
app.js        toda la lógica: estado, render, drag&drop, guardado (JavaScript)
README.md     este archivo
```

Los tres archivos deben subirse **juntos, en la misma carpeta**, ya que `index.html` los enlaza por ruta relativa (`<link href="styles.css">` y `<script src="app.js">`).

## Cómo funciona

- **Tablón (banco)**: arriba hay una zona con las asignaturas que aún no están asignadas. Puedes añadir nuevas con el formulario (nombre + horas/semana) o eliminarlas con la `×` que aparece al pasar el ratón.
- **8 columnas**: una por profesor/a. El nombre de cada columna es editable haciendo clic en el texto de la pestaña superior.
- **Arrastrar y soltar**: arrastra cualquier ficha entre el tablón y cualquier columna, o de una columna a otra.
- **Total por columna**: al pie de cada columna se suma automáticamente las horas semanales de las asignaturas colocadas en ella.
- **Guardado automático**: todo se guarda en `localStorage` del navegador, así que al recargar la página se mantiene el estado. El botón "Vaciar todo" borra los datos guardados y vuelve al estado inicial.

No requiere servidor ni base de datos: son archivos estáticos planos.

## Desplegar en GitHub Pages

1. Crea un repositorio nuevo en GitHub (o usa uno existente).
2. Sube **los tres archivos** (`index.html`, `styles.css`, `app.js`) a la raíz del repositorio (o a una carpeta `docs/`, según prefieras), manteniéndolos en la misma carpeta entre sí.
3. Ve a **Settings → Pages** en el repositorio.
4. En "Source", selecciona la rama (normalmente `main`) y la carpeta (`/ (root)` o `/docs`).
5. Guarda. GitHub te dará una URL del tipo `https://tu-usuario.github.io/tu-repo/` en uno o dos minutos.

### Por línea de comandos

```bash
git init
git add index.html styles.css app.js
git commit -m "Primera versión: reparto de horario"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git push -u origin main
```

Luego activa Pages desde la configuración del repositorio como en el paso 3 anterior.

## Notas técnicas

- Sin frameworks: HTML + CSS + JavaScript vanilla, separados en `index.html`, `styles.css` y `app.js`.
- Tipografías cargadas desde Google Fonts (Space Grotesk, Archivo, Permanent Marker) — requiere conexión a internet para verse con las fuentes correctas; si no hay conexión, cae a fuentes del sistema.
- El estado se guarda bajo la clave `reparto-horario-v1` en `localStorage`. Si quieres reiniciar manualmente desde la consola del navegador: `localStorage.removeItem('reparto-horario-v1')`.
- Los datos viven solo en el navegador donde se usa la página; no hay backend ni sincronización entre dispositivos.
# horarios
