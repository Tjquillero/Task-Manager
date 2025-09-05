# Configuración del Sistema de Dependencias

## Resumen

Se ha implementado un sistema completo de dependencias entre tareas que permite:

- **Crear dependencias** entre tareas del mismo proyecto
- **Visualizar dependencias** en el Gantt chart con líneas rojas
- **Gestionar dependencias** desde la interfaz de usuario
- **Validar dependencias** para evitar circulares y duplicadas

## Archivos Modificados

### 1. Base de Datos

- **`src/lib/supabase/database.types.ts`**: Añadida tabla `task_dependencies`
- **`create_task_dependencies_table.sql`**: Script SQL para crear la tabla

### 2. Funciones de Backend

- **`src/lib/supabase/tasks.ts`**: Funciones mejoradas para manejar dependencias
  - `addDependency()`: Añadir dependencia con validaciones
  - `removeDependency()`: Eliminar dependencia
  - `getTaskDependencies()`: Obtener dependencias de una tarea
  - `getDependentTasks()`: Obtener tareas que dependen de otra
  - `loadTaskDependencies()`: Cargar todas las dependencias del proyecto

### 3. Componentes de Frontend

- **`src/components/gantt/DependencyControls.tsx`**: Componente mejorado para gestionar dependencias
- **`src/app/dashboard/projects/[projectId]/components/CustomGantt/CustomGantt.tsx`**: Integración completa

## Configuración en Supabase

### Paso 1: Crear la Tabla

Ejecuta el script SQL en el SQL Editor de Supabase:

```sql
-- Copia y pega el contenido de create_task_dependencies_table.sql
```

### Paso 2: Verificar Políticas RLS

Las políticas RLS se crean automáticamente con el script, pero verifica que estén activas:

1. Ve a **Authentication > Policies** en Supabase
2. Busca la tabla `task_dependencies`
3. Verifica que las 4 políticas estén creadas y activas

### Paso 3: Probar el Sistema

1. Ve a un proyecto en tu aplicación
2. Navega a la pestaña **Gantt**
3. Selecciona una tarea en el panel izquierdo
4. Usa los controles de dependencias para añadir/eliminar dependencias
5. Las dependencias se mostrarán como líneas rojas en el Gantt

## Características del Sistema

### ✅ Validaciones Implementadas

- **Dependencias duplicadas**: No se pueden crear dependencias repetidas
- **Dependencias circulares**: Se detectan y previenen automáticamente
- **Mismo proyecto**: Solo se permiten dependencias entre tareas del mismo proyecto
- **Tareas existentes**: Se verifica que ambas tareas existan

### 🎨 Visualización

- **Líneas rojas**: Las dependencias se muestran como líneas rojas en el Gantt
- **Flechas**: Indican la dirección de la dependencia (de la tarea dependiente a la requerida)
- **Interfaz intuitiva**: Controles fáciles de usar para gestionar dependencias

### 🔄 Sincronización

- **Tiempo real**: Los cambios se reflejan inmediatamente
- **Persistencia**: Las dependencias se guardan en la base de datos
- **Recarga automática**: El Gantt se actualiza al añadir/eliminar dependencias

## Uso del Sistema

### Añadir Dependencia

1. Selecciona una tarea en el panel izquierdo del Gantt
2. En los controles de dependencias, selecciona la tarea de la cual depende
3. Haz clic en "Añadir Dependencia"
4. La dependencia aparecerá como una línea roja en el Gantt

### Eliminar Dependencia

1. Selecciona la tarea que tiene dependencias
2. En la lista de dependencias actuales, haz clic en "Eliminar"
3. La dependencia se eliminará y la línea roja desaparecerá

### Ver Dependencias

- Las dependencias se muestran automáticamente en el Gantt
- Puedes ver todas las dependencias de una tarea en los controles
- El sistema previene dependencias circulares automáticamente

## Solución de Problemas

### Error: "Esta dependencia ya existe"

- La dependencia ya está creada entre esas dos tareas
- No se pueden crear dependencias duplicadas

### Error: "No se puede crear una dependencia circular"

- Estás intentando crear una dependencia que formaría un ciclo
- El sistema detecta esto automáticamente

### Error: "Las tareas deben pertenecer al mismo proyecto"

- Solo se permiten dependencias entre tareas del mismo proyecto
- Verifica que ambas tareas pertenezcan al proyecto actual

### Las dependencias no se muestran en el Gantt

1. Verifica que la tabla `task_dependencies` esté creada en Supabase
2. Asegúrate de que las políticas RLS estén activas
3. Revisa la consola del navegador para errores
4. Verifica que las tareas tengan fechas válidas

## Próximas Mejoras

- [ ] **Tipos de dependencias**: Finish-to-start, Start-to-start, etc.
- [ ] **Validación de fechas**: Verificar que las fechas sean coherentes
- [ ] **Dependencias múltiples**: Permitir dependencias de múltiples tareas
- [ ] **Notificaciones**: Alertas cuando se bloqueen tareas por dependencias
- [ ] **Reportes**: Análisis de dependencias y rutas críticas
