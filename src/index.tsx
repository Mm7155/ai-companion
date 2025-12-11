import React, { ErrorInfo, ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

interface ErrorBoundaryProps {
  children?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false, error: null, errorInfo: null };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("React Error Boundary Caught:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: '#ef4444', backgroundColor: '#0f172a', minHeight: '100vh', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h1 style={{fontSize: '1.5rem', marginBottom: '1rem', color: '#f8fafc'}}>Something went wrong</h1>
            <div style={{backgroundColor: '#1e293b', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid #334155', overflow: 'auto', marginBottom: '1.5rem'}}>
              <p style={{fontWeight: 'bold', marginBottom: '0.5rem', color: '#fca5a5'}}>{this.state.error?.toString()}</p>
              <pre style={{fontSize: '0.8rem', color: '#94a3b8', overflowX: 'auto'}}>{this.state.errorInfo?.componentStack}</pre>
            </div>
            <button 
              onClick={() => { localStorage.clear(); window.location.reload(); }}
              style={{
                padding: '0.75rem 1.5rem', 
                backgroundColor: '#3b82f6', 
                color: 'white', 
                border: 'none', 
                borderRadius: '0.5rem', 
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'background-color 0.2s'
              }}
            >
              Clear Local Data & Reload
            </button>
            <p style={{marginTop: '1rem', fontSize: '0.8rem', color: '#64748b'}}>
              If this error persists locally, ensure you have a valid <code>.env</code> file with <code>VITE_API_KEY</code>.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);