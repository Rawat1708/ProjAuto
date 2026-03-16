import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { superAdminAPI } from '../services/api';

// ─── SVG icons ──────────────────────────────────────────────────────────────
const IconMenu   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6"  x2="21" y2="6"  /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>;
const IconShield = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>;
const IconPlus   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconX      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

// ─── Status badge ────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => (
    <span className={`status-badge ${status === 'ENABLED' ? 'status-active' : 'status-inactive'}`}>
        {status === 'ENABLED' ? 'Enabled' : 'Disabled'}
    </span>
);

// ─── Create Menu Modal ───────────────────────────────────────────────────────
function CreateMenuModal({ onClose, onCreated, parentMenus }) {
    const [form, setForm] = useState({
        menuName: '', menuDisplayName: '', menuUrl: '', menuIcon: '',
        parentMenuId: '', menuOrder: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.menuName.trim() || !form.menuDisplayName.trim()) {
            setError('Menu name and display name are required.'); return;
        }
        setLoading(true); setError('');
        try {
            const payload = {
                menuName:        form.menuName.trim(),
                menuDisplayName: form.menuDisplayName.trim(),
                menuUrl:         form.menuUrl.trim() || null,
                menuIcon:        form.menuIcon.trim() || null,
                parentMenuId:    form.parentMenuId ? Number(form.parentMenuId) : null,
                menuOrder:       form.menuOrder ? Number(form.menuOrder) : 0,
            };
            const res = await superAdminAPI.createMenu(payload);
            onCreated(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create menu');
        } finally { setLoading(false); }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
                <div className="modal-header">
                    <h2>Create Menu</h2>
                    <button className="modal-close-btn" onClick={onClose}><IconX /></button>
                </div>
                {error && <div className="form-error">{error}</div>}
                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-row-2">
                        <div className="form-group">
                            <label>Menu Name *</label>
                            <input name="menuName" value={form.menuName} onChange={handleChange}
                                placeholder="e.g. USER_MANAGEMENT" required />
                        </div>
                        <div className="form-group">
                            <label>Display Name *</label>
                            <input name="menuDisplayName" value={form.menuDisplayName} onChange={handleChange}
                                placeholder="e.g. User Management" required />
                        </div>
                    </div>
                    <div className="form-row-2">
                        <div className="form-group">
                            <label>URL / Path</label>
                            <input name="menuUrl" value={form.menuUrl} onChange={handleChange}
                                placeholder="e.g. /users" />
                        </div>
                        <div className="form-group">
                            <label>Icon (emoji / class)</label>
                            <input name="menuIcon" value={form.menuIcon} onChange={handleChange}
                                placeholder="e.g. 👥 or fa-users" />
                        </div>
                    </div>
                    <div className="form-row-2">
                        <div className="form-group">
                            <label>Parent Menu</label>
                            <select name="parentMenuId" value={form.parentMenuId} onChange={handleChange}>
                                <option value="">— None (Top Level) —</option>
                                {parentMenus.map(m => (
                                    <option key={m.id} value={m.id}>{m.menuDisplayName}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Menu Order</label>
                            <input type="number" name="menuOrder" value={form.menuOrder} onChange={handleChange}
                                placeholder="0" min="0" />
                        </div>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Saving…' : 'Create Menu'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Menus Tab ───────────────────────────────────────────────────────────────
function MenusTab({ menus, onRefresh }) {
    const [showModal, setShowModal] = useState(false);
    const [togglingId, setTogglingId] = useState(null);

    const parentMenus = menus.filter(m => !m.parentMenuId);

    const handleToggle = async (menu) => {
        const next = menu.menuStatus === 'ENABLED' ? 'DISABLED' : 'ENABLED';
        setTogglingId(menu.id);
        try { await superAdminAPI.updateMenuStatus(menu.id, next); onRefresh(); }
        catch (err) { console.error(err); }
        finally { setTogglingId(null); }
    };

    const handleCreated = () => { setShowModal(false); onRefresh(); };

    // Render rows: parent first then indented children
    const rows = [];
    menus.forEach(parent => {
        if (parent.parentMenuId) return; // skip, rendered as child
        rows.push({ ...parent, isChild: false });
        (parent.children || []).forEach(child => rows.push({ ...child, isChild: true }));
    });

    return (
        <div>
            <div className="section-header">
                <div>
                    <h2 className="section-title">System Menus</h2>
                    <p className="section-subtitle">Define the navigation menu structure with parent and child items.</p>
                </div>
                <button className="btn-primary" onClick={() => setShowModal(true)}>
                    <IconPlus /> Add Menu
                </button>
            </div>

            <div className="table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Menu Name</th>
                            <th>Display Name</th>
                            <th>Level</th>
                            <th>URL</th>
                            <th>Order</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 && (
                            <tr><td colSpan="8" className="empty-row">No menus yet. Click "Add Menu" to create one.</td></tr>
                        )}
                        {rows.map((row, idx) => (
                            <tr key={row.id} className={row.isChild ? 'child-row' : ''}>
                                <td className="td-num">{idx + 1}</td>
                                <td>
                                    {row.isChild && <span className="child-indent">↳ </span>}
                                    <code className="menu-code">{row.menuName}</code>
                                </td>
                                <td>{row.menuDisplayName}</td>
                                <td>
                                    <span className={`level-badge ${row.level === 'PARENT' ? 'level-parent' : 'level-child'}`}>
                                        {row.level}
                                    </span>
                                </td>
                                <td className="td-url">{row.menuUrl || <span className="muted">—</span>}</td>
                                <td className="td-num">{row.menuOrder ?? 0}</td>
                                <td><StatusBadge status={row.menuStatus} /></td>
                                <td>
                                    <button
                                        className={`btn-toggle ${row.menuStatus === 'ENABLED' ? 'btn-toggle-disable' : 'btn-toggle-enable'}`}
                                        onClick={() => handleToggle(row)}
                                        disabled={togglingId === row.id}
                                    >
                                        {togglingId === row.id ? '…' : row.menuStatus === 'ENABLED' ? 'Disable' : 'Enable'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <CreateMenuModal
                    onClose={() => setShowModal(false)}
                    onCreated={handleCreated}
                    parentMenus={parentMenus}
                />
            )}
        </div>
    );
}

// ─── Privileges Tab ──────────────────────────────────────────────────────────
const PRIV_COLS = [
    { key: 'viewPrivilege',   label: 'VIEW' },
    { key: 'createPrivilege', label: 'CREATE' },
    { key: 'updatePrivilege', label: 'UPDATE' },
    { key: 'deletePrivilege', label: 'DELETE' },
];

function PrivilegesTab({ roles }) {
    const [selectedRoleId, setSelectedRoleId] = useState('');
    const [privileges, setPrivileges] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState({}); // menuId -> boolean

    const loadPrivileges = useCallback(async (roleId) => {
        setLoading(true);
        try {
            const res = await superAdminAPI.getRolePrivileges(roleId);
            setPrivileges(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    const handleRoleChange = e => {
        const id = e.target.value;
        setSelectedRoleId(id);
        setPrivileges([]);
        if (id) loadPrivileges(id);
    };

    const handleCheckbox = async (row, colKey, checked) => {
        const updated = { ...row, [colKey]: checked };
        // Optimistic UI update
        setPrivileges(prev => prev.map(p => p.menuId === row.menuId ? updated : p));
        setSaving(s => ({ ...s, [row.menuId]: true }));
        try {
            await superAdminAPI.savePrivilege({
                roleId:          Number(selectedRoleId),
                menuId:          row.menuId,
                viewPrivilege:   updated.viewPrivilege,
                createPrivilege: updated.createPrivilege,
                updatePrivilege: updated.updatePrivilege,
                deletePrivilege: updated.deletePrivilege,
            });
        } catch (err) {
            // Revert on failure
            console.error(err);
            setPrivileges(prev => prev.map(p => p.menuId === row.menuId ? row : p));
        } finally { setSaving(s => ({ ...s, [row.menuId]: false })); }
    };

    // Group: parents then children
    const parents  = privileges.filter(p => p.level === 'PARENT' || !p.parentMenuId);
    const childMap = {};
    privileges.filter(p => p.level === 'CHILD' && p.parentMenuId).forEach(c => {
        childMap[c.parentMenuId] = childMap[c.parentMenuId] || [];
        childMap[c.parentMenuId].push(c);
    });

    const rows = [];
    parents.forEach(p => {
        rows.push({ ...p, isChild: false });
        (childMap[p.menuId] || []).forEach(c => rows.push({ ...c, isChild: true }));
    });

    return (
        <div>
            <div className="section-header">
                <div>
                    <h2 className="section-title">Role Privileges</h2>
                    <p className="section-subtitle">Select a role to view and manage its menu access privileges.</p>
                </div>
            </div>

            <div className="priv-role-selector">
                <label>Select Role</label>
                <select value={selectedRoleId} onChange={handleRoleChange}>
                    <option value="">— Choose a role —</option>
                    {roles.map(r => (
                        <option key={r.id} value={r.id}>
                            {r.roleName}{r.roleDescription ? ` — ${r.roleDescription}` : ''}
                        </option>
                    ))}
                </select>
            </div>

            {loading && <div className="loading-row">Loading privileges…</div>}

            {!loading && selectedRoleId && (
                <div className="table-wrapper">
                    <table className="data-table priv-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Menu</th>
                                <th>Level</th>
                                <th>URL</th>
                                {PRIV_COLS.map(c => <th key={c.key} className="priv-col">{c.label}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.length === 0 && (
                                <tr><td colSpan={4 + PRIV_COLS.length} className="empty-row">No menus configured.</td></tr>
                            )}
                            {rows.map((row, idx) => (
                                <tr key={row.menuId} className={`${row.isChild ? 'child-row' : ''} ${row.menuStatus === 'DISABLED' ? 'row-disabled' : ''}`}>
                                    <td className="td-num">{idx + 1}</td>
                                    <td>
                                        {row.isChild && <span className="child-indent">↳ </span>}
                                        <span className="menu-display">{row.menuDisplayName}</span>
                                    </td>
                                    <td>
                                        <span className={`level-badge ${row.level === 'PARENT' ? 'level-parent' : 'level-child'}`}>
                                            {row.level}
                                        </span>
                                    </td>
                                    <td className="td-url">{row.menuUrl || <span className="muted">—</span>}</td>
                                    {PRIV_COLS.map(col => (
                                        <td key={col.key} className="priv-col">
                                            <label className="priv-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    className="priv-checkbox"
                                                    checked={!!row[col.key]}
                                                    disabled={saving[row.menuId]}
                                                    onChange={e => handleCheckbox(row, col.key, e.target.checked)}
                                                />
                                                <span className="priv-checkmark" />
                                            </label>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {!selectedRoleId && !loading && (
                <div className="empty-state">
                    <div className="empty-icon">🔐</div>
                    <p>Select a role to manage its menu privileges.</p>
                </div>
            )}
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function MenuPrivilegePage() {
    const [activeTab, setActiveTab]   = useState('menus');
    const [menus,     setMenus]       = useState([]);
    const [roles,     setRoles]       = useState([]);
    const [loading,   setLoading]     = useState(true);
    const [error,     setError]       = useState('');

    const loadData = useCallback(async () => {
        setLoading(true); setError('');
        try {
            const [menusRes, rolesRes] = await Promise.all([
                superAdminAPI.getMenus(),
                superAdminAPI.getRoles(),
            ]);
            setMenus(menusRes.data);
            setRoles(rolesRes.data.filter(r => r.roleStatus === 'ENABLED'));
        } catch (err) {
            setError('Failed to load data: ' + (err.response?.data?.message || err.message));
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    return (
        <div className="page-wrapper">
            <Navbar />
            <main className="page-main">
                <div className="page-header">
                    <h1 className="page-title">Menus & Privileges</h1>
                    <p className="page-subtitle">Define system menus and configure role-based access permissions.</p>
                </div>

                {error && <div className="alert-error">{error}</div>}

                {/* Tabs */}
                <div className="tabs-bar">
                    <button
                        className={`tab-btn ${activeTab === 'menus' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('menus')}
                    >
                        <IconMenu /> Menus
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'privileges' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('privileges')}
                    >
                        <IconShield /> Role Privileges
                    </button>
                </div>

                <div className="content-card">
                    {loading ? (
                        <div className="loading-row">Loading…</div>
                    ) : activeTab === 'menus' ? (
                        <MenusTab menus={menus} onRefresh={loadData} />
                    ) : (
                        <PrivilegesTab roles={roles} />
                    )}
                </div>
            </main>

            <style>{`
                /* ── Tabs ─────────────────────────────────────────── */
                .tabs-bar {
                    display: flex;
                    gap: 4px;
                    margin-bottom: 1.5rem;
                    background: var(--bg-secondary);
                    border: 1px solid var(--border-color);
                    border-radius: 12px;
                    padding: 4px;
                    width: fit-content;
                }
                .tab-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 22px;
                    border: none;
                    border-radius: 9px;
                    background: transparent;
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all .2s;
                }
                .tab-btn:hover { color: var(--text-primary); background: var(--bg-tertiary); }
                .tab-active {
                    background: var(--gold) !important;
                    color: #000 !important;
                    font-weight: 600;
                    box-shadow: 0 2px 8px rgba(245,166,35,.35);
                }

                /* ── Section header ────────────────────────────────── */
                .section-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 1.5rem;
                }
                .section-title   { font-size: 1.1rem; font-weight: 600; margin: 0 0 4px; }
                .section-subtitle { font-size: 0.85rem; color: var(--text-secondary); margin: 0; }

                /* ── Table tweaks ──────────────────────────────────── */
                .child-row td { background: var(--bg-tertiary); }
                [data-theme="light"] .child-row td { background: #f8f8fb; }
                .child-indent { color: var(--gold); font-weight: bold; margin-right: 2px; }
                .menu-code {
                    font-family: monospace;
                    font-size: 0.8rem;
                    background: var(--bg-tertiary);
                    padding: 2px 6px;
                    border-radius: 4px;
                    color: var(--gold);
                }
                .menu-display { font-weight: 500; }
                .td-num { text-align: center; width: 44px; color: var(--text-secondary); }
                .td-url { font-size: 0.82rem; color: var(--text-secondary); font-family: monospace; }
                .muted  { color: var(--text-secondary); opacity: .5; }

                /* ── Level badges ──────────────────────────────────── */
                .level-badge {
                    font-size: 0.7rem;
                    font-weight: 700;
                    letter-spacing: .04em;
                    padding: 2px 8px;
                    border-radius: 20px;
                }
                .level-parent { background: rgba(245,166,35,.18); color: var(--gold); }
                .level-child  { background: rgba(99,102,241,.18);  color: #818cf8; }

                /* ── Toggle buttons ────────────────────────────────── */
                .btn-toggle {
                    font-size: 0.78rem;
                    font-weight: 600;
                    padding: 4px 12px;
                    border-radius: 6px;
                    border: 1.5px solid transparent;
                    cursor: pointer;
                    transition: all .15s;
                }
                .btn-toggle-disable {
                    border-color: #ef4444;
                    color: #ef4444;
                    background: transparent;
                }
                .btn-toggle-disable:hover { background: rgba(239,68,68,.12); }
                .btn-toggle-enable {
                    border-color: #22c55e;
                    color: #22c55e;
                    background: transparent;
                }
                .btn-toggle-enable:hover { background: rgba(34,197,94,.12); }
                .btn-toggle:disabled { opacity: .5; cursor: not-allowed; }

                /* ── Privilege table ───────────────────────────────── */
                .priv-role-selector {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    margin-bottom: 1.5rem;
                }
                .priv-role-selector label {
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: var(--text-secondary);
                    white-space: nowrap;
                }
                .priv-role-selector select {
                    min-width: 260px;
                    padding: 8px 14px;
                    border-radius: 8px;
                    border: 1px solid var(--border-color);
                    background: var(--bg-secondary);
                    color: var(--text-primary);
                    font-size: 0.875rem;
                }
                .priv-col { text-align: center; width: 90px; }
                .priv-table thead .priv-col {
                    font-size: 0.75rem;
                    letter-spacing: .06em;
                    color: var(--gold);
                }
                .row-disabled td { opacity: .5; }

                /* ── Custom checkbox ───────────────────────────────── */
                .priv-checkbox-label {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    cursor: pointer;
                    width: 22px;
                    height: 22px;
                }
                .priv-checkbox { position: absolute; opacity: 0; width: 0; height: 0; }
                .priv-checkmark {
                    width: 20px;
                    height: 20px;
                    border-radius: 5px;
                    border: 2px solid var(--border-color);
                    background: var(--bg-secondary);
                    transition: all .15s;
                    position: relative;
                }
                .priv-checkbox:checked + .priv-checkmark {
                    background: var(--gold);
                    border-color: var(--gold);
                }
                .priv-checkbox:checked + .priv-checkmark::after {
                    content: '';
                    position: absolute;
                    left: 5px; top: 2px;
                    width: 5px; height: 9px;
                    border: 2px solid #000;
                    border-top: none; border-left: none;
                    transform: rotate(45deg);
                }
                .priv-checkbox:disabled + .priv-checkmark { opacity: .5; cursor: not-allowed; }

                /* ── Empty state ───────────────────────────────────── */
                .empty-state {
                    text-align: center;
                    padding: 60px 20px;
                    color: var(--text-secondary);
                }
                .empty-icon { font-size: 3rem; margin-bottom: 12px; }
                .loading-row { text-align: center; padding: 40px; color: var(--text-secondary); }
                .empty-row { text-align: center; padding: 32px; color: var(--text-secondary); font-style: italic; }

                /* ── Alert ─────────────────────────────────────────── */
                .alert-error {
                    background: rgba(239,68,68,.12);
                    border: 1px solid rgba(239,68,68,.35);
                    color: #fca5a5;
                    border-radius: 8px;
                    padding: 12px 16px;
                    margin-bottom: 1.25rem;
                    font-size: 0.875rem;
                }

                /* ── Modal ─────────────────────────────────────────── */
                .modal-overlay {
                    position: fixed; inset: 0;
                    background: rgba(0,0,0,.55);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 999;
                    backdrop-filter: blur(3px);
                }
                .modal-card {
                    background: var(--bg-secondary);
                    border: 1px solid var(--border-color);
                    border-radius: 16px;
                    padding: 28px;
                    width: 100%;
                    max-width: 520px;
                    box-shadow: 0 24px 60px rgba(0,0,0,.5);
                }
                .modal-header {
                    display: flex; justify-content: space-between; align-items: center;
                    margin-bottom: 20px;
                }
                .modal-header h2 { font-size: 1.15rem; font-weight: 700; margin: 0; }
                .modal-close-btn {
                    background: none; border: none; color: var(--text-secondary);
                    cursor: pointer; padding: 4px; border-radius: 6px; display: flex;
                    transition: color .15s;
                }
                .modal-close-btn:hover { color: var(--text-primary); }
                .modal-form { display: flex; flex-direction: column; gap: 14px; }
                .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
                .form-group { display: flex; flex-direction: column; gap: 6px; }
                .form-group label { font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); }
                .form-group input, .form-group select {
                    padding: 9px 12px;
                    border-radius: 8px;
                    border: 1px solid var(--border-color);
                    background: var(--bg-primary);
                    color: var(--text-primary);
                    font-size: 0.875rem;
                    outline: none;
                    transition: border-color .15s;
                }
                .form-group input:focus, .form-group select:focus {
                    border-color: var(--gold);
                    box-shadow: 0 0 0 3px rgba(245,166,35,.15);
                }
                .modal-actions {
                    display: flex; justify-content: flex-end; gap: 10px; margin-top: 6px;
                }
                .form-error {
                    background: rgba(239,68,68,.12);
                    border: 1px solid rgba(239,68,68,.35);
                    color: #fca5a5;
                    border-radius: 8px;
                    padding: 10px 14px;
                    font-size: 0.82rem;
                    margin-bottom: 4px;
                }

                @media (max-width: 640px) {
                    .form-row-2 { grid-template-columns: 1fr; }
                    .priv-role-selector { flex-direction: column; align-items: flex-start; }
                    .section-header { flex-direction: column; gap: 12px; }
                    .tabs-bar { width: 100%; }
                    .tab-btn { flex: 1; justify-content: center; }
                }
            `}</style>
        </div>
    );
}
