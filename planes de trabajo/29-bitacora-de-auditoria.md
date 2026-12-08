# Plan de trabajo — Bitácora de auditoría

- **Origen:** Requerimiento interno (separado del Plan 21 — Roles y permisos transversales)
- **Estado:** Por implementar
- **Prioridad:** Media-Alta
- **Destino sugerido en Pandora:**
  - Backend: `pandora-nest/src/modules/audit/` (consulta unificada de eventos de auditoría existentes y nuevos).
  - Frontend: `src/views/AuditoriaPage.vue`, ruta `/admin/auditoria`, enlace en `PanelPage.vue`.

## 1. Descripción

Módulo dedicado para consultar la bitácora de acciones sensibles en la institución: qué usuario ejecutó la operación, con qué rol, fecha/hora, entidad afectada y detalle del cambio.

## 2. Alcance

1. **Eventos ya registrados en Pandora:**
   - Unificar los registros de auditoría que ya existen en módulos como `period-reports` (`AuditLog` / eventos de generación, desbloqueo, cambios de estado de matrícula, etc.) y extenderlos a módulos críticos (usuarios, permisos, notas, asistencia, datos de la institución, elecciones).
2. **Filtros y exportación:**
   - Filtrar por rango de fechas, usuario, rol, módulo/acción y entidad.
   - Exportar reporte en CSV/Excel para dirección y coordinación.
3. **Control de acceso (Plan 21):**
   - Acceso exclusivo para `admin` y `director` (rector), y opcionalmente `coordinator` en modo solo lectura según configuración institucional.

## 3. Criterios de aceptación

- Toda operación sensible queda registrada con actor, rol, marca temporal y detalle.
- La vista cumple diseño `qz-`, temas light/dark y diseño responsivo móvil (~360 px).
