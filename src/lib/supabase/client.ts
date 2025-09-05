// src/lib/supabase/client.ts
'use client';

import { createPagesBrowserClient } from '@supabase/auth-helpers-nextjs';
import type { Database } from './database.types';

export const supabase = createPagesBrowserClient<Database>();
export default supabase;
