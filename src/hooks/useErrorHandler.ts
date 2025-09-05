import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

/**
 * Hook personalizado para manejar errores en operaciones asíncronas
 * @param defaultErrorMessage Mensaje de error por defecto
 * @returns Objeto con estado de error y funciones para manejar errores
 */
export function useErrorHandler(defaultErrorMessage = 'Ha ocurrido un error') {
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(false);

  /**
   * Función para manejar errores
   * @param error Error a manejar
   * @param customMessage Mensaje personalizado para mostrar
   */
  const handleError = useCallback((error: unknown, customMessage?: string) => {
    console.error('Error capturado:', error);
    
    const errorMessage = customMessage || defaultErrorMessage;
    
    // Mostrar toast de error
    toast.error(errorMessage);
    
    // Guardar error en el estado
    if (error instanceof Error) {
      setError(error);
    } else if (typeof error === 'string') {
      setError(new Error(error));
    } else {
      setError(new Error(errorMessage));
    }
  }, [defaultErrorMessage]);

  /**
   * Función para ejecutar una operación asíncrona con manejo de errores
   * @param asyncFn Función asíncrona a ejecutar
   * @param errorMessage Mensaje de error personalizado
   * @param successMessage Mensaje de éxito
   * @returns Resultado de la función asíncrona
   */
  const executeWithErrorHandling = useCallback(async <T>(
    asyncFn: () => Promise<T>,
    errorMessage?: string,
    successMessage?: string
  ): Promise<T | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await asyncFn();
      
      // Mostrar mensaje de éxito si se proporciona
      if (successMessage) {
        toast.success(successMessage);
      }
      
      return result;
    } catch (err) {
      handleError(err, errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  /**
   * Función para limpiar el error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    error,
    loading,
    handleError,
    executeWithErrorHandling,
    clearError
  };
}