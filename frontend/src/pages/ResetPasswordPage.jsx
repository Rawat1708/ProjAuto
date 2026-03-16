import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI } from '../services/api';
import ProjAutoLogo from '../components/ProjAutoLogo';

const IconLock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
);

const IconEye = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const IconEyeOff = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
);

const IconAlertCircle = () => (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
);

function ResetPasswordPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [validating, setValidating] = useState(true);
    const [tokenError, setTokenError] = useState('');
    const [username, setUsername] = useState('');

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [formError, setFormError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        document.body.classList.add('login-page');
        return () => document.body.classList.remove('login-page');
    }, []);

    // Validate the token as soon as the page loads
    useEffect(() => {
        if (!token) {
            setTokenError('No reset token found. Please use the link from your email.');
            setValidating(false);
            return;
        }
        authAPI.validateResetToken({ token })
            .then((res) => {
                setUsername(res.data.username || '');
                setValidating(false);
            })
            .catch((err) => {
                setTokenError(err.response?.data?.message || 'Invalid or expired link.');
                setValidating(false);
            });
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        if (newPassword.length < 8) {
            setFormError('Password must be at least 8 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setFormError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            await authAPI.resetPassword({ token, newPassword, confirmPassword });
            setSuccess(true);
        } catch (err) {
            setFormError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const isSetup = true; // We show the same page for both setup and reset

    return (
        <div className="login-split">

            {/* ══ LEFT — Hero Panel ══ */}
            <div className="login-hero">
                <div className="login-hero-overlay" />
                <div className="login-hero-content">
                    <div className="login-hero-logo">
                        <div className="login-hero-logo-wrap">
                            <ProjAutoLogo size="md" />
                        </div>
                    </div>
                    <div className="login-hero-body">
                        <div className="login-hero-eyebrow">Secure Your Account</div>
                        <h2 className="login-hero-title">
                            Create a<br />
                            <span>Strong Password</span>
                        </h2>
                        <p className="login-hero-desc">
                            Your password protects your projects, team data, and company
                            information. Choose something memorable but hard to guess.
                        </p>
                        <ul className="login-hero-features">
                            <li>At least 8 characters</li>
                            <li>Mix of letters and numbers</li>
                            <li>Avoid common passwords</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* ══ RIGHT — Form Panel ══ */}
            <div className="login-form-panel">
                <div className="login-form-inner">
                    <div className="login-form-body">

                        {validating ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
                                <p>Validating your reset link…</p>
                            </div>
                        ) : tokenError ? (
                            /* ── Invalid / expired token ── */
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ color: '#e74c3c', marginBottom: '16px' }}>
                                    <IconAlertCircle />
                                </div>
                                <h2 className="login-form-title" style={{ marginBottom: '12px' }}>
                                    Link <span className="login-form-title-accent">Expired</span>
                                </h2>
                                <p className="login-form-sub" style={{ marginBottom: '32px' }}>
                                    {tokenError}
                                </p>
                                <button className="login-btn" onClick={() => navigate('/forgot-password')}>
                                    Request a New Link
                                </button>
                                <p style={{ marginTop: '16px', fontSize: '13px', color: 'var(--text-muted)' }}>
                                    <button
                                        onClick={() => navigate('/login')}
                                        style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: '600', fontSize: '13px', padding: 0 }}
                                    >
                                        Back to Login
                                    </button>
                                </p>
                            </div>
                        ) : success ? (
                            /* ── Success ── */
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ color: 'var(--accent)', marginBottom: '16px' }}>
                                    <IconCheckCircle />
                                </div>
                                <h2 className="login-form-title" style={{ marginBottom: '12px' }}>
                                    Password <span className="login-form-title-accent">Set!</span>
                                </h2>
                                <p className="login-form-sub" style={{ marginBottom: '32px' }}>
                                    Your password has been updated successfully.
                                    You can now log in with your new credentials.
                                </p>
                                <button className="login-btn" onClick={() => navigate('/login')}>
                                    Go to Login
                                </button>
                            </div>
                        ) : (
                            /* ── Password form ── */
                            <>
                                <div className="login-form-badge">
                                    <span>{username ? `Welcome, ${username}` : 'Set New Password'}</span>
                                </div>

                                <h2 className="login-form-title">
                                    Choose your{' '}
                                    <span className="login-form-title-accent">Password</span>
                                </h2>
                                <p className="login-form-sub">
                                    Enter a strong password below to secure your account.
                                </p>

                                <div className="login-form-divider" />

                                {formError && (
                                    <div className="login-error" role="alert">
                                        {formError}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} noValidate>
                                    {/* New password */}
                                    <div className="login-field-group">
                                        <label className="login-label" htmlFor="newPassword">
                                            New Password
                                        </label>
                                        <div className="login-input-row">
                                            <span className="login-input-icon"><IconLock /></span>
                                            <input
                                                id="newPassword"
                                                className="login-input"
                                                type={showNew ? 'text' : 'password'}
                                                placeholder="At least 8 characters"
                                                value={newPassword}
                                                onChange={(e) => { setNewPassword(e.target.value); setFormError(''); }}
                                                autoFocus
                                                autoComplete="new-password"
                                            />
                                            <button
                                                type="button"
                                                className="login-pw-toggle"
                                                onClick={() => setShowNew(v => !v)}
                                                aria-label={showNew ? 'Hide password' : 'Show password'}
                                            >
                                                {showNew ? <IconEyeOff /> : <IconEye />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Confirm password */}
                                    <div className="login-field-group">
                                        <label className="login-label" htmlFor="confirmPassword">
                                            Confirm Password
                                        </label>
                                        <div className="login-input-row">
                                            <span className="login-input-icon"><IconLock /></span>
                                            <input
                                                id="confirmPassword"
                                                className="login-input"
                                                type={showConfirm ? 'text' : 'password'}
                                                placeholder="Repeat your password"
                                                value={confirmPassword}
                                                onChange={(e) => { setConfirmPassword(e.target.value); setFormError(''); }}
                                                autoComplete="new-password"
                                            />
                                            <button
                                                type="button"
                                                className="login-pw-toggle"
                                                onClick={() => setShowConfirm(v => !v)}
                                                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                                            >
                                                {showConfirm ? <IconEyeOff /> : <IconEye />}
                                            </button>
                                        </div>
                                    </div>

                                    <button type="submit" className="login-btn" disabled={loading}>
                                        {loading ? 'Saving…' : 'Set Password'}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ResetPasswordPage;
