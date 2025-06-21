'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase/client';

export default function DashboardPage() {
  return <div className="text-center mt-32 text-3xl font-bold">¡Dashboard funcionando!</div>;
}
