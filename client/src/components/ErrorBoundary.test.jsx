import { render, screen } from '@testing-library/react';
import ErrorBoundary from './ErrorBoundary.jsx';

function Broken() {
  throw new Error('boom');
}

describe('ErrorBoundary', () => {
  it('shows a friendly message instead of a blank screen when a child crashes', () => {
    // React logs caught errors to the console; keep the test output clean.
    const spies = [
      vi.spyOn(console, 'error').mockImplementation(() => {}),
      vi.spyOn(console, 'warn').mockImplementation(() => {}),
    ];
    // jsdom also reports the thrown error as an uncaught window error; it is expected here.
    const silence = (e) => e.preventDefault();
    window.addEventListener('error', silence);
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('We slipped on the trail');
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/');
    spies.forEach((s) => s.mockRestore());
    window.removeEventListener('error', silence);
  });

  it('renders children when nothing goes wrong', () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('All good')).toBeInTheDocument();
  });
});
