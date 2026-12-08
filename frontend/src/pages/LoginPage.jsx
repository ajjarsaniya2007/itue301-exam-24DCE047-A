import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginAccount, registerCustomer } from '../services/api';

// Authentication page supporting both customer registration and user login
export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  // Switches between login and register forms and clears banners
  function switchMode(nextMode) {
    setMode(nextMode);
    setErrorMessage('');
    setSuccessMessage('');
  }

  // Validates inputs and submits login or registration request
  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Email and password are required.');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setErrorMessage('Full name is required to register.');
      return;
    }

    if (mode === 'register' && password.trim().length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerCustomer({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
        setSuccessMessage('Registration successful! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
      } else {
        const result = await loginAccount({
          email: email.trim(),
          password,
        });
        const { customer, token: authToken } = result.data;
        login(customer, authToken);
        navigate(customer.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      const apiMsg = err.response?.data?.message || 'Unable to authenticate. Please try again.';
      setErrorMessage(apiMsg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-hero">
        <div>
          <span className="hero-badge">SwiftParcel Dispatch Network</span>
          <h1>Ship smarter across India&apos;s connected courier hubs.</h1>
          <p className="auth-hero-lead">
            Book standard or priority express shipments in seconds with upfront rupee pricing,
            verified operational dispatch hubs, and real-time status milestones.
          </p>
        </div>

        <div className="hero-features">
          <div className="hero-feature-item">
            <svg className="hero-feature-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <div>
              <div className="hero-feature-title">Instant Tracking &amp; SMS Alerts</div>
              <div className="hero-feature-desc">Every booking receives an immediate SP tracking reference and async dispatch notification.</div>
            </div>
          </div>

          <div className="hero-feature-item">
            <svg className="hero-feature-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <div>
              <div className="hero-feature-title">Transparent Server-Verified Pricing</div>
              <div className="hero-feature-desc">Live fare estimation matched cleanly with tamper-proof server calculation.</div>
            </div>
          </div>
        </div>

        <div className="hero-metrics">
          <div>
            <div className="hero-metric-val">₹50+</div>
            <div className="hero-metric-lbl">Base Dispatch Rate</div>
          </div>
          <div>
            <div className="hero-metric-val">1.5×</div>
            <div className="hero-metric-lbl">Express Priority</div>
          </div>
          <div>
            <div className="hero-metric-val">30 kg</div>
            <div className="hero-metric-lbl">Max Parcel Weight</div>
          </div>
        </div>
      </div>

      <div className="auth-card">
        <h2 className="auth-card-title">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="auth-card-sub">
          {mode === 'login'
            ? 'Sign in with your customer or operations agent credentials.'
            : 'Register as a SwiftParcel customer to book and track deliveries.'}
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'auth-tab-active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'auth-tab-active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
        {successMessage && <div className="alert alert-success">{successMessage}</div>}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-name">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                className="form-input"
                placeholder="e.g. Aarav Patel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="form-input"
              placeholder="name@swiftparcel.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-phone">
                Phone Number
              </label>
              <input
                id="auth-phone"
                type="tel"
                className="form-input"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
              ? 'Sign In to Portal'
              : 'Create Customer Account'}
          </button>
        </form>

        <div className="demo-hint">
          <strong>Demo Access:</strong> Customer <code>customer@swiftparcel.in</code> • Agent{' '}
          <code>agent@swiftparcel.in</code> (Password: <code>Password@123</code>)
        </div>
      </div>
    </section>
  );
}
