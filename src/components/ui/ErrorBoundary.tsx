'use client';
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Componente ErrorBoundary para capturar errores en componentes hijos
 * y mostrar una UI alternativa en lugar de que la aplicación se rompa
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Actualiza el estado para que el siguiente renderizado muestre la UI alternativa
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Error capturado por ErrorBoundary:', error, errorInfo);
    
    // Llamar al callback onError si existe
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      // Renderizar fallback personalizado o el fallback por defecto
      if (this.props.fallback) {
        return this.props.fallback;
      }
      
      return (
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg shadow-sm">
          <h2 className="text-xl font-bold text-red-700 mb-2">
            Algo salió mal
          </h2>
          <p className="text-red-600 mb-4">
            Ha ocurrido un error al cargar este componente.
          </p>
          <details className="bg-white p-3 rounded border border-red-100">
            <summary className="cursor-pointer font-medium text-red-500">
              Detalles del error
            </summary>
            <pre className="mt-2 text-sm text-gray-700 overflow-auto p-2 bg-gray-50 rounded">
              {this.state.error?.toString()}
            </pre>
          </details>
          <button
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Intentar de nuevo
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Hook para manejar errores en componentes funcionales
 * @param error Error a manejar
 * @param resetErrorBoundary Función para resetear el error boundary
 */
export function ErrorFallback({
  error,
  resetErrorBoundary,
}: {
  error: Error;
  resetErrorBoundary: () => void;
}) {
  return (
    <div className="p-6 bg-red-50 border border-red-200 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold text-red-700 mb-2">
        Algo salió mal
      </h2>
      <p className="text-red-600 mb-4">
        Ha ocurrido un error al cargar este componente.
      </p>
      <details className="bg-white p-3 rounded border border-red-100">
        <summary className="cursor-pointer font-medium text-red-500">
          Detalles del error
        </summary>
        <pre className="mt-2 text-sm text-gray-700 overflow-auto p-2 bg-gray-50 rounded">
          {error.message}
        </pre>
      </details>
      <button
        className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        onClick={resetErrorBoundary}
      >
        Intentar de nuevo
      </button>
    </div>
  );
}