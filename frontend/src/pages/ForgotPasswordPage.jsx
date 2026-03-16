import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import ProjAutoLogo from '../components/ProjAutoLogo';

const IconMail = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
    </svg>
);

const IconArrowLeft = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
);

function ForgotPasswordPage() {
    const navigate = useNavigate();
    const [usernameOrEmail, setUsernameOrEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    useEffect(() => {
        document.body.classList.add('login-page');
        return () => document.body.classList.remove('login-page');
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!usernameOrEmail.trim()) {
            setError('Please enter your username or email address.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await authAPI.forgotPassword({ usernameOrEmail: usernameOrEmail.trim() });
            setSent(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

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
                        <div className="login-hero-eyebrow">Account Security</div>
                        <h2 className="login-hero-title">
                            Forgot<br />
                            <span>Password?</span>
                        </h2>
                        <p className="login-hero-desc">
                            No worries — enter your username or email and we will
                            send you a secure link to reset your password.
                        </p>
                        <ul className="login-hero-features">
                            <li>Secure UUID reset link</li>
                            <li>Link expires after 24 hours</li>
                            <li>One-time use only</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* ══ RIGHT — Form Panel ══ */}
            <div className="login-form-panel">
                <div className="login-form-inner">
                    <div className="login-form-body">

                        {sent ? (
                            /* ── Success state ── */
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ color: 'var(--accent)', marginBottom: '16px' }}>
                                    <IconCheckCircle />
                                </div>
                                <h2 className="login-form-title" style={{ marginBottom: '12px' }}>
                                    Check your <span className="login-form-title-accent">inbox</span>
                                </h2>
                                <p className="login-form-sub" style={{ marginBottom: '32px' }}>
                                    A password reset link has been sent to the email address
                                    associated with <strong>{usernameOrEmail}</strong>.
                                    <br /><br />
                                    The link will expire in <strong>24 hours</strong>.
                                </p>
                                <button
                                    className="login-btn"
                                    onClick={() => navigate('/login')}
                                >
                                    Back to Login
                                </button>
                                <p style={{ marginTop: '20px', fontSize: '13px', color: 'var(--text-muted)' }}>
                                    Did not receive it?{' '}
                                    <button
                                        onClick={() => { setSent(false); setUsernameOrEmail(''); }}
                                        style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: '600', fontSize: '13px', padding: 0 }}
                                    >
                                        Try again
                                    </button>
                                </p>
                            </div>
                        ) : (
                            /* ── Form state ── */
                            <>
                                <div className="login-form-badge">
                                    <span>Password Recovery</span>
                                </div>

                                <h2 className="login-form-title">
                                    Reset your <span className="login-form-title-accent">Password</span>
                                </h2>
                                <p className="login-form-sub">
                                    Enter your username or email address and we will send you a
                                    link to reset your password.
                                </p>

                                <div className="login-form-divider" />

                                {error && (
                                    <div className="login-error" role="alert">
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} noValidate>
                                    <div className="login-field-group">
                                        <label className="login-label" htmlFor="usernameOrEmail">
                                            Username or Email
                                        </label>
                                        <div className="login-input-row">
                                            <span className="login-input-icon"><IconMail /></span>
                                            <input
                                                id="usernameOrEmail"
                                                className="login-input"
                                                type="text"
                                                placeholder="Enter your username or email"
                                                value={usernameOrEmail}
                                                onChange={(e) => { setUsernameOrEmail(e.target.value); setError(''); }}
                                                autoFocus
                                                autoComplete="username"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="login-btn"
                                        disabled={loading}
                                    >
                                        {loading ? 'Sending…' : 'Send Reset Link'}
                                    </button>
                                </form>

                                <div className="login-form-actions" style={{ marginTop: '20px', justifyContent: 'center' }}>
                                    <button
                                        className="login-forgot"
                                        onClick={() => navigate('/login')}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    >
                                        <IconArrowLeft />
                                        Back to Login
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPasswordPage;
