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
    return {
      hasError: true,
      message: error.message || '예기치 않은 오류가 발생했습니다.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#141517] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E4E2DC] rounded-2xl p-8">
            <p className="text-xs font-mono-tabular text-[#6B6F76] mb-2">
              Minahtak.com
            </p>
            <h2 className="text-xl font-semibold mb-3">
              화면을 불러오는 중 문제가 발생했습니다
            </h2>
            <p className="text-sm text-[#4B5058] leading-relaxed mb-6">
              잠시 후 새로고침하거나, 관리자 권한 및 네트워크 연결 상태를 확인해 주세요.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium text-white accent-bg accent-bg-hover rounded-lg transition-colors"
            >
              페이지 새로고침
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
