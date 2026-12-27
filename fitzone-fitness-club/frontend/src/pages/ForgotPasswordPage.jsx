import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { fitzoneApi } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fitzoneApi.forgotPassword({ email });
      setInfoMessage(res.message);
      if (res.devResetToken) {
        setToken(res.devResetToken);
      }
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await fitzoneApi.resetPassword({ token, newPassword });
      showToast('Password updated! Please sign in with your new password.', 'success');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <span className="eyebrow">Account Recovery</span>
        <h1>{step === 1 ? 'Forgot Password' : 'Set New Password'}</h1>
        <p className="subtitle">
          {step === 1
            ? 'Enter your registered email to receive a password reset code.'
            : 'Enter your reset code and choose a new secure password.'}
        </p>

        {infoMessage && (
          <div className="alert alert-info" style={{ marginBottom: 18 }}>
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{infoMessage}</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 18 }}>
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestCode} className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="form-field">
              <label htmlFor="fp-email">Email Address</label>
              <input
                id="fp-email"
                type="email"
                className="input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? <span className="spinner spinner-sm" /> : <KeyRound size={17} />}
              Request Reset Code
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="form-field">
              <label htmlFor="fp-token">Reset Code</label>
              <input
                id="fp-token"
                className="input tabular"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter 12-character code"
              />
            </div>
            <div className="form-field">
              <label htmlFor="fp-pass">New Password</label>
              <input
                id="fp-pass"
                type="password"
                className="input"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? <span className="spinner spinner-sm" /> : <KeyRound size={17} />}
              Update Password
            </button>
          </form>
        )}

        <div className="auth-footer">
          Remembered your password? <Link to="/login">Back to Sign In</Link>
        </div>
      </div>
    </main>
  );
}
