import { useState, useEffect } from 'react';
import { superAdminAPI } from '../services/api';
import Navbar from '../components/Navbar';

function StatBlock({ label, value, color }) {
    return (
        <div className="report-stat-block" style={{ borderLeft: `3px solid ${color}` }}>
            <span className="rsb-value" style={{ color }}>{value}</span>
            <span className="rsb-label">{label}</span>
        </div>
    );
}

function ProgressBar({ value, max, color }) {
    const pct = max > 0 ? Math.min(100, Math.round(value / max * 100)) : 0;
    return (
        <div className="report-progress-track">
            <div className="report-progress-fill" style={{ width: `${pct}%`, background: color }} />
        </div>
    );
}

export default function ReportsPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => { fetchReports(); }, []);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await superAdminAPI.getReports();
            setData(res.data);
        } catch {
            setError('Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="page-container">
                <Navbar />
                <main className="page-main">
                    <div className="loading-container"><div className="loading-spinner" /><p>Loading reports...</p></div>
                </main>
            </div>
        );
    }

    return (
        <div className="page-container">
            <Navbar />
            <main className="page-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Reports & Analytics</h1>
                        <p className="page-subtitle">Platform-wide statistics and performance overview</p>
                    </div>
                    <button className="btn-primary" onClick={fetchReports}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
                            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 21.49 15" />
                        </svg>
                        Refresh
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                {data && (
                    <>
                        {/* Overview Row */}
                        <div className="report-section-grid">
                            {/* Tasks Breakdown */}
                            <div className="report-card">
                                <h3 className="report-card-title">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                                    </svg>
                                    Tasks Breakdown
                                </h3>
                                <div className="report-stat-grid">
                                    <StatBlock label="Total" value={data.tasksTotal} color="#64748b" />
                                    <StatBlock label="To Do" value={data.tasksTodo} color="#6366f1" />
                                    <StatBlock label="In Progress" value={data.tasksInProgress} color="#f59e0b" />
                                    <StatBlock label="In Review" value={data.tasksInReview} color="#06b6d4" />
                                    <StatBlock label="Done" value={data.tasksDone} color="#10b981" />
                                    <StatBlock label="Cancelled" value={data.tasksCancelled} color="#ef4444" />
                                </div>
                                {data.tasksTotal > 0 && (
                                    <div style={{ marginTop: 16 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                                            <span>Completion rate</span>
                                            <span style={{ color: '#10b981', fontWeight: 600 }}>
                                                {Math.round(data.tasksDone / data.tasksTotal * 100)}%
                                            </span>
                                        </div>
                                        <ProgressBar value={data.tasksDone} max={data.tasksTotal} color="#10b981" />
                                    </div>
                                )}
                            </div>

                            {/* Projects Breakdown */}
                            <div className="report-card">
                                <h3 className="report-card-title">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
                                    </svg>
                                    Projects Breakdown
                                </h3>
                                <div className="report-stat-grid">
                                    <StatBlock label="Total" value={data.projectsTotal} color="#64748b" />
                                    <StatBlock label="Active" value={data.projectsActive} color="#10b981" />
                                    <StatBlock label="On Hold" value={data.projectsOnHold} color="#f59e0b" />
                                    <StatBlock label="Completed" value={data.projectsCompleted} color="#3b82f6" />
                                    <StatBlock label="Inactive" value={data.projectsInactive} color="#64748b" />
                                </div>
                                {data.projectsTotal > 0 && (
                                    <div style={{ marginTop: 16 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                                            <span>Completed projects</span>
                                            <span style={{ color: '#3b82f6', fontWeight: 600 }}>
                                                {Math.round(data.projectsCompleted / data.projectsTotal * 100)}%
                                            </span>
                                        </div>
                                        <ProgressBar value={data.projectsCompleted} max={data.projectsTotal} color="#3b82f6" />
                                    </div>
                                )}
                            </div>

                            {/* Users & Companies */}
                            <div className="report-card">
                                <h3 className="report-card-title">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                                    </svg>
                                    Users & Companies
                                </h3>
                                <div className="report-stat-grid">
                                    <StatBlock label="Total Users" value={data.usersTotal} color="#6366f1" />
                                    <StatBlock label="Enabled" value={data.usersEnabled} color="#10b981" />
                                    <StatBlock label="Disabled" value={data.usersDisabled} color="#ef4444" />
                                    <StatBlock label="Companies" value={data.companiesTotal} color="#3b82f6" />
                                    <StatBlock label="Active Cos." value={data.companiesActive} color="#06b6d4" />
                                </div>
                                {data.usersTotal > 0 && (
                                    <div style={{ marginTop: 16 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                                            <span>Active user rate</span>
                                            <span style={{ color: '#10b981', fontWeight: 600 }}>
                                                {Math.round(data.usersEnabled / data.usersTotal * 100)}%
                                            </span>
                                        </div>
                                        <ProgressBar value={data.usersEnabled} max={data.usersTotal} color="#10b981" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Per-Project Task Stats */}
                        {data.projectTaskStats && data.projectTaskStats.length > 0 && (
                            <div className="report-full-card">
                                <h3 className="report-card-title">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
                                        <line x1="6" y1="20" x2="6" y2="14"/>
                                    </svg>
                                    Task Completion per Project
                                </h3>
                                <div className="table-container" style={{ marginTop: 16 }}>
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Project</th>
                                                <th>Status</th>
                                                <th>Total Tasks</th>
                                                <th>Done</th>
                                                <th>Pending</th>
                                                <th>Completion</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.projectTaskStats.map(p => (
                                                <tr key={p.projectId}>
                                                    <td className="task-cell-title">{p.projectName}</td>
                                                    <td>
                                                        <span className={`badge ${p.projectStatus === 'ACTIVE' ? 'badge-active' : p.projectStatus === 'COMPLETED' ? 'badge-enabled' : 'badge-inactive'}`}>
                                                            {p.projectStatus}
                                                        </span>
                                                    </td>
                                                    <td>{p.totalTasks}</td>
                                                    <td style={{ color: '#10b981', fontWeight: 600 }}>{p.doneTasks}</td>
                                                    <td style={{ color: '#f59e0b' }}>{p.pendingTasks}</td>
                                                    <td style={{ minWidth: 160 }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                            <div style={{ flex: 1 }}>
                                                                <ProgressBar value={p.doneTasks} max={p.totalTasks} color="#10b981" />
                                                            </div>
                                                            <span style={{ fontSize: 12, color: '#10b981', fontWeight: 600, minWidth: 36 }}>
                                                                {p.completionPercent}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* User Task Stats */}
                        {data.userTaskStats && data.userTaskStats.length > 0 && (
                            <div className="report-full-card">
                                <h3 className="report-card-title">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                                    </svg>
                                    Top Assignees by Task Volume
                                </h3>
                                <div className="table-container" style={{ marginTop: 16 }}>
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>User</th>
                                                <th>Username</th>
                                                <th>Assigned</th>
                                                <th>Done</th>
                                                <th>Completion</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.userTaskStats.map((u, idx) => (
                                                <tr key={u.userId}>
                                                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{idx + 1}</td>
                                                    <td>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <div style={{
                                                                width: 30, height: 30, borderRadius: '50%',
                                                                background: 'var(--accent-gradient)',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0
                                                            }}>
                                                                {u.userDisplayName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                            </div>
                                                            <span>{u.userDisplayName}</span>
                                                        </div>
                                                    </td>
                                                    <td><span className="assignee-chip">{u.userLogin}</span></td>
                                                    <td style={{ fontWeight: 600 }}>{u.totalAssigned}</td>
                                                    <td style={{ color: '#10b981', fontWeight: 600 }}>{u.doneCount}</td>
                                                    <td style={{ minWidth: 140 }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                            <div style={{ flex: 1 }}>
                                                                <ProgressBar value={u.doneCount} max={u.totalAssigned} color="#6366f1" />
                                                            </div>
                                                            <span style={{ fontSize: 12, color: '#6366f1', fontWeight: 600, minWidth: 36 }}>
                                                                {u.totalAssigned > 0 ? Math.round(u.doneCount / u.totalAssigned * 100) : 0}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
