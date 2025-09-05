import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(
  request: NextRequest,
  context: { params: { activityId: string } }
) {
  const { params } = context;
  const activityId = params.activityId;
  const cookieStore = await cookies();
  const supabase = createRouteHandlerClient({ cookies: cookieStore });
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session)
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const body = await request.json();
  const {
    fecha,
    cantidad_ejecutada,
    personal_utilizado,
    materiales_utilizados,
    observaciones,
  } = body;

  if (!fecha || !cantidad_ejecutada) {
    return NextResponse.json(
      { error: 'Faltan campos obligatorios' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('activity_progress')
    .insert([
      {
        activity_id: activityId,
        fecha,
        cantidad_ejecutada,
        personal_utilizado,
        materiales_utilizados,
        observaciones,
      },
    ])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
