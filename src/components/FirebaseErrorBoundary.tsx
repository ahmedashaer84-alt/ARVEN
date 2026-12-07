import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class FirebaseErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application boundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-[#090B10] px-6 text-center text-[#F8FAFC]"
        >
          <div className="max-w-md rounded-xl border border-[#F6D58A]/25 bg-[#111520] p-8">
            <p className="text-xs font-medium text-[#F6D58A]">أحمد الشاعر | ARVEN</p>
            <h1 className="font-heading mt-2 text-xl font-bold text-[#F8FAFC]">
              حدث خطأ غير متوقع أثناء تحميل البيانات
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              يرجى إعادة تحميل الصفحة للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md bg-[#F6D58A] px-6 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6]"
            >
              إعادة التحميل
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
