import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(
  request: NextRequest,
  context: { params: { activityId: string } }
) {
  const params = await context.params;
  const activityId = params.activityId;
  const supabase = createRouteHandlerClient({ cookies });
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session)
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  // Obtener avance
  const { data: avances, error: errorAvance } = await supabase
    .from('activity_progress')
    .select('cantidad_ejecutada, fecha')
    .eq('activity_id', activityId);

  if (errorAvance) {
    return NextResponse.json({ error: errorAvance.message }, { status: 500 });
  }

  const total =
    avances?.reduce((sum, row) => sum + Number(row.cantidad_ejecutada), 0) || 0;
  const dias = new Set(avances?.map((row) => row.fecha)).size || 1;
  const real = total / dias;

  // Obtener esperado
  const { data: actividad } = await supabase
    .from('project_activities')
    .select('expected_performance')
    .eq('id', activityId)
    .single();

  const esperado = actividad?.expected_performance ?? 0;

  return NextResponse.json({
    esperado,
    real,
    diferencia: real - esperado,
  });
}
