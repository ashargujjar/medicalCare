import React, { useState } from 'react';
import { AuthLogo, AuthPanel, InputField, SuccessScreen } from './AuthComponents';

const ICONS = {
  key: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
    </svg>
  ),
  shield: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  )
};

const panelFeatures = [
  {
    icon: '🛡️',
    color: '#06ffa5',
    title: 'Account Security',
    desc: 'Verify your email to ensure only you can access your profile.',
  },
  {
    icon: '🔒',
    color: '#7c3aed',
    title: 'Secure Recovery',
    desc: 'Easily recover access to your medical records at any time.',
  }
];

const EmailVerificationPage = ({ navigate }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Verification code is required');
      return;
    }
    if (code.trim().length !== 6) {
      setError('Verification code must be 6 digits');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1800);
  };

  const handleResend = () => {
    alert('A new 6-digit verification code has been sent to your email.');
  };

  if (success) {
    return (
      <div className="auth-page" role="main">
        <AuthPanel
          headline={<>Verification <span className="gradient-text">Complete</span></>}
          sub="Your email address has been verified successfully. You can now login to your portal."
          features={panelFeatures}
        >
          <AuthLogo onClick={() => navigate('home')} />
        </AuthPanel>
        <div className="auth-page__form-panel">
          <div className="auth-page__form-wrap">
            <SuccessScreen
              title="Email Verified! 🎉"
              description="Thank you! Your email has been successfully verified. You now have complete access to MediCare."
              onAction={() => navigate('login')}
              actionLabel="Sign In Now"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page" role="main">
      <AuthPanel
        headline={<>Verify Your <span className="gradient-text">Identity</span></>}
        sub="We have sent a 6-digit verification code to your registered email address. Enter it below to secure your account."
        features={panelFeatures}
      >
        <AuthLogo onClick={() => navigate('home')} />
      </AuthPanel>

      <div className="auth-page__form-panel">
        <div className="auth-page__form-wrap">
          <button className="auth-form__back" onClick={() => navigate('login')} aria-label="Back to login">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Back to Login
          </button>

          <div className="auth-form__header">
            <h1 className="auth-form__title">Enter Verification Code</h1>
            <p className="auth-form__subtitle">
              We sent a code to your inbox. Check spam if you haven't received it.
            </p>
          </div>

          <form className="auth-form__body" onSubmit={handleSubmit} noValidate>
            <InputField
              id="verification-code"
              label="6-Digit Code"
              placeholder="e.g. 123456"
              icon={ICONS.shield}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              error={error}
              required
            />

            <button
              type="submit"
              className="btn btn-primary auth-form__submit"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="auth-form__spinner" aria-hidden="true"></span>
                  Verifying...
                </>
              ) : (
                'Verify Email'
              )}
            </button>

            <div style={{ textAlign: 'center', marginTop: 'var(--space-4)' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleResend}
                style={{ border: 'none', background: 'transparent', color: 'var(--color-primary)' }}
              >
                Resend Code
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationPage;
