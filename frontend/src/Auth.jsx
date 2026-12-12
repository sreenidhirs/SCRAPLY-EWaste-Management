
import { useState } from 'react';
import { Recycle, ArrowUpRight, Leaf, X } from 'lucide-react';
import { apiRequest } from './api';
import './Auth.css';
import logo from './assets/scraply-logo.png';

function Auth({ onLogin }) {
  const [mode, setMode] = useState('welcome');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openMode(nextMode) {
    setMode(nextMode);
    setMessage('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const result = await apiRequest('/users/register', {
          method: 'POST',
          body: JSON.stringify({
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            password: form.password,
          }),
        });

        setMessage(result.message || 'Account created successfully! Please log in.');
        setMode('login');
        setForm((previous) => ({
          ...previous,
          full_name: '',
          password: '',
        }));
      } else {
        const result = await apiRequest('/users/login', {
          method: 'POST',
          body: JSON.stringify({
            email: form.email.trim(),
            password: form.password,
          }),
        });

        if (!result.token) {
          throw new Error('Login succeeded but no authentication token was returned.');
        }

        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        onLogin(result.user);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-background-shape auth-shape-one" />
      <div className="auth-background-shape auth-shape-two" />

      <header className="auth-brand">
        <img src={logo} alt="SCRAPLY" />
        <div>
          <strong>SCRAPLY</strong>
          <span>A better afterlife</span>
        </div>
      </header>

      <section className="auth-layout">
        <div className="auth-intro">
          <div className="auth-eyebrow">
            <Leaf size={15} />
            A MORE CIRCULAR FUTURE
          </div>

          <h1>
            Old devices.
            <br />
            <em>New possibilities.</em>
          </h1>

          <p>
            Give your unused electronics a responsible next chapter.
            Register, recycle and make every device count.
          </p>

          <div className="auth-points">
            <div><Recycle size={18} /> Responsible e-waste collection</div>
            <div><Leaf size={18} /> A greener way to move forward</div>
          </div>
        </div>

        <div className="auth-card">
          {mode === 'welcome' ? (
            <>
              <div className="auth-card-logo">
                <img src={logo} alt="SCRAPLY logo" />
              </div>

              <div className="auth-card-eyebrow">WELCOME TO SCRAPLY</div>
              <h2>Your next step starts here.</h2>
              <p className="auth-card-description">
                Sign in to continue your recycling journey or create an
                account to get started.
              </p>

              <button
                className="auth-primary-button"
                onClick={() => openMode('login')}
              >
                Login to your account
                <ArrowUpRight size={17} />
              </button>

              <button
                className="auth-secondary-button"
                onClick={() => openMode('register')}
              >
                Create a new account
              </button>

              <div className="auth-card-footer">
                THINK GREEN. LIVE BETTER.
              </div>
            </>
          ) : (
            <>
              <button
                className="auth-back-button"
                onClick={() => openMode('welcome')}
                type="button"
              >
                <X size={16} /> Back to welcome
              </button>

              <div className="auth-card-eyebrow">
                {mode === 'login' ? 'WELCOME BACK' : 'JOIN THE CIRCULAR MOVEMENT'}
              </div>

              <h2>
                {mode === 'login' ? 'Login to SCRAPLY.' : 'Create your account.'}
              </h2>

              <p className="auth-card-description">
                {mode === 'login'
                  ? 'Enter your account details to continue.'
                  : 'A few details are all we need to get you started.'}
              </p>

              {message && (
                <div className="auth-message" role="status">
                  {message}
                </div>
              )}

              {error && (
                <div className="auth-error" role="alert">
                  {error}
                </div>
              )}

              <form className="auth-form" onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <div className="auth-field">
                    <label htmlFor="full_name">Full name</label>
                    <input
                      id="full_name"
                      type="text"
                      placeholder="Enter your full name"
                      value={form.full_name}
                      onChange={(e) => updateField('full_name', e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="auth-field">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    required
                  />
                </div>

                {mode === 'register' && (
                  <div className="auth-field">
                    <label htmlFor="phone">Phone number</label>
                    <input
                      id="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="auth-field">
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    type="password"
                    placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    minLength={mode === 'register' ? 8 : undefined}
                    required
                  />
                </div>

                <button
                  className="auth-primary-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Login'
                      : 'Create account'}
                  {!loading && <ArrowUpRight size={17} />}
                </button>
              </form>

              <div className="auth-switch">
                {mode === 'login' ? (
                  <>
                    Don't have an account?{' '}
                    <button onClick={() => openMode('register')} type="button">
                      Register
                    </button>
                  </>
                ) : (
                  <>
                    Already registered?{' '}
                    <button onClick={() => openMode('login')} type="button">
                      Login
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      <footer className="auth-footer">
        <span>SCRAPLY · THINK CIRCULAR.</span>
        <span>Building a cleaner and greener tomorrow.</span>
      </footer>
    </main>
  );
}

export default Auth;
