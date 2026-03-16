import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { superAdminAPI } from '../services/api';

function UsersPage() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Create User Modal
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createLoading, setCreateLoading] = useState(false);
    const [createForm, setCreateForm] = useState({
        username: '', password: '', email: '',
        firstName: '', lastName: '', mobileNumber: '', roleName: '',
    });

    // Assign Role Modal
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignUserId, setAssignUserId] = useState(null);
    const [assignRoleId, setAssignRoleId] = useState('');
    const [assignLoading, setAssignLoading] = useState(false);

    // Status toggle loading per user
    const [statusLoading, setStatusLoading] = useState({});

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersRes, rolesRes] = await Promise.all([
                superAdminAPI.getUsers(),
                superAdminAPI.getRoles(),
            ]);
            setUsers(usersRes.data);
            setRoles(rolesRes.data);
        } catch {
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    // --- Create User ---
    const handleCreateChange = (e) => {
        setCreateForm({ ...createForm, [e.target.name]: e.target.value });
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            await superAdminAPI.createUser(createForm);
            setShowCreateModal(false);
            setCreateForm({ username: '', password: '', email: '', firstName: '', lastName: '', mobileNumber: '', roleName: '' });
            showSuccess('User created successfully!');
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create user');
        } finally {
            setCreateLoading(false);
        }
    };

    // --- Toggle Status ---
    const handleToggleStatus = async (userId, currentStatus) => {
        const newStatus = currentStatus === 'ENABLED' ? 'DISABLED' : 'ENABLED';
        setStatusLoading((prev) => ({ ...prev, [userId]: true }));
        try {
            await superAdminAPI.updateUserStatus(userId, newStatus);
            showSuccess(`User ${newStatus.toLowerCase()} successfully`);
            fetchData();
        } catch {
            setError('Failed to update status');
        } finally {
            setStatusLoading((prev) => ({ ...prev, [userId]: false }));
        }
    };

    // --- Assign Role ---
    const openAssignModal = (userId) => {
        setAssignUserId(userId);
        setAssignRoleId('');
        setShowAssignModal(true);
    };

    const handleAssignRole = async (e) => {
        e.preventDefault();
        if (!assignRoleId) return;
        setAssignLoading(true);
        try {
            await superAdminAPI.assignRole(assignUserId, Number(assignRoleId));
            setShowAssignModal(false);
            showSuccess('Role assigned successfully!');
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to assign role');
        } finally {
            setAssignLoading(false);
        }
    };

    // --- Remove Role ---
    const handleRemoveRole = async (userId, roleName) => {
        const role = roles.find((r) => r.roleName === roleName);
        if (!role) return;
        try {
            await superAdminAPI.removeRole(userId, role.id);
            showSuccess('Role removed');
            fetchData();
        } catch {
            setError('Failed to remove role');
        }
    };

    return (
        <div className="page-container">
            <Navbar />

            <main className="page-main">
                {/* Page Header */}
                <div className="page-header">
                    <div>
                        <h1>User Management</h1>
                        <p className="page-subtitle">Create and manage all user accounts</p>
                    </div>
                    <button className="btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Create User
                    </button>
                </div>

                {error && <div className="error-message" onClick={() => setError('')}>{error} <span className="msg-close">✕</span></div>}
                {successMsg && <div className="success-message">{successMsg}</div>}

                {/* Table */}
                <div className="table-card">
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                            <p>Loading users...</p>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">👥</div>
                            <p>No users found. Create the first user!</p>
                        </div>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Mobile</th>
                                    <th>Roles</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user, idx) => (
                                    <tr key={user.id}>
                                        <td className="td-num">{idx + 1}</td>
                                        <td>
                                            <div className="user-cell">
                                                <div className="table-avatar">
                                                    {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                                                </div>
                                                <span>{user.firstName} {user.lastName}</span>
                                            </div>
                                        </td>
                                        <td className="td-mono">{user.userLoginName}</td>
                                        <td className="td-secondary">{user.emailId || '—'}</td>
                                        <td className="td-secondary">{user.mobileNumber || '—'}</td>
                                        <td>
                                            <div className="role-tags">
                                                {user.roles && user.roles.length > 0
                                                    ? user.roles.map((role) => (
                                                        <span key={role} className="role-tag">
                                                            {role}
                                                            <button
                                                                className="role-remove-btn"
                                                                title="Remove role"
                                                                onClick={() => handleRemoveRole(user.id, role)}
                                                            >✕</button>
                                                        </span>
                                                    ))
                                                    : <span className="td-muted">No role</span>
                                                }
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${user.userStatus === 'ENABLED' ? 'status-enabled' : 'status-disabled'}`}>
                                                {user.userStatus}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-btns">
                                                <button
                                                    className={`btn-action ${user.userStatus === 'ENABLED' ? 'btn-action-warn' : 'btn-action-success'}`}
                                                    onClick={() => handleToggleStatus(user.id, user.userStatus)}
                                                    disabled={statusLoading[user.id]}
                                                    title={user.userStatus === 'ENABLED' ? 'Disable' : 'Enable'}
                                                >
                                                    {statusLoading[user.id] ? '...' : user.userStatus === 'ENABLED' ? 'Disable' : 'Enable'}
                                                </button>
                                                <button
                                                    className="btn-action btn-action-primary"
                                                    onClick={() => openAssignModal(user.id)}
                                                    title="Assign Role"
                                                >
                                                    + Role
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* --- Create User Modal --- */}
                {showCreateModal && (
                    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreateModal(false)}>
                        <div className="modal">
                            <div className="modal-header">
                                <h2>Create New User</h2>
                                <button className="modal-close" onClick={() => setShowCreateModal(false)}>✕</button>
                            </div>
                            <form onSubmit={handleCreateSubmit} className="modal-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>First Name</label>
                                        <input name="firstName" value={createForm.firstName} onChange={handleCreateChange} placeholder="First name" required />
                                    </div>
                                    <div className="form-group">
                                        <label>Last Name</label>
                                        <input name="lastName" value={createForm.lastName} onChange={handleCreateChange} placeholder="Last name" required />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Username</label>
                                        <input name="username" value={createForm.username} onChange={handleCreateChange} placeholder="username" required />
                                    </div>
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input type="email" name="email" value={createForm.email} onChange={handleCreateChange} placeholder="email@company.com" required />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Mobile Number</label>
                                        <input name="mobileNumber" value={createForm.mobileNumber} onChange={handleCreateChange} placeholder="+91 XXXXXXXXXX" />
                                    </div>
                                    <div className="form-group">
                                        <label>Assign Role (optional)</label>
                                        <select name="roleName" value={createForm.roleName} onChange={handleCreateChange} className="form-select">
                                            <option value="">— No Role —</option>
                                            {roles.map((r) => (
                                                <option key={r.id} value={r.roleName}>{r.roleName}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Password</label>
                                    <input type="password" name="password" value={createForm.password} onChange={handleCreateChange} placeholder="Min 6 characters" required minLength={6} />
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary" disabled={createLoading}>
                                        {createLoading ? <span className="btn-loading"><span className="spinner"></span> Creating...</span> : 'Create User'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* --- Assign Role Modal --- */}
                {showAssignModal && (
                    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAssignModal(false)}>
                        <div className="modal modal-sm">
                            <div className="modal-header">
                                <h2>Assign Role</h2>
                                <button className="modal-close" onClick={() => setShowAssignModal(false)}>✕</button>
                            </div>
                            <form onSubmit={handleAssignRole} className="modal-form">
                                <div className="form-group">
                                    <label>Select Role</label>
                                    <select value={assignRoleId} onChange={(e) => setAssignRoleId(e.target.value)} className="form-select" required>
                                        <option value="">— Choose a role —</option>
                                        {roles.map((r) => (
                                            <option key={r.id} value={r.id}>{r.roleName} ({r.roleType})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn-secondary" onClick={() => setShowAssignModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary" disabled={assignLoading}>
                                        {assignLoading ? '...' : 'Assign Role'}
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

export default UsersPage;
