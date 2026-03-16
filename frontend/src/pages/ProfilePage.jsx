import { useState, useEffect } from 'react';
import { superAdminAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function ProfilePage() {
    const [profile, setProfile] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [form, setForm] = useState({ firstName: '', lastName: '', emailId: '', mobileNumber: '' });
    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [pwSaving, setPwSaving] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
    const [showPw, setShowPw] = useState(false);

    useEffect(() => { fetchProfile(); }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const res = await superAdminAPI.getProfile();
            setProfile(res.data);
            setForm({
                firstName: res.data.firstName || '',
                lastName: res.data.lastName || '',
                emailId: res.data.emailId || '',
                mobileNumber: res.data.mobileNumber || '',
            });
        } catch {
            setMsg({ type: 'error', text: 'Failed to load profile' });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        setMsg({ type: '', text: '' });
        try {
            const res = await superAdminAPI.updateProfile(form);
            setProfile(res.data);
            // Update localStorage user info
            const stored = JSON.parse(localStorage.getItem('user') || '{}');
            localStorage.setItem('user', JSON.stringify({
                ...stored,
                firstName: res.data.firstName,
                lastName: res.data.lastName,
                email: res.data.emailId,
            }));
            setEditMode(false);
            setMsg({ type: 'success', text: 'Profile updated successfully!' });
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async () => {
        setPwMsg({ type: '', text: '' });
        if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) {
            setPwMsg({ type: 'error', text: 'All password fields are required' });
            return;
        }
        if (pwForm.newPassword !== pwForm.confirmPassword) {
            setPwMsg({ type: 'error', text: 'New passwords do not match' });
            return;
        }
        if (pwForm.newPassword.length < 6) {
            setPwMsg({ type: 'error', text: 'New password must be at least 6 characters' });
            return;
        }
        setPwSaving(true);
        try {
            await superAdminAPI.changePassword(pwForm);
            setPwMsg({ type: 'success', text: 'Password changed successfully!' });
            setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setPwMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
        } finally {
            setPwSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="page-container">
                <Navbar />
                <main className="page-main">
                    <div className="loading-container"><div className="loading-spinner" /><p>Loading profile...</p></div>
                </main>
            </div>
        );
    }

    const initials = (profile?.firstName?.charAt(0) || '') + (profile?.lastName?.charAt(0) || '');

    return (
        <div className="page-container">
            <Navbar />
            <main className="page-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">My Profile</h1>
                        <p className="page-subtitle">Manage your account information and security</p>
                    </div>
                </div>

                <div className="profile-layout">
                    {/* Left — Profile Card */}
                    <div className="profile-card">
                        <div className="profile-avatar-lg">{initials}</div>
                        <h2 className="profile-name">{profile?.firstName} {profile?.lastName}</h2>
                        <span className="badge badge-superadmin">SuperAdmin</span>
                        <div className="profile-meta-list">
                            <div className="profile-meta-item">
                                <span className="profile-meta-label">Username</span>
                                <span className="profile-meta-value">@{profile?.userLoginName}</span>
                            </div>
                            <div className="profile-meta-item">
                                <span className="profile-meta-label">Email</span>
                                <span className="profile-meta-value">{profile?.emailId || '—'}</span>
                            </div>
                            <div className="profile-meta-item">
                                <span className="profile-meta-label">Mobile</span>
                                <span className="profile-meta-value">{profile?.mobileNumber || '—'}</span>
                            </div>
                            <div className="profile-meta-item">
                                <span className="profile-meta-label">Status</span>
                                <span className={`badge ${profile?.userStatus === 'ENABLED' ? 'badge-active' : 'badge-inactive'}`}>
                                    {profile?.userStatus}
                                </span>
                            </div>
                            <div className="profile-meta-item">
                                <span className="profile-meta-label">Member Since</span>
                                <span className="profile-meta-value" style={{ fontSize: 12 }}>
                                    {profile?.createdDate ? new Date(profile.createdDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right — Edit Forms */}
                    <div className="profile-forms">
                        {/* Profile Edit */}
                        <div className="profile-section">
                            <div className="profile-section-header">
                                <h3>Personal Information</h3>
                                {!editMode && (
                                    <button className="btn-secondary" onClick={() => setEditMode(true)}>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                        </svg>
                                        Edit
                                    </button>
                                )}
                            </div>

                            {msg.text && (
                                <div className={msg.type === 'success' ? 'success-message' : 'error-message'}>{msg.text}</div>
                            )}

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label className="form-label">First Name</label>
                                    <input
                                        className="form-input"
                                        value={form.firstName}
                                        onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                                        disabled={!editMode}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Last Name</label>
                                    <input
                                        className="form-input"
                                        value={form.lastName}
                                        onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                                        disabled={!editMode}
                                    />
                                </div>
                            </div>
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label className="form-label">Email Address</label>
                                    <input
                                        className="form-input"
                                        type="email"
                                        value={form.emailId}
                                        onChange={e => setForm(f => ({ ...f, emailId: e.target.value }))}
                                        disabled={!editMode}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Mobile Number</label>
                                    <input
                                        className="form-input"
                                        value={form.mobileNumber}
                                        onChange={e => setForm(f => ({ ...f, mobileNumber: e.target.value }))}
                                        disabled={!editMode}
                                    />
                                </div>
                            </div>

                            {editMode && (
                                <div className="profile-actions">
                                    <button className="btn-primary" onClick={handleSaveProfile} disabled={saving}>
                                        {saving ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button className="btn-secondary" onClick={() => {
                                        setEditMode(false);
                                        setMsg({ type: '', text: '' });
                                        setForm({
                                            firstName: profile.firstName || '',
                                            lastName: profile.lastName || '',
                                            emailId: profile.emailId || '',
                                            mobileNumber: profile.mobileNumber || '',
                                        });
                                    }}>
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Change Password */}
                        <div className="profile-section">
                            <div className="profile-section-header">
                                <h3>Change Password</h3>
                                <button className="btn-secondary" onClick={() => setShowPw(s => !s)}>
                                    {showPw ? 'Hide' : 'Show'}
                                </button>
                            </div>

                            {showPw && (
                                <>
                                    {pwMsg.text && (
                                        <div className={pwMsg.type === 'success' ? 'success-message' : 'error-message'}>{pwMsg.text}</div>
                                    )}
                                    <div className="form-group">
                                        <label className="form-label">Current Password</label>
                                        <input
                                            className="form-input"
                                            type="password"
                                            placeholder="Enter current password"
                                            value={pwForm.currentPassword}
                                            onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
                                        />
                                    </div>
                                    <div className="form-row-2">
                                        <div className="form-group">
                                            <label className="form-label">New Password</label>
                                            <input
                                                className="form-input"
                                                type="password"
                                                placeholder="Enter new password"
                                                value={pwForm.newPassword}
                                                onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Confirm New Password</label>
                                            <input
                                                className="form-input"
                                                type="password"
                                                placeholder="Confirm new password"
                                                value={pwForm.confirmPassword}
                                                onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
                                            />
                                        </div>
                                    </div>
                                    <div className="profile-actions">
                                        <button className="btn-danger" onClick={handleChangePassword} disabled={pwSaving}>
                                            {pwSaving ? 'Changing...' : 'Change Password'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
