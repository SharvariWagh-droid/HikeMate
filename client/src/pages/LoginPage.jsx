import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import { LogoMark } from '../components/layout/Logo.jsx';
import { authErrorMessage, useAuth } from '../context/AuthContext.jsx';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12s4.3 9.7 9.6 9.7c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}

function validate(mode, { name, email, password }) {
  const errors = {};
  if (mode === 'signup' && name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Please enter a valid email address.';
  if (mode !== 'reset' && password.length < 6) errors.password = 'Use at least 6 characters.';
  return errors;
}

export default function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('signin'); // signin | signup | reset
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const goTo = location.state?.from ?? '/dashboard';
  if (auth.user) return <Navigate to={goTo} replace />;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  // Errors from one form should not follow you to another.
  function switchMode(next) {
    setMode(next);
    setErrors({});
  }

  async function run(action, successMessage) {
    setBusy(true);
    try {
      await action();
      toast.success(successMessage);
      if (mode !== 'reset') navigate(goTo, { replace: true });
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate(mode, form);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (mode === 'signin')
      run(() => auth.signInWithEmail(form.email, form.password), 'Welcome back!');
    if (mode === 'signup')
      run(
        () => auth.signUp(form.name.trim(), form.email, form.password),
        'Account created. Happy hiking!',
      );
    if (mode === 'reset')
      run(() => auth.resetPassword(form.email), 'Password reset email sent. Check your inbox.');
  }

  const titles = {
    signin: 'Welcome back',
    signup: 'Create your HikeMate account',
    reset: 'Reset your password',
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-14">
      <Card className="p-6 sm:p-8">
        <LogoMark className="h-10 w-10" />
        <h1 className="mt-4 text-2xl font-semibold">{titles[mode]}</h1>
        <p className="mt-1 text-sm text-forest-700 dark:text-sand-300">
          {mode === 'reset'
            ? 'Enter your email and we will send you a reset link.'
            : 'Log hikes, save trails for later and track your progress.'}
        </p>

        {!auth.enabled ? (
          <p
            role="alert"
            className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-900/30 dark:text-amber-100"
          >
            Sign-in is not configured for this copy of HikeMate. You can still explore trails and
            forecasts.
          </p>
        ) : (
          <>
            {mode !== 'reset' && (
              <>
                <Button
                  variant="secondary"
                  className="mt-6 w-full"
                  disabled={busy}
                  onClick={() => run(auth.signInWithGoogle, 'Signed in with Google')}
                >
                  <GoogleIcon /> Continue with Google
                </Button>
                <div className="my-5 flex items-center gap-3 text-xs text-forest-600 dark:text-sand-400">
                  <span className="h-px flex-1 bg-sand-200 dark:bg-forest-700" /> or with email
                  <span className="h-px flex-1 bg-sand-200 dark:bg-forest-700" />
                </div>
              </>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              className={`space-y-4 ${mode === 'reset' ? 'mt-6' : ''}`}
            >
              {mode === 'signup' && (
                <Field
                  label="Your name"
                  autoComplete="name"
                  value={form.name}
                  onChange={update('name')}
                  error={errors.name}
                />
              )}
              <Field
                label="Email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update('email')}
                error={errors.email}
              />
              {mode !== 'reset' && (
                <Field
                  label="Password"
                  type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={form.password}
                  onChange={update('password')}
                  error={errors.password}
                />
              )}
              <Button type="submit" className="w-full" loading={busy}>
                {mode === 'signin'
                  ? 'Sign in'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Send reset link'}
              </Button>
            </form>

            <div className="mt-5 space-y-2 text-center text-sm">
              {mode === 'signin' && (
                <>
                  <button
                    type="button"
                    className="text-forest-700 underline dark:text-sand-200"
                    onClick={() => switchMode('reset')}
                  >
                    Forgot your password?
                  </button>
                  <p>
                    New to HikeMate?{' '}
                    <button
                      type="button"
                      className="font-semibold text-ember-700 dark:text-ember-400 underline"
                      onClick={() => switchMode('signup')}
                    >
                      Create an account
                    </button>
                  </p>
                </>
              )}
              {mode !== 'signin' && (
                <button
                  type="button"
                  className="font-semibold text-ember-700 dark:text-ember-400 underline"
                  onClick={() => switchMode('signin')}
                >
                  Back to sign in
                </button>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
