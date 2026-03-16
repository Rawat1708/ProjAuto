import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { superAdminAPI } from '../services/api';
import Navbar from '../components/Navbar';

/* ─── Animated counter hook ─── */
function useCountUp(target, duration = 1100) {
    const [count, setCount] = useState(0);
    const rafRef = useRef(null);
    useEffect(() => {
        const end = parseInt(target) || 0;
        if (!end) { setCount(0); return; }
        let startTime = null;
        const tick = (ts) => {
            if (!startTime) startTime = ts;
            const progress = Math.min((ts - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);  // ease-out-cubic
            setCount(Math.round(eased * end));
            if (progress < 1) rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafRef.current);
    }, [target, duration]);
    return count;
}

/* ─── Animated KPI number component ─── */
function KPI({ value, suffix = '', className = '' }) {
    const n = useCountUp(value);
    return <span className={`stat-value ${className}`}>{n}{suffix}</span>;
}

function DashboardPage() {
    const navigate = useNavigate();
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => { fetchDashboard(); }, []);

    const fetchDashboard = async () => {
        try {
            const response = await superAdminAPI.getDashboard();
            setDashboard(response.data);
        } catch (err) {
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const getGreeting = () => {
        const h = new Date().getHours();
        if (h < 6)  return 'Late Night';
        if (h < 12) return 'Good Morning';
        if (h < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    const getGreetingEmoji = () => {
        const h = new Date().getHours();
        if (h < 6)  return '🌙';
        if (h < 12) return '🏗️';
        if (h < 17) return '🦺';
        return '🔦';
    };

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="page-container">
            <Navbar />

            <main className="page-main">
                {/* ── SAP Dashboard Header ── */}
                <div className="dashboard-header">
                    <div>
                        <h1>{getGreeting()}, {user.firstName}! {getGreetingEmoji()}</h1>
                        <p className="dashboard-subtitle">
                            {today} &nbsp;·&nbsp; Construction Platform Command Centre
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="badge-superadmin">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                            SuperAdmin
                        </span>
                    </div>
                </div>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading command centre data…</p>
                    </div>
                ) : (
                    <>
                        {/* ── KPI Tiles ── */}
                        <div className="stats-grid">
                            <div className="stat-card stat-card-users enter-1">
                                <div className="stat-icon">
                                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                                        <circle cx="9" cy="7" r="4"/>
                                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                                    </svg>
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Total Users</span>
                                    <KPI value={dashboard?.totalUsers} />
                                </div>
                            </div>

                            <div className="stat-card stat-card-roles enter-2">
                                <div className="stat-icon">
                                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                                    </svg>
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Roles</span>
                                    <KPI value={dashboard?.totalRoles} />
                                </div>
                            </div>

                            <div className="stat-card stat-card-status enter-3">
                                <div className="stat-icon">
                                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                                    </svg>
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Active Users</span>
                                    <KPI value={dashboard?.activeUsers} className="stat-value-active" />
                                </div>
                            </div>

                            <div className="stat-card stat-card-admin enter-4">
                                <div className="stat-icon">
                                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>
                                    </svg>
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Logged In As</span>
                                    <span className="stat-value stat-value-sm">{dashboard?.superAdminName || user.username}</span>
                                </div>
                            </div>

                            <div className="stat-card stat-card-companies enter-5">
                                <div className="stat-icon">
                                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                                        <polyline points="9 22 9 12 15 12 15 22"/>
                                    </svg>
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Companies</span>
                                    <KPI value={dashboard?.totalCompanies} />
                                </div>
                            </div>

                            <div className="stat-card stat-card-projects enter-6">
                                <div className="stat-icon">
                                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="2" y="3" width="20" height="14" rx="2"/>
                                        <line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
                                    </svg>
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Projects</span>
                                    <KPI value={dashboard?.totalProjects} />
                                </div>
                            </div>

                            <div className="stat-card stat-card-tasks enter-7">
                                <div className="stat-icon">
                                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="9 11 12 14 22 4"/>
                                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                                    </svg>
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Tasks</span>
                                    <KPI value={dashboard?.totalTasks} />
                                    <span className="stat-sub">{dashboard?.pendingTasks ?? 0} pending</span>
                                </div>
                            </div>
                        </div>

                        {/* ── Quick Actions ── */}
                        <div className="section-header">
                            <h2>Module Hub</h2>
                            <p>Navigate to any module from your command centre</p>
                        </div>
                        <div className="actions-grid">
                            {[
                                { icon: '👥', label: 'Manage Users',       desc: 'Create, edit, and manage user accounts',                  path: '/users',         delay: 'enter-1' },
                                { icon: '🛡️', label: 'Manage Roles',       desc: 'Create and assign roles to users',                        path: '/roles',         delay: 'enter-2' },
                                { icon: '🏗️', label: 'Companies',           desc: 'Manage companies, branches and departments',              path: '/companies',     delay: 'enter-3' },
                                { icon: '🌐', label: 'Geography',           desc: 'Manage regions, countries, states, cities and zones',     path: '/demographics',  delay: 'enter-4' },
                                { icon: '⚙️', label: 'Master Data',          desc: 'UOM categories, units, machine categories, currencies',    path: '/master-data',   delay: 'enter-5' },
                                { icon: '🔐', label: 'Menus & Privileges',  desc: 'Manage menus and role-based access privileges',           path: '/menus',         delay: 'enter-5' },
                                { icon: '📐', label: 'Projects',            desc: 'Create and manage construction projects',                 path: '/projects',      delay: 'enter-6' },
                                { icon: '✅', label: 'Tasks',               desc: 'View and manage tasks across all projects',               path: '/tasks',         delay: 'enter-7' },
                                { icon: '📊', label: 'Reports',             desc: 'Analytics, completion stats and performance overview',    path: '/reports',       delay: 'enter-8' },
                                { icon: '🔔', label: 'Notifications',       desc: 'Post and manage system-wide announcements',               path: '/notifications', delay: 'enter-9' },
                                { icon: '📋', label: 'Audit Logs',          desc: 'Track every SuperAdmin action across the platform',       path: '/audit-logs',    delay: 'enter-10' },
                                { icon: '👤', label: 'My Profile',          desc: 'Edit your account info and change your password',         path: '/profile',       delay: 'enter-1' },
                            ].map(({ icon, label, desc, path, delay }) => (
                                <div key={path} className={`action-card action-card-active ${delay}`} onClick={() => navigate(path)}>
                                    <div className="action-icon">{icon}</div>
                                    <h3>{label}</h3>
                                    <p>{desc}</p>
                                    <span className="action-go-badge">Open →</span>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}

export default DashboardPage;
