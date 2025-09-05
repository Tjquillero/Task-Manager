import { PostgrestError } from '@supabase/supabase-js';
import toast from 'react-hot-toast';

/**
 * Tipo para errores de Supabase con mensajes personalizados
 */
export type SupabaseErrorMapping = {
  [key: string]: string;
};

/**
 * Mapeo de códigos de error de Supabase a mensajes amigables
 */
export const SUPABASE_ERROR_MESSAGES: SupabaseErrorMapping = {
  '23505': 'Ya existe un registro con estos datos.',
  '23503': 'No se puede realizar esta operación porque hay registros relacionados.',
  '23514': 'Los datos no cumplen con las restricciones de validación.',
  '42P01': 'La tabla especificada no existe.',
  '42703': 'La columna especificada no existe.',
  'PGRST116': 'No se encontró ningún registro.',
  'auth-invalid-email': 'El correo electrónico no es válido.',
  'auth-invalid-credentials': 'Credenciales inválidas.',
  'auth-email-already-in-use': 'El correo electrónico ya está en uso.',
  'auth-weak-password': 'La contraseña es demasiado débil.',
  'auth-user-not-found': 'Usuario no encontrado.',
  'auth-requires-recent-login': 'Esta operación requiere un inicio de sesión reciente.',
};

/**
 * Función para obtener un mensaje de error amigable a partir de un error de Supabase
 * @param error Error de Supabase
 * @param defaultMessage Mensaje por defecto
 * @returns Mensaje de error amigable
 */
export function getSupabaseErrorMessage(
  error: PostgrestError | null | unknown,
  defaultMessage = 'Ha ocurrido un error en la operación.'
): string {
  if (!error) return defaultMessage;

  // Si es un error de Postgres
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const postgrestError = error as PostgrestError;
    const code = postgrestError.code;
    
    // Buscar mensaje personalizado para el código de error
    if (code && SUPABASE_ERROR_MESSAGES[code]) {
      return SUPABASE_ERROR_MESSAGES[code];
    }
    
    // Si no hay mensaje personalizado, usar el mensaje del error
    if (postgrestError.message) {
      return postgrestError.message;
    }
  }

  // Si es un error de autenticación
  if (typeof error === 'object' && error !== null && 'error_description' in error) {
    const authError = error as { error: string; error_description: string };
    
    // Buscar mensaje personalizado para el código de error
    if (authError.error && SUPABASE_ERROR_MESSAGES[`auth-${authError.error}`]) {
      return SUPABASE_ERROR_MESSAGES[`auth-${authError.error}`];
    }
    
    // Si no hay mensaje personalizado, usar el mensaje del error
    if (authError.error_description) {
      return authError.error_description;
    }
  }

  // Si es un error genérico
  if (error instanceof Error) {
    return error.message;
  }

  // Si no se puede determinar el tipo de error, usar el mensaje por defecto
  return defaultMessage;
}

/**
 * Función para manejar errores de Supabase y mostrar un toast
 * @param error Error de Supabase
 * @param defaultMessage Mensaje por defecto
 */
export function handleSupabaseError(
  error: PostgrestError | null | unknown,
  defaultMessage = 'Ha ocurrido un error en la operación.'
): void {
  const errorMessage = getSupabaseErrorMessage(error, defaultMessage);
  console.error('Error de Supabase:', error);
  toast.error(errorMessage);
}

/**
 * Función para ejecutar una operación de Supabase con manejo de errores
 * @param operation Función que realiza la operación de Supabase
 * @param errorMessage Mensaje de error personalizado
 * @param successMessage Mensaje de éxito
 * @returns Resultado de la operación
 */
export async function executeSupabaseOperation<T>(
  operation: () => Promise<{ data: T | null; error: PostgrestError | null }>,
  errorMessage?: string,
  successMessage?: string
): Promise<T | null> {
  try {
    const { data, error } = await operation();
    
    if (error) {
      handleSupabaseError(error, errorMessage);
      return null;
    }
    
    if (successMessage) {
      toast.success(successMessage);
    }
    
    return data;
  } catch (error) {
    handleSupabaseError(error, errorMessage);
    return null;
  }
}