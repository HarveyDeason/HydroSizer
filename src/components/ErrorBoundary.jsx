import React from 'react';
import { AlertTriangle } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-industrial-900 text-white flex items-center justify-center p-8">
          <div className="glass-card p-8 text-center max-w-md">
            <AlertTriangle size={48} className="text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
            <p className="text-industrial-400 mb-4">
              An error occurred while rendering the app. Please refresh the page or check your inputs.
            </p>
            <details className="text-left text-xs text-industrial-500">
              <summary>Error details</summary>
              <pre>{this.state.error?.toString()}</pre>
            </details>
            <button 
              onClick={() => window.location.reload()} 
              className="btn-primary mt-4"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
