import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { firebaseAuth } from '../../config/firebase';
import { API_BASE } from '../../config/api';

export function LoginPage({ navigate, setToast, onAuthSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email and password are required.');
      setToast?.({ type: 'error', message: 'Enter email and password.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const credential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
      const idToken = await credential.user.getIdToken();

      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      if (!response.ok) {
        let message = 'Unable to login.';
        try {
          const data = await response.json();
          if (data?.message) {
            message = data.message;
          }
        } catch {
          // ignore body parsing errors
        }
        throw new Error(message);
      }

      let apiUser = {};
      try {
        apiUser = await response.json();
      } catch {
        // fallback to defaults if body is empty
      }

      onAuthSuccess?.({ ...apiUser, firebaseUid: credential.user.uid, idToken });
      setToast?.({ type: 'success', message: 'Logged in successfully.' });
      navigate('shop', null, null, { area: 'shop' });
    } catch (loginError) {
      console.error('Login failed', loginError);
      const message = loginError?.message || 'Unable to login.';
      setError(message);
      setToast?.({ type: 'error', message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="stacked-columns">
      <section className="panel wide">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Welcome back</p>
            <h2>Login</h2>
            <p className="muted">Sign in with your email and password. We will authenticate API calls with your Firebase ID token.</p>
          </div>
          <button className="ghost" type="button" onClick={() => navigate('shop', null, null, { area: 'shop' })}>
            Back to store
          </button>
        </div>
        <form className="form" onSubmit={handleSubmit}>
          <label>
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
            />
          </label>
          {error && (
            <p className="muted" style={{ color: '#b91c1c' }}>
              {error}
            </p>
          )}
          <div className="form-actions">
            <button type="button" className="ghost" onClick={() => navigate('register', null, null, { area: 'shop' })}>
              Create account
            </button>
            <button type="submit" className="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Logging in…' : 'Login'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
