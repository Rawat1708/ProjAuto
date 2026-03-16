import { useState, useEffect } from 'react';
import { superAdminAPI } from '../services/api';
import Navbar from '../components/Navbar';

const ACTION_COLORS = {
    CREATE_COMPANY: '#3b82f6',
    CREATE_BRANCH: '#3b82f6',
    CREATE_DEPT: '#3b82f6',
    CREATE_MENU: '#8b5cf6',
    CREATE_PROJECT: '#06b6d4',
    CREATE_TASK: '#10b981',
    CREATE_NOTIFICATION: '#f59e0b',
    UPDATE_PROFILE: '#6366f1',
    CHANGE_PASSWORD: '#ef4444',
    UPDATE_NOTIFICATION: '#f59e0b',
    UPDATE_TASK_STATUS: '#10b981',
};

const ENTITY_TYPES = ['ALL', 'USER', 'COMPANY', 'BRANCH', 'DEPARTMENT', 'MENU', 'PROJECT', 'TASK', 'NOTIFICATION'];

function ActionBadge({ action }) {
    const color = ACTION_COLORS[action] || '#64748b';
    return (
        <span style={{
            background: color + '22', color, border: `1px solid ${color}55`,
            padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
            letterSpacing: 0.5, whiteSpace: 'nowrap'
        }}>
            {action.replace(/_/g, ' ')}
        </span>
    );
}

function EntityBadge({ type }) {
    const map = {
        USER: '#6366f1', COMPANY: '#3b82f6', BRANCH: '#0ea5e9', DEPARTMENT: '#14b8a6',
        MENU: '#8b5cf6', PROJECT: '#f59e0b', TASK: '#10b981', NOTIFICATION: '#f97316'
    };
    const color = map[type] || '#64748b';
    return (
        <span style={{
            background: color + '22', color, border: `1px solid ${color}55`,
            padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 500
        }}>
            {type}
        </span>
    );
}

export default function AuditLogsPage() {
    const [logs, setLogs] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [entityFilter, setEntityFilter] = useState('ALL');

    useEffect(() => { fetchLogs(); }, []);

    useEffect(() => {
        let res = logs;
        if (entityFilter !== 'ALL') res = res.filter(l => l.entityType === entityFilter);
        if (search.trim()) {
            const q = search.trim().toLowerCase();
            res = res.filter(l =>
                l.action?.toLowerCase().includes(q) ||
                l.entityName?.toLowerCase().includes(q) ||
                l.performedBy?.toLowerCase().includes(q) ||
                l.description?.toLowerCase().includes(q)
            );
        }
        setFiltered(res);
    }, [logs, search, entityFilter]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await superAdminAPI.getAuditLogs();
            setLogs(res.data || []);
        } catch {
            setError('Failed to load audit logs');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (str) => {
        if (!str) return '—';
        try {
            return new Date(str).toLocaleString('en-GB', {
                day: '2-digit', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch { return str; }
    };

    return (
        <div className="page-container">
            <Navbar />
            <main className="page-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Audit Logs</h1>
                        <p className="page-subtitle">Track all SuperAdmin actions across the platform</p>
                    </div>
                    <button className="btn-primary" onClick={fetchLogs}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
                            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 21.49 15" />
                        </svg>
                        Refresh
                    </button>
                </div>

                {/* Summary chips */}
                <div className="task-stats-row" style={{ marginBottom: 24 }}>
                    <div className="task-stat-chip">
                        <span className="tsc-value">{logs.length}</span>
                        <span className="tsc-label">Total Actions</span>
                    </div>
                    <div className="task-stat-chip tsc-done">
                        <span className="tsc-value">{logs.filter(l => l.status === 'SUCCESS').length}</span>
                        <span className="tsc-label">Successful</span>
                    </div>
                    <div className="task-stat-chip tsc-critical">
                        <span className="tsc-value">{logs.filter(l => l.status === 'FAILED').length}</span>
                        <span className="tsc-label">Failed</span>
                    </div>
                    <div className="task-stat-chip tsc-pending">
                        <span className="tsc-value">{[...new Set(logs.map(l => l.entityType))].filter(Boolean).length}</span>
                        <span className="tsc-label">Entity Types</span>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="filter-bar">
                    <select className="filter-select" value={entityFilter} onChange={e => setEntityFilter(e.target.value)}>
                        {ENTITY_TYPES.map(t => <option key={t} value={t}>{t === 'ALL' ? 'All Entities' : t}</option>)}
                    </select>
                    <input
                        className="filter-search"
                        placeholder="Search by action, entity, user, description..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner" />
                        <p>Loading audit logs...</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Action</th>
                                    <th>Entity Type</th>
                                    <th>Entity Name</th>
                                    <th>Description</th>
                                    <th>Performed By</th>
                                    <th>Performed At</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan="8" className="members-empty">No audit logs found</td></tr>
                                ) : (
                                    filtered.map((log, idx) => (
                                        <tr key={log.id}>
                                            <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{idx + 1}</td>
                                            <td><ActionBadge action={log.action} /></td>
                                            <td><EntityBadge type={log.entityType} /></td>
                                            <td className="task-cell-title">{log.entityName || '—'}</td>
                                            <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{log.description || '—'}</td>
                                            <td>
                                                <span className="assignee-chip">{log.performedBy}</span>
                                            </td>
                                            <td style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                                                {formatDate(log.performedAt)}
                                            </td>
                                            <td>
                                                <span className={log.status === 'SUCCESS' ? 'badge badge-active' : 'badge badge-inactive'}>
                                                    {log.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}
