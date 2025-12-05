import { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { firebaseAuth } from '../../config/firebase';
import { API_BASE } from '../../config/api';

export function RegisterPage({ navigate, setToast, onAuthSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!name || !email || !phone || !password) {
      setError('All fields are required.');
      setToast?.({ type: 'error', message: 'Fill in name, email, phone, and password.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const credential = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
      if (name.trim()) {
        try {
          await updateProfile(credential.user, { displayName: name.trim() });
        } catch (profileError) {
          console.warn('Profile update failed', profileError);
        }
      }

      const idToken = await credential.user.getIdToken();
      const payload = {
        firebaseUid: credential.user.uid,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      };

      const response = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let message = 'Unable to register user.';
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

      let apiUser = payload;
      try {
        apiUser = await response.json();
      } catch {
        // fallback to payload if body is empty or invalid JSON
      }

      onAuthSuccess?.({ ...apiUser, firebaseUid: credential.user.uid, idToken });
      setToast?.({ type: 'success', message: 'Account created successfully.' });
      navigate('shop', null, null, { area: 'shop' });
    } catch (registerError) {
      console.error('Registration failed', registerError);
      const message = registerError?.message || 'Unable to register user.';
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
            <p className="eyebrow">Create account</p>
            <h2>Register for RGiftings</h2>
            <p className="muted">Sign up with your email and phone. We will secure the API call using your Firebase ID token.</p>
          </div>
          <button className="ghost" type="button" onClick={() => navigate('shop', null, null, { area: 'shop' })}>
            Back to store
          </button>
        </div>
        <form className="form" onSubmit={handleSubmit}>
          <label>
            <span>Name</span>
            <input type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder="Jane Doe" />
          </label>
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
            <span>Phone</span>
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+1 555 000 0000"
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create a password"
            />
          </label>
          {error && (
            <p className="muted" style={{ color: '#b91c1c' }}>
              {error}
            </p>
          )}
          <div className="form-actions">
            <button type="button" className="ghost" onClick={() => navigate('shop', null, null, { area: 'shop' })}>
              Cancel
            </button>
            <button type="submit" className="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
