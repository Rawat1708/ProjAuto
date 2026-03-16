import { useState, useEffect } from 'react';
import { superAdminAPI } from '../services/api';
import Navbar from '../components/Navbar';

const TYPE_COLORS = {
    INFO: { bg: '#3b82f622', text: '#3b82f6', border: '#3b82f655' },
    WARNING: { bg: '#f59e0b22', text: '#f59e0b', border: '#f59e0b55' },
    CRITICAL: { bg: '#ef444422', text: '#ef4444', border: '#ef444455' },
    MAINTENANCE: { bg: '#8b5cf622', text: '#8b5cf6', border: '#8b5cf655' },
};

const NOTIFICATION_TYPES = ['INFO', 'WARNING', 'CRITICAL', 'MAINTENANCE'];

function TypeBadge({ type }) {
    const c = TYPE_COLORS[type] || TYPE_COLORS.INFO;
    return (
        <span style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}`, padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
            {type}
        </span>
    );
}

function TypeIcon({ type }) {
    if (type === 'WARNING') return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
    );
    if (type === 'CRITICAL') return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
    );
    if (type === 'MAINTENANCE') return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
            <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M12 2v2M12 20v2M2 12h2M20 12h2M4.93 19.07l1.41-1.41M19.07 19.07l-1.41-1.41"/>
        </svg>
    );
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
    );
}

const EMPTY_FORM = { title: '', message: '', notificationType: 'INFO', expiryDate: '' };

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);
    const [filter, setFilter] = useState('ALL');

    useEffect(() => { fetchNotifications(); }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await superAdminAPI.getNotifications();
            setNotifications(res.data || []);
        } catch {
            setError('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        setFormError('');
        if (!form.title.trim() || !form.message.trim()) {
            setFormError('Title and message are required');
            return;
        }
        setSaving(true);
        try {
            await superAdminAPI.createNotification(form);
            setShowModal(false);
            setForm(EMPTY_FORM);
            fetchNotifications();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to create notification');
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (n) => {
        const newStatus = n.notificationStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        try {
            await superAdminAPI.updateNotificationStatus(n.id, newStatus);
            fetchNotifications();
        } catch {
            alert('Failed to update status');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this notification?')) return;
        try {
            await superAdminAPI.deleteNotification(id);
            fetchNotifications();
        } catch {
            alert('Failed to delete notification');
        }
    };

    const formatDate = (str) => {
        if (!str) return '—';
        try {
            return new Date(str).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch { return str; }
    };

    const displayed = filter === 'ALL' ? notifications : notifications.filter(n => n.notificationStatus === filter);
    const activeCount = notifications.filter(n => n.notificationStatus === 'ACTIVE').length;
    const inactiveCount = notifications.filter(n => n.notificationStatus === 'INACTIVE').length;

    return (
        <div className="page-container">
            <Navbar />
            <main className="page-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Notifications</h1>
                        <p className="page-subtitle">Manage system-wide announcements and alerts</p>
                    </div>
                    <button className="btn-primary" onClick={() => { setShowModal(true); setFormError(''); setForm(EMPTY_FORM); }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                        </svg>
                        New Notification
                    </button>
                </div>

                {/* Stat chips */}
                <div className="task-stats-row" style={{ marginBottom: 24 }}>
                    <div className="task-stat-chip">
                        <span className="tsc-value">{notifications.length}</span>
                        <span className="tsc-label">Total</span>
                    </div>
                    <div className="task-stat-chip tsc-done">
                        <span className="tsc-value">{activeCount}</span>
                        <span className="tsc-label">Active</span>
                    </div>
                    <div className="task-stat-chip tsc-pending">
                        <span className="tsc-value">{inactiveCount}</span>
                        <span className="tsc-label">Inactive</span>
                    </div>
                    <div className="task-stat-chip tsc-critical">
                        <span className="tsc-value">{notifications.filter(n => n.notificationType === 'CRITICAL').length}</span>
                        <span className="tsc-label">Critical</span>
                    </div>
                </div>

                {/* Filter */}
                <div className="filter-bar">
                    {['ALL', 'ACTIVE', 'INACTIVE'].map(s => (
                        <button
                            key={s}
                            className={filter === s ? 'btn-primary' : 'btn-secondary'}
                            style={{ padding: '6px 16px', fontSize: 13 }}
                            onClick={() => setFilter(s)}
                        >
                            {s === 'ALL' ? 'All' : s}
                        </button>
                    ))}
                </div>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading-container"><div className="loading-spinner" /><p>Loading notifications...</p></div>
                ) : (
                    <div className="notif-grid">
                        {displayed.length === 0 ? (
                            <div className="members-empty" style={{ gridColumn: '1/-1' }}>No notifications found</div>
                        ) : (
                            displayed.map(n => {
                                const c = TYPE_COLORS[n.notificationType] || TYPE_COLORS.INFO;
                                const isActive = n.notificationStatus === 'ACTIVE';
                                return (
                                    <div key={n.id} className={`notif-card${!isActive ? ' notif-inactive' : ''}`} style={{ borderTop: `3px solid ${c.text}` }}>
                                        <div className="notif-card-header">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <TypeIcon type={n.notificationType} />
                                                <TypeBadge type={n.notificationType} />
                                            </div>
                                            <span className={`badge ${isActive ? 'badge-active' : 'badge-inactive'}`}>
                                                {n.notificationStatus}
                                            </span>
                                        </div>
                                        <h3 className="notif-title">{n.title}</h3>
                                        <p className="notif-message">{n.message}</p>
                                        <div className="notif-footer">
                                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                By {n.createdBy} · {formatDate(n.createdDate)}
                                                {n.expiryDate && ` · Expires ${formatDate(n.expiryDate)}`}
                                            </span>
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                <button
                                                    className={isActive ? 'btn-warning' : 'btn-secondary'}
                                                    style={{ padding: '4px 12px', fontSize: 12 }}
                                                    onClick={() => handleToggleStatus(n)}
                                                >
                                                    {isActive ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button
                                                    className="btn-danger"
                                                    style={{ padding: '4px 12px', fontSize: 12 }}
                                                    onClick={() => handleDelete(n.id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </main>

            {/* Create Notification Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>New Notification</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                                </svg>
                            </button>
                        </div>
                        <div className="modal-body">
                            {formError && <div className="error-message">{formError}</div>}
                            <div className="form-group">
                                <label className="form-label">Title *</label>
                                <input className="form-input" placeholder="Notification title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Message *</label>
                                <textarea className="form-input" rows={4} placeholder="Notification message / announcement text..." value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} style={{ resize: 'vertical' }} />
                            </div>
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label className="form-label">Type</label>
                                    <select className="form-input" value={form.notificationType} onChange={e => setForm(f => ({ ...f, notificationType: e.target.value }))}>
                                        {NOTIFICATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Expiry Date (optional)</label>
                                    <input className="form-input" type="date" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} />
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn-primary" onClick={handleCreate} disabled={saving}>
                                {saving ? 'Posting...' : 'Post Notification'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
