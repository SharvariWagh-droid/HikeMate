import { render, screen } from '@testing-library/react';
import App from './App.jsx';

describe('App', () => {
  it('shows the HikeMate name and the API status', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ json: () => Promise.resolve({ status: 'ok' }) });
    render(<App />);
    expect(screen.getByRole('heading', { name: 'HikeMate' })).toBeInTheDocument();
    expect(await screen.findByText('ok')).toBeInTheDocument();
  });
});
