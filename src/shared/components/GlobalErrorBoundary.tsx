import { Component, ErrorInfo, ReactNode } from 'react';
import * as Sentry from '@sentry/react';
import { FaExclamationTriangle } from 'react-icons/fa';
import i18n from '@/shared/i18n/i18n';
import { ROUTES } from '@shared/routes';

/** The translations themselves may be what failed to load. */
const text = (key: 'title' | 'text' | 'reload' | 'home', fallback: string) => i18n.t(`error_boundary.${key}`, { ns: 'db', defaultValue: fallback });

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
    if (import.meta.env.MODE === 'production') {
      Sentry.captureException(error, { extra: { errorInfo } });
    }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-body p-6 text-center">
          <FaExclamationTriangle className="text-danger text-6xl mb-4 opacity-80" />
          <h1 className="text-3xl font-bold text-textMain mb-2 font-heading">
            {text('title', 'Something went wrong')}
          </h1>
          <p className="text-textSecondary mb-6 max-w-md">
            {text('text', 'An unexpected error occurred. Please reload the page.')}
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-primary text-onAccent font-bold rounded-xl shadow-md hover:-translate-y-0.5 transition-all"
            >
              {text('reload', 'Reload the page')}
            </button>
            <button
              onClick={() => window.location.href = ROUTES.home}
              className="px-6 py-3 bg-surface text-textMain font-bold rounded-xl border border-border shadow-xs hover:bg-hover transition-all"
            >
              {text('home', 'Home page')}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}