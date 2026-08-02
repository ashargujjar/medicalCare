import React, { useState } from 'react';
import { AuthLogo, AuthPanel, InputField, PasswordStrength, SuccessScreen } from './AuthComponents';

const ICONS = {
  email: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
    </svg>
  ),
  lock: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ),
  key: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
    </svg>
  )
};

const panelFeatures = [
  {
    icon: '🔑',
    color: '#00d4ff',
    title: 'Easy Password Reset',
    desc: 'Verify your email identity and reset your passcode instantly.',
  },
  {
    icon: '🔒',
    color: '#7c3aed',
    title: 'Secure Access Recovery',
    desc: 'Your medical health profile remains completely secure throughout.',
  }
];

const ForgotPasswordPage = ({ navigate }) => {
  const [step, setStep] = useState(1); // 1: Send Reset Link, 2: Reset Password, 3: Success Screen
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});

  const [loading, setLoading] = useState(false);

  const handleSendResetLink = (e) => {
    e.preventDefault();
    if (!email) {
      setEmailError('Email address is required');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Enter a valid email address');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2); // Go to Reset code and password entry page
    }, 1800);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    const errs = {};
    if (!code) errs.code = 'Verification code is required';
    if (!password) errs.password = 'New password is required';
    else if (password.length < 8) errs.password = 'Password must be at least 8 characters';
    
    if (!confirmPassword) errs.confirmPassword = 'Confirm your password';
    else if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match';

    if (Object.keys(errs).length > 0) {
      setPasswordErrors(errs);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(3); // Success Screen
    }, 1800);
  };

  if (step === 3) {
    return (
      <div className="auth-page" role="main">
        <AuthPanel
          headline={<>Access <span className="gradient-text">Restored</span></>}
          sub="Your password has been successfully reset. You can now use your new password to sign in."
          features={panelFeatures}
        >
          <AuthLogo onClick={() => navigate('home')} />
        </AuthPanel>
        <div className="auth-page__form-panel">
          <div className="auth-page__form-wrap">
            <SuccessScreen
              title="Password Reset Success! 🎉"
              description="Your account password has been updated. Please log in using your new credentials."
              onAction={() => navigate('login')}
              actionLabel="Go to Login"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page" role="main">
      <AuthPanel
        headline={<>Recover Your <span className="gradient-text">Password</span></>}
        sub="Lose your passcode? Enter your registered email address and we will help you securely verify and recover your profile."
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

          {step === 1 ? (
            <>
              <div className="auth-form__header">
                <h1 className="auth-form__title">Forgot Password</h1>
                <p className="auth-form__subtitle">
                  Provide your email address below. We'll send you a 6-digit recovery code.
                </p>
              </div>

              <form className="auth-form__body" onSubmit={handleSendResetLink} noValidate>
                <InputField
                  id="forgot-email"
                  label="Email Address"
                  type="email"
                  placeholder="you@example.com"
                  icon={ICONS.email}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError('');
                  }}
                  error={emailError}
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
                      Sending Code...
                    </>
                  ) : (
                    'Send Reset Code'
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="auth-form__header">
                <h1 className="auth-form__title">Reset Password</h1>
                <p className="auth-form__subtitle">
                  We've sent a 6-digit verification code to <strong>{email}</strong>. Enter it along with your new password.
                </p>
              </div>

              <form className="auth-form__body" onSubmit={handleResetPassword} noValidate>
                <InputField
                  id="reset-code"
                  label="6-Digit Reset Code"
                  placeholder="Enter 6-digit code"
                  icon={ICONS.key}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setPasswordErrors(prev => ({ ...prev, code: '' }));
                  }}
                  error={passwordErrors.code}
                  required
                />

                <div className="auth-form__row">
                  <InputField
                    id="new-password"
                    label="New Password"
                    type="password"
                    placeholder="Min. 8 characters"
                    icon={ICONS.lock}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordErrors(prev => ({ ...prev, password: '' }));
                    }}
                    error={passwordErrors.password}
                    required
                  />
                  <InputField
                    id="confirm-new-password"
                    label="Confirm Password"
                    type="password"
                    placeholder="Repeat password"
                    icon={ICONS.lock}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setPasswordErrors(prev => ({ ...prev, confirmPassword: '' }));
                    }}
                    error={passwordErrors.confirmPassword}
                    required
                  />
                </div>

                <PasswordStrength password={password} />

                <button
                  type="submit"
                  className="btn btn-primary auth-form__submit"
                  disabled={loading}
                  aria-busy={loading}
                >
                  {loading ? (
                    <>
                      <span className="auth-form__spinner" aria-hidden="true"></span>
                      Updating Password...
                    </>
                  ) : (
                    'Reset Password'
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
