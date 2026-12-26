# Finanzas — backend

Backend privado de la PWA Finanzas.

## Componentes
- Cloudflare Worker: API privada.
- Cloudflare D1: activos, cotizaciones, snapshots y reglas.
- GitHub Pages: interfaz web estática.

## Estado actual
- El Worker puede verificar la conexión con D1 mediante `/health`.
- `/api/session/check` exige el secreto `APP_TOKEN`.
- Los endpoints personales requieren autorización Bearer.
- No se consultan cotizaciones ni se envían notificaciones todavía.
- No conectar credenciales bancarias ni de brokers.

## Despliegue
El Worker se despliega desde la carpeta `backend`, que contiene `wrangler.toml` y `src/worker.js`. El binding D1 usa el nombre `finance-monitor` y el ID de la base creada en Cloudflare.

## Configurar acceso privado
1. En la pestaña **Conexión** de la PWA, genera una clave aleatoria y cópiala.
2. En Cloudflare, abre el Worker **finanzas-monitor**.
3. Ve a **Settings → Variables and Secrets**.
4. Añade un secreto de tipo texto con nombre exacto `APP_TOKEN`.
5. Pega la clave generada y guarda. Cloudflare actualizará el Worker.
6. Regresa a la PWA, pega la misma clave si hace falta y pulsa **Probar conexión**.

La clave tiene 256 bits de entropía. La interfaz la mantiene en `sessionStorage`, no en el respaldo financiero ni en el repositorio. No la compartas. Si se reemplaza el secreto en Cloudflare, genera y registra la nueva clave en la PWA.

## Seguridad y límites
- `APP_TOKEN` debe existir únicamente como secreto de Cloudflare; nunca se incluye en GitHub ni en el código cliente.
- El token actual es una credencial de acceso de uso personal compartida entre la interfaz y el Worker, no un sistema multiusuario con cuentas individuales.
- La aplicación solo autoriza el origen GitHub Pages configurado en `ALLOWED_ORIGIN`.
- El endpoint `/health` es público y solo expone estado técnico; los endpoints personales exigen Bearer.
- Para una futura versión multiusuario se debe migrar a autenticación individual, sesiones revocables y aislamiento por usuario.

## Datos de mercado y notificaciones
No hay proveedor seleccionado. Antes de activar consultas, verificar cobertura de XBOG, símbolos, retrasos, límites y licencia de visualización/redistribución. Web Push y correo requieren configuración adicional. El cron no consulta precios hasta configurar un proveedor autorizado.
