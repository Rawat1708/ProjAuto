import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import ProjAutoLogo from '../components/ProjAutoLogo';

/**
 * Smooth counter animation hook.
 * Counts from `from` to `to` over `duration` ms using easeOutExpo.
 * Returns the current animated value (integer).
 */
function useCounter(to, duration = 1800, from = 0, startDelay = 0) {
    const [value, setValue] = useState(from);
    const raf = useRef(null);

    useEffect(() => {
        let startTime = null;
        const delayTimer = setTimeout(() => {
            const step = (ts) => {
                if (!startTime) startTime = ts;
                const elapsed = ts - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // easeOutExpo
                const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
                setValue(Math.floor(from + (to - from) * ease));
                if (progress < 1) raf.current = requestAnimationFrame(step);
            };
            raf.current = requestAnimationFrame(step);
        }, startDelay);

        return () => {
            clearTimeout(delayTimer);
            if (raf.current) cancelAnimationFrame(raf.current);
        };
    }, [to, from, duration, startDelay]);

    return value;
}

const IconUser = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
);

const IconLock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
);

const IconShield = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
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

function LoginPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Animated counters — each starts low and counts up to target
    const projectCount  = useCounter(500,  1800,  390,  400);   // 390 → 500
    const taskCount     = useCounter(50000, 2000, 38000, 550);   // 38K → 50K
    const uptimeVal     = useCounter(999,  2200,  970,  700);    // 97.0 → 99.9 (÷10)
    const userCount     = useCounter(1200, 1700,  900,  900);    // 900 → 1,200

    // Remove sidebar body offset so login fills the full viewport
    useEffect(() => {
        document.body.classList.add('login-page');
        return () => document.body.classList.remove('login-page');
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await authAPI.login(formData);
            const data = response.data;

            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify({
                    username: data.username,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    email: data.email,
                    role: data.role,
                }));
                navigate('/dashboard');
            } else {
                setError(data.message || 'Login failed');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid username or password');
        } finally {
            setLoading(false);
        }
    };

    // Format task count as "38K+" style
    const formatTasks = (n) => n >= 1000 ? `${Math.floor(n / 1000)}K+` : `${n}`;
    // Format uptime as "99.9%"
    const formatUptime = (n) => `${Math.floor(n / 10)}.${n % 10}%`;

    return (
        <div className="login-split">

            {/* ══════════════════════════════════════
                LEFT — Construction Site Hero Panel
            ══════════════════════════════════════ */}
            <div className="login-hero">
                <div className="login-hero-overlay" />
                <div className="login-hero-grid" />

                <div className="login-hero-content">

                    {/* Logo — clean, no background card */}
                    <div className="login-hero-logo">
                        <div className="login-hero-logo-wrap">
                            <ProjAutoLogo size="md" />
                        </div>
                    </div>

                    {/* Main body */}
                    <div className="login-hero-body">

                        {/* Live platform badge */}
                        <div className="login-hero-eyebrow">
                            <span className="hero-live-dot" />
                            Integrated Construction ERP · Powered by Tecxed ECI
                        </div>

                        {/* Headline */}
                        <h2 className="login-hero-title">
                            One Platform.<br />
                            <span>Every Milestone.</span>
                        </h2>

                        {/* Tagline */}
                        <p className="login-hero-desc">
                            ProjAuto unifies project scheduling, workforce allocation,
                            procurement, and compliance reporting — giving your team
                            full site visibility from day one to delivery.
                        </p>

                        {/* Animated stats row — 4 KPIs */}
                        <div className="login-hero-stats">
                            <div className="hero-stat">
                                <span className="hero-stat-num">
                                    {projectCount}<span className="hero-stat-suffix">+</span>
                                </span>
                                <span className="hero-stat-lbl">Active Projects</span>
                            </div>
                            <div className="hero-stat-divider" />
                            <div className="hero-stat">
                                <span className="hero-stat-num">
                                    {formatTasks(taskCount)}
                                </span>
                                <span className="hero-stat-lbl">Tasks Completed</span>
                            </div>
                            <div className="hero-stat-divider" />
                            <div className="hero-stat">
                                <span className="hero-stat-num">
                                    {formatUptime(uptimeVal)}
                                </span>
                                <span className="hero-stat-lbl">Platform Uptime</span>
                            </div>
                            <div className="hero-stat-divider" />
                            <div className="hero-stat">
                                <span className="hero-stat-num">
                                    {userCount.toLocaleString()}<span className="hero-stat-suffix">+</span>
                                </span>
                                <span className="hero-stat-lbl">Active Users</span>
                            </div>
                        </div>

                        {/* Feature list — 2 columns */}
                        <ul className="login-features">
                            <li><span className="feat-check">✓</span>Project &amp; Work Order Management</li>
                            <li><span className="feat-check">✓</span>Role-based Access &amp; Permissions</li>
                            <li><span className="feat-check">✓</span>Real-time Site Progress Analytics</li>
                            <li><span className="feat-check">✓</span>Regulatory Audit &amp; Compliance Trails</li>
                        </ul>
                    </div>

                    {/* Footer — system status + copyright */}
                    <div className="login-hero-footer">
                        <div className="hero-site-status">
                            <span className="hero-status-dot" />
                            <span>All systems operational &nbsp;·&nbsp; Last checked: just now</span>
                        </div>
                        <span>© 2026 ProjAuto by Tecxed ECI &nbsp;·&nbsp; Enterprise Edition v2.0</span>
                    </div>
                </div>
            </div>

            {/* ══════════════════════════════════════
                RIGHT — Login Form Panel
            ══════════════════════════════════════ */}
            <div className="login-form-panel">
                <div className="login-form-inner">
                    <div className="login-form-body">

                        {/* Pill badge */}
                        <div className="login-form-badge">
                            <span className="badge-dot" />
                            Secure Site Access Portal
                        </div>

                        <h1 className="login-form-title">Welcome <span className="login-form-title-accent">Back</span></h1>
                        <p className="login-form-sub">
                            Sign in to your ProjAuto workspace to continue
                        </p>

                        <div className="login-form-divider" />

                        {error && <div className="error-message">{error}</div>}

                        <form onSubmit={handleSubmit} className="auth-form">
                            <div className="login-input-group">
                                <label className="login-input-label">Username</label>
                                <div className="login-input-row">
                                    <span className="login-input-icon"><IconUser /></span>
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="Enter your username"
                                        required
                                        autoFocus
                                        className="login-input"
                                    />
                                </div>
                            </div>
                            <div className="login-input-group">
                                <label className="login-input-label">Password</label>
                                <div className="login-input-row">
                                    <span className="login-input-icon"><IconLock /></span>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Enter your password"
                                        required
                                        className="login-input"
                                    />
                                    <button
                                        type="button"
                                        className="login-pw-toggle"
                                        onClick={() => setShowPassword(v => !v)}
                                        tabIndex={-1}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? <IconEyeOff /> : <IconEye />}
                                    </button>
                                </div>
                            </div>
                            <div className="login-form-actions">
                                <button type="button" className="login-forgot" onClick={() => navigate('/forgot-password')}>
                                    Forgot password?
                                </button>
                            </div>
                            <button
                                type="submit"
                                className="btn-primary login-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <span className="btn-loading">
                                        <span className="spinner" />
                                        Signing in...
                                    </span>
                                ) : 'Sign In'}
                            </button>
                        </form>

                        <div className="login-form-footer">
                            <div className="login-secure-badge">
                                <IconShield />
                                Restricted to authorised personnel only
                            </div>
                            <p className="login-version">ProjAuto v2.0 &nbsp;·&nbsp; Build 2026.03</p>
                        </div>

                    </div>
                </div>
            </div>

        </div>
    );
}

export default LoginPage;
