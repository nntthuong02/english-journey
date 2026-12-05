import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled app error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{ padding: 'var(--margin-tablet)' }}>
          <h1>Đã có lỗi xảy ra</h1>
          <a href="/">Về trang đầu (S00)</a>
        </main>
      );
    }

    return this.props.children;
  }
}
