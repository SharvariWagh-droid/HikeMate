import { Component } from 'react';
import { Mountain } from 'lucide-react';
import { buttonClasses } from './ui/buttonStyles.js';

// Catches rendering errors below it so a crash shows a friendly page, never a blank screen.
// Error boundaries must be class components: React has no hook for componentDidCatch.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.warn('HikeMate caught a rendering error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div
        role="alert"
        className="mx-auto flex max-w-lg flex-col items-center px-6 py-24 text-center"
      >
        <Mountain className="mb-4 h-12 w-12 text-forest-500" aria-hidden="true" />
        <h1 className="text-3xl font-semibold">We slipped on the trail</h1>
        <p className="mt-3 text-forest-700 dark:text-sand-300">
          Something went wrong while showing this page. Reloading usually fixes it.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            className={buttonClasses('primary')}
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
          <a href="/" className={buttonClasses('secondary')}>
            Go home
          </a>
        </div>
      </div>
    );
  }
}
