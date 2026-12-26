# Finanzas Monitor — backend scaffold

Este directorio prepara el backend sin cambiar el funcionamiento actual de GitHub Pages.

## Servicios previstos
- Cloudflare Worker: API privada.
- Cloudflare D1: activos, cotizaciones, snapshots y reglas.
- Cron: comprobación periódica de mercado en horario de sesión.
- Web Push (VAPID) y Resend: pendientes de configuración.

## Estado
Este es un andamiaje inicial, no un servicio desplegado. El endpoint /health identifica el servicio como scaffold. No se consultan cotizaciones ni se envían notificaciones todavía.

## Configuración posterior
1. Crear Worker y base D1 en la cuenta Cloudflare.
2. Reemplazar database_id en wrangler.toml y ejecutar wrangler d1 execute finanzas-monitor --file=backend/schema.sql.
3. Configurar APP_TOKEN como secret; nunca incluirlo en el frontend.
4. Configurar claves del proveedor de datos, VAPID y Resend como secrets.
5. Configurar correo destinatario desde una pantalla de ajustes y verificar su titularidad.
6. Desplegar el Worker y probar /health antes de conectar la PWA.

## Seguridad
El token de ejemplo debe ser sustituido por autenticación individual antes de almacenar datos personales. El origen permitido se limita a GitHub Pages. No almacenar credenciales bancarias ni de brokers.

## Datos de mercado
No se ha seleccionado un proveedor definitivo. Verificar cobertura de XBOG, símbolos, retrasos, límites y licencias de visualización/redistribución antes de activar consultas.
