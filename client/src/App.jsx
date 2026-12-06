import { useEffect, useState } from 'react';

// Temporary shell for Phase 0: shows that the client builds and can reach the API.
// Replaced by the real router and layout in Phase 4.
export default function App() {
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((body) => setApiStatus(body.status))
      .catch(() => setApiStatus('unreachable'));
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone-50 p-8">
      <h1 className="text-4xl font-bold text-emerald-900">HikeMate</h1>
      <p className="text-stone-600">Discover trails, check conditions, and log your hikes.</p>
      <p className="text-sm text-stone-500">
        API status: <span data-testid="api-status">{apiStatus}</span>
      </p>
    </main>
  );
}
