import { createClient } from '@supabase/supabase-js';

// 1. Obtén las credenciales desde tus variables de entorno
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!; // URL de tu proyecto Supabase
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!; // Tu clave anónima

// 2. Crea y exporta el cliente Supabase
const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
