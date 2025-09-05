import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/supabase/client';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

/**
 * API endpoint para obtener las tareas de un proyecto
 * GET /api/projects/:projectId/tasks
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { projectId: string } }
) {
  try {
    // Log request details for debugging
    console.log('Tasks API Request:', {
      projectId: params.projectId,
      url: request.url,
      method: request.method,
    });

    // Obtener el cliente de Supabase con autenticación
    const supabaseAuth = createRouteHandlerClient({ cookies });

    // Verificar autenticación
    const {
      data: { session },
      error: sessionError,
    } = await supabaseAuth.auth.getSession();

    if (sessionError) {
      console.error('Error de autenticación:', sessionError);
      return NextResponse.json(
        { error: `Error de autenticación: ${sessionError.message}` },
        { status: 401 }
      );
    }

    if (!session) {
      return NextResponse.json(
        { error: 'No autorizado - Sesión no encontrada' },
        { status: 401 }
      );
    }

    // Validar el ID del proyecto
    if (!params.projectId || params.projectId === 'undefined') {
      return NextResponse.json(
        { error: 'ID de proyecto no válido' },
        { status: 400 }
      );
    }

    // Verificar la estructura de la base de datos
    console.log('Verificando estructura de la base de datos...');
    try {
      // Verificar si la tabla 'tareas' existe
      const { error: tableError } = await supabase
        .from('tareas')
        .select('id')
        .limit(1);

      if (tableError) {
        console.error('Error al verificar la tabla tasks:', tableError);
        return NextResponse.json(
          {
            error: `Error de estructura de base de datos: ${tableError.message}`,
            details: tableError.details,
            code: tableError.code,
          },
          { status: 500 }
        );
      }

      console.log('Tabla tasks verificada correctamente');

      // Verificar permisos RLS
      console.log('Verificando permisos RLS...');
      const { error: rlsError } = await supabase
        .from('tareas')
        .select('count()')
        .eq('actividad_id', params.projectId);

      if (rlsError) {
        console.error('Error al verificar permisos RLS:', rlsError);
        return NextResponse.json(
          {
            error: `Error de permisos RLS: ${rlsError.message}`,
            details: rlsError.details,
            code: rlsError.code,
          },
          { status: 500 }
        );
      }

      console.log('Permisos RLS verificados correctamente');

      // Obtener las tareas del proyecto con manejo de errores mejorado
      console.log(`Consultando tareas para el proyecto ${params.projectId}...`);
      const { data, error } = await supabase
        .from('tareas')
        .select(
          'id, titulo, descripcion, estado, asignado_a, creado_por, fecha_inicio, fecha_limite, fecha_fin, creado_en, actualizado_en, actividad_id'
        )
        .eq('actividad_id', params.projectId)
        .order('fecha_inicio', { ascending: true });

      if (error) {
        console.error('Error al obtener tareas de Supabase:', error);
        return NextResponse.json(
          {
            error: `Error al obtener tareas: ${error.message}`,
            details: error.details,
            code: error.code,
          },
          { status: 500 }
        );
      }

      // Log success for debugging
      console.log(
        `Tareas obtenidas con éxito: ${data?.length || 0} tareas encontradas`
      );

      return NextResponse.json({ data: data || [] });
    } catch (dbError) {
      console.error('Error en la consulta a la base de datos:', dbError);
      return NextResponse.json(
        {
          error: 'Error en la consulta a la base de datos',
          details: String(dbError),
        },
        { status: 500 }
      );
    }
  } catch (error) {
    // Capturar y registrar cualquier error no manejado
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Error no manejado en el endpoint de tareas:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor', details: errorMessage },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { projectId: string } }
) {
  try {
    const supabaseAuth = createRouteHandlerClient({ cookies });
    const {
      data: { session },
    } = await supabaseAuth.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!params.projectId || params.projectId === 'undefined') {
      return NextResponse.json(
        { error: 'ID de proyecto no válido' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      titulo,
      descripcion,
      estado,
      asignado_a,
      creado_por,
      fecha_inicio,
      fecha_limite,
      fecha_fin,
      actividad_id,
    } = body;

    if (!titulo || !actividad_id) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios: titulo y actividad_id' },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAuth
      .from('tareas')
      .insert([
        {
          titulo,
          descripcion,
          estado: estado ?? 'pendiente',
          asignado_a,
          creado_por,
          fecha_inicio,
          fecha_limite,
          fecha_fin,
          actividad_id,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error al crear la tarea:', error);
      return NextResponse.json(
        {
          error: `Error al crear la tarea: ${error.message}`,
          details: error.details,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Error no manejado en POST /tasks:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor', details: errorMessage },
      { status: 500 }
    );
  }
}
