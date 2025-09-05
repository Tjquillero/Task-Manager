import { Database } from '@/lib/supabase/database.types';

export type DbTask = Database['public']['Tables']['tasks']['Row'];

export interface AppTask extends DbTask {
  // Propiedades adicionales para la UI
  grupo?: string;
  title?: string;
}
