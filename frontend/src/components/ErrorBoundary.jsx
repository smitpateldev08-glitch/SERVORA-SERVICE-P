import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Sahi tarika: Object ko spread ya JSON.stringify karke log karein
    console.error("ErrorBoundary caught error:", error?.message || error);
    console.error("Component Stack Trace (Cleaned):", errorInfo?.componentStack || "No stack trace");
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-10 text-center">
          <h2 className="text-2xl font-bold">Something went wrong!</h2>
          <button onClick={() => window.location.href = '/'} className="mt-4 p-2 bg-blue-500 text-white rounded">
            Back to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;