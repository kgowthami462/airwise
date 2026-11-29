'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Optional fallback UI to render when an error is caught */
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * React Error Boundary that catches unhandled JavaScript errors
 * in the component tree below it, logs them, and renders a
 * user-friendly fallback UI instead of crashing the entire application.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[AIRWISE ErrorBoundary] Uncaught error:', error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center min-h-[300px] p-8 bg-white rounded-2xl border border-sage-200 shadow-sm text-center"
        >
          <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
          <h2 className="text-lg font-bold text-forest-900 mb-2">Something went wrong</h2>
          <p className="text-sm text-forest-600 mb-4 max-w-md">
            An unexpected error occurred while rendering this module. Your data is safe.
          </p>
          {this.state.error && (
            <details className="text-xs text-sage-600 mb-4 max-w-md text-left">
              <summary className="cursor-pointer font-semibold text-forest-700 mb-1">
                Technical details
              </summary>
              <code className="block bg-sage-50 p-3 rounded-lg border border-sage-200 break-all">
                {this.state.error.message}
              </code>
            </details>
          )}
          <button
            onClick={this.handleReset}
            className="flex items-center gap-2 bg-forest-700 hover:bg-forest-800 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
