import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { superAdminAPI } from '../services/api';

function RolesPage() {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Create Role Modal
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createLoading, setCreateLoading] = useState(false);
    const [createForm, setCreateForm] = useState({ roleName: '', roleType: 'INTERNAL' });

    // Status toggle loading per role
    const [statusLoading, setStatusLoading] = useState({});

    useEffect(() => {
        fetchRoles();
    }, []);

    const fetchRoles = async () => {
        setLoading(true);
        try {
            const res = await superAdminAPI.getRoles();
            setRoles(res.data);
        } catch {
            setError('Failed to load roles');
        } finally {
            setLoading(false);
        }
    };

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    // --- Create Role ---
    const handleCreateChange = (e) => {
        setCreateForm({ ...createForm, [e.target.name]: e.target.value });
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            await superAdminAPI.createRole(createForm);
            setShowCreateModal(false);
            setCreateForm({ roleName: '', roleType: 'INTERNAL' });
            showSuccess('Role created successfully!');
            fetchRoles();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create role');
        } finally {
            setCreateLoading(false);
        }
    };

    // --- Toggle Status ---
    const handleToggleStatus = async (roleId, currentStatus) => {
        const newStatus = currentStatus === 'ENABLED' ? 'DISABLED' : 'ENABLED';
        setStatusLoading((prev) => ({ ...prev, [roleId]: true }));
        try {
            await superAdminAPI.updateRoleStatus(roleId, newStatus);
            showSuccess(`Role ${newStatus.toLowerCase()} successfully`);
            fetchRoles();
        } catch {
            setError('Failed to update role status');
        } finally {
            setStatusLoading((prev) => ({ ...prev, [roleId]: false }));
        }
    };

    const roleTypeColor = (type) => {
        switch (type) {
            case 'INTERNAL': return 'role-type-internal';
            case 'EXTERNAL': return 'role-type-external';
            default:         return 'role-type-other';
        }
    };

    return (
        <div className="page-container">
            <Navbar />

            <main className="page-main">
                {/* Page Header */}
                <div className="page-header">
                    <div>
                        <h1>Role Management</h1>
                        <p className="page-subtitle">Define and manage roles assigned to users</p>
                    </div>
                    <button className="btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Create Role
                    </button>
                </div>

                {error && <div className="error-message" onClick={() => setError('')}>{error} <span className="msg-close">✕</span></div>}
                {successMsg && <div className="success-message">{successMsg}</div>}

                {/* Table */}
                <div className="table-card">
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                            <p>Loading roles...</p>
                        </div>
                    ) : roles.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">🛡️</div>
                            <p>No roles found. Create the first role!</p>
                        </div>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Role Name</th>
                                    <th>Type</th>
                                    <th>Status</th>
                                    <th>Users Assigned</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {roles.map((role, idx) => (
                                    <tr key={role.id}>
                                        <td className="td-num">{idx + 1}</td>
                                        <td>
                                            <div className="role-name-cell">
                                                <div className="role-icon">
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                                    </svg>
                                                </div>
                                                <span className="td-bold">{role.roleName}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`role-type-badge ${roleTypeColor(role.roleType)}`}>
                                                {role.roleType || 'INTERNAL'}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${role.roleStatus === 'ENABLED' ? 'status-enabled' : 'status-disabled'}`}>
                                                {role.roleStatus}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="user-count-cell">
                                                <span className="user-count-badge">{role.userCount}</span>
                                                <span className="td-secondary">users</span>
                                            </div>
                                        </td>
                                        <td>
                                            <button
                                                className={`btn-action ${role.roleStatus === 'ENABLED' ? 'btn-action-warn' : 'btn-action-success'}`}
                                                onClick={() => handleToggleStatus(role.id, role.roleStatus)}
                                                disabled={statusLoading[role.id]}
                                            >
                                                {statusLoading[role.id] ? '...' : role.roleStatus === 'ENABLED' ? 'Disable' : 'Enable'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* --- Create Role Modal --- */}
                {showCreateModal && (
                    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreateModal(false)}>
                        <div className="modal modal-sm">
                            <div className="modal-header">
                                <h2>Create New Role</h2>
                                <button className="modal-close" onClick={() => setShowCreateModal(false)}>✕</button>
                            </div>
                            <form onSubmit={handleCreateSubmit} className="modal-form">
                                <div className="form-group">
                                    <label>Role Name</label>
                                    <input
                                        name="roleName"
                                        value={createForm.roleName}
                                        onChange={handleCreateChange}
                                        placeholder="e.g. PROJECT_MANAGER"
                                        required
                                        style={{ textTransform: 'uppercase' }}
                                        onInput={(e) => e.target.value = e.target.value.toUpperCase()}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Role Type</label>
                                    <select name="roleType" value={createForm.roleType} onChange={handleCreateChange} className="form-select">
                                        <option value="INTERNAL">INTERNAL</option>
                                        <option value="EXTERNAL">EXTERNAL</option>
                                    </select>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary" disabled={createLoading}>
                                        {createLoading ? <span className="btn-loading"><span className="spinner"></span> Creating...</span> : 'Create Role'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default RolesPage;
