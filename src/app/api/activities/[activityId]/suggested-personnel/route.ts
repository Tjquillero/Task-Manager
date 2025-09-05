import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(
  request: NextRequest,
  { params }: { params: { activityId: string } }
) {
  const supabase = createRouteHandlerClient({ cookies });
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session)
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const { data: actividad } = await supabase
    .from('project_activities')
    .select('total_quantity, expected_performance, frequency')
    .eq('id', params.activityId)
    .single();

  if (!actividad)
    return NextResponse.json(
      { error: 'Actividad no encontrada' },
      { status: 404 }
    );

  const { total_quantity, expected_performance, frequency } = actividad;
  if (!total_quantity || !expected_performance || !frequency) {
    return NextResponse.json(
      { error: 'Datos insuficientes para sugerir personal' },
      { status: 400 }
    );
  }

  const jornales = total_quantity / (expected_performance * frequency);

  return NextResponse.json({ jornales: Math.ceil(jornales) });
}
