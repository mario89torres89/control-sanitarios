# Control de Sanitarios - Innova Schools 🚺🚹

Sistema sincronizado en tiempo real para la gestión y monitoreo de salidas al sanitario, diseñado para escalar a nivel institucional.

## 🚀 Características Principales

- **Sincronización Total:** Utiliza Firebase Realtime Database para actualizar el estado de los baños instantáneamente en todos los dispositivos conectados.
- **Escalabilidad Multi-Aula:** Soporta múltiples grupos (1A hasta 3D) mediante un selector de sala integrado. Cada salón tiene su propio historial y estado independiente.
- **Monitor en Vivo:** Panel interno y página dedicada (`monitor.html`) para visualizar quién está fuera del aula y cuánto tiempo lleva.
- **Master Monitor:** Dashboard global (`master-monitor.html`) para que prefectura o dirección vean el estado de todas las aulas simultáneamente.
- **Seguridad:** Registro mediante usuario/contraseña y un **Reset Maestro** (`ADMIN123`) para casos de emergencia o errores de registro.
- **Historial:** Registro detallado de todas las salidas con cálculo automático de duración.

## 🛠️ Estructura del Proyecto

- `index.html`: Aplicación principal para docentes. Incluye el selector de grupo.
- `monitor.html`: Vista simplificada y de alta visibilidad para proyectores o tablets en el aula.
- `master-monitor.html`: Dashboard institucional para monitoreo global de todas las salas.
- `script.js`: Lógica principal, conexión a Firebase y gestión de estados.
- `monitor.js` & `master-monitor.js`: Controladores específicos para las vistas de monitoreo.
- `style.css`: Estilos visuales basados en la identidad de Innova Schools.

## 📖 Instrucciones de Uso

### Para Docentes
1. Abra la URL principal de la aplicación.
2. Seleccione su **Grado y Grupo** de los 12 botones disponibles.
3. Para registrar una salida: Ingrese el nombre del alumno y una contraseña temporal.
4. Para registrar el regreso: El alumno debe ingresar sus mismos datos.
   - *Nota:* Si el alumno olvida su contraseña, use el botón **Reset Maestro** e ingrese la clave `ADMIN123`.

### Para Monitoreo de Aula
- Abra `monitor.html?room=TU_SALA` (ejemplo: `monitor.html?room=3A`) en una pantalla secundaria para que los alumnos vean el cronómetro en vivo.

### Para Dirección / Prefectura
- Abra `master-monitor.html` para ver una cuadrícula en tiempo real con todos los alumnos que están fuera de sus respectivos salones en toda la escuela.

## 🌐 Despliegue en GitHub Pages

1. Suba todos los archivos a un repositorio público en GitHub.
2. En **Settings > Pages**, active la rama `main`.
3. **Importante:** Agregue el dominio de su GitHub Pages en la sección "Authorized Domains" de su consola de Firebase (Authentication > Settings).

---
*Desarrollado para la optimización del control escolar en Innova Schools.*
