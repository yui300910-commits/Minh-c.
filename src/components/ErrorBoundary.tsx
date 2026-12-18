import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let msg = error.message || 'Đã xảy ra lỗi không mong muốn.';
    try {
      const parsed = JSON.parse(msg);
      if (parsed?.error) msg = String(parsed.error);
    } catch {
      // keep raw message
    }
    return { hasError: true, message: msg };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f4f2ec] p-6 text-[#24332e]">
          <div className="md-card max-w-md w-full p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-[#213a33] text-[#e5ca91] font-cn text-xl grid place-items-center mx-auto mb-4">
              明
            </div>
            <h1 className="font-display text-2xl font-semibold mb-2">
              Không thể hiển thị nội dung
            </h1>
            <p className="text-sm text-[#69756d] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="md-btn md-btn-primary"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
