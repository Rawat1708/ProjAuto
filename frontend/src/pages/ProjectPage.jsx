import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { superAdminAPI } from '../services/api';

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconPlus     = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconX        = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconChevron  = ({ open }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform .2s' }}><polyline points="6 9 12 15 18 9"/></svg>;
const IconTrash    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
const IconUsers    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const IconTasks    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>;

// ─── Badges ───────────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const map = {
        ACTIVE:    { cls: 'proj-badge-active',    label: 'Active' },
        INACTIVE:  { cls: 'proj-badge-inactive',  label: 'Inactive' },
        COMPLETED: { cls: 'proj-badge-completed', label: 'Completed' },
        ON_HOLD:   { cls: 'proj-badge-onhold',    label: 'On Hold' },
    };
    const s = map[status] || { cls: 'proj-badge-inactive', label: status };
    return <span className={`proj-badge ${s.cls}`}>{s.label}</span>;
};

const PriorityBadge = ({ priority }) => {
    const map = {
        LOW:      { cls: 'prio-low',      label: 'Low' },
        MEDIUM:   { cls: 'prio-medium',   label: 'Medium' },
        HIGH:     { cls: 'prio-high',     label: 'High' },
        CRITICAL: { cls: 'prio-critical', label: 'Critical' },
    };
    const p = map[priority] || { cls: 'prio-medium', label: priority || '—' };
    return <span className={`prio-badge ${p.cls}`}>{p.label}</span>;
};

const TypeBadge = ({ type }) => {
    const map = {
        INTERNAL: { cls: 'type-internal', label: 'Internal' },
        EXTERNAL: { cls: 'type-external', label: 'External' },
        CLIENT:   { cls: 'type-client',   label: 'Client' },
    };
    const t = map[type] || { cls: 'type-internal', label: type || '—' };
    return <span className={`type-badge ${t.cls}`}>{t.label}</span>;
};

// ─── Create Project Modal ─────────────────────────────────────────────────────
function CreateProjectModal({ onClose, onCreated, companies }) {
    const [form, setForm] = useState({
        projectName: '', projectCode: '', description: '',
        projectType: 'INTERNAL', priority: 'MEDIUM',
        startDate: '', endDate: '', companyId: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError]     = useState('');

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.projectName.trim() || !form.projectCode.trim()) {
            setError('Project name and code are required.'); return;
        }
        setLoading(true); setError('');
        try {
            const payload = {
                projectName:  form.projectName.trim(),
                projectCode:  form.projectCode.trim().toUpperCase(),
                description:  form.description.trim() || null,
                projectType:  form.projectType,
                priority:     form.priority,
                startDate:    form.startDate || null,
                endDate:      form.endDate   || null,
                companyId:    form.companyId ? Number(form.companyId) : null,
            };
            const res = await superAdminAPI.createProject(payload);
            onCreated(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create project');
        } finally { setLoading(false); }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
                <div className="modal-header">
                    <h2>Create Project</h2>
                    <button className="modal-close-btn" onClick={onClose}><IconX /></button>
                </div>
                {error && <div className="form-error">{error}</div>}
                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-row-2">
                        <div className="form-group">
                            <label>Project Name *</label>
                            <input name="projectName" value={form.projectName} onChange={handleChange}
                                placeholder="e.g. ERP System Revamp" required />
                        </div>
                        <div className="form-group">
                            <label>Project Code *</label>
                            <input name="projectCode" value={form.projectCode} onChange={handleChange}
                                placeholder="e.g. ERP-2026" required style={{ textTransform: 'uppercase' }} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea name="description" value={form.description} onChange={handleChange}
                            placeholder="Short project description…" rows={3}
                            style={{ resize: 'vertical', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit' }} />
                    </div>
                    <div className="form-row-3">
                        <div className="form-group">
                            <label>Type</label>
                            <select name="projectType" value={form.projectType} onChange={handleChange}>
                                <option value="INTERNAL">Internal</option>
                                <option value="EXTERNAL">External</option>
                                <option value="CLIENT">Client</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Priority</label>
                            <select name="priority" value={form.priority} onChange={handleChange}>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Company</label>
                            <select name="companyId" value={form.companyId} onChange={handleChange}>
                                <option value="">— None —</option>
                                {companies.filter(c => c.companyStatus === 'ACTIVE').map(c => (
                                    <option key={c.id} value={c.id}>{c.companyName}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="form-row-2">
                        <div className="form-group">
                            <label>Start Date</label>
                            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                            <label>End Date</label>
                            <input type="date" name="endDate" value={form.endDate} onChange={handleChange} />
                        </div>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Saving…' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Assign Member Modal ──────────────────────────────────────────────────────
function AssignMemberModal({ projectId, users, currentMemberIds, onClose, onAssigned }) {
    const [userId,     setUserId]     = useState('');
    const [memberRole, setMemberRole] = useState('DEVELOPER');
    const [loading,    setLoading]    = useState(false);
    const [error,      setError]      = useState('');

    const available = users.filter(u => u.userStatus === 'ENABLED' && !currentMemberIds.includes(u.id));

    const handleSubmit = async e => {
        e.preventDefault();
        if (!userId) { setError('Please select a user.'); return; }
        setLoading(true); setError('');
        try {
            const res = await superAdminAPI.assignProjectMember(projectId, { userId: Number(userId), memberRole });
            onAssigned(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to assign member');
        } finally { setLoading(false); }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
                <div className="modal-header">
                    <h2>Assign Team Member</h2>
                    <button className="modal-close-btn" onClick={onClose}><IconX /></button>
                </div>
                {error && <div className="form-error">{error}</div>}
                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>User *</label>
                        <select value={userId} onChange={e => setUserId(e.target.value)} required>
                            <option value="">— Select User —</option>
                            {available.map(u => (
                                <option key={u.id} value={u.id}>
                                    {u.firstName} {u.lastName} ({u.userLoginName})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Role in Project</label>
                        <select value={memberRole} onChange={e => setMemberRole(e.target.value)}>
                            <option value="MANAGER">Manager</option>
                            <option value="TEAM_LEAD">Team Lead</option>
                            <option value="DEVELOPER">Developer</option>
                            <option value="TESTER">Tester</option>
                            <option value="ANALYST">Analyst</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Assigning…' : 'Assign Member'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Create Task Modal ────────────────────────────────────────────────────────
function CreateTaskModal({ projectId, users, onClose, onCreated }) {
    const [form, setForm] = useState({ title: '', description: '', priority: 'MEDIUM', dueDate: '', assignedToUserId: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError]     = useState('');
    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.title.trim()) { setError('Task title is required.'); return; }
        setLoading(true); setError('');
        try {
            const payload = {
                title: form.title.trim(),
                description: form.description.trim() || null,
                priority: form.priority,
                dueDate: form.dueDate || null,
                assignedToUserId: form.assignedToUserId ? Number(form.assignedToUserId) : null,
            };
            const res = await superAdminAPI.createTask(projectId, payload);
            onCreated(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create task');
        } finally { setLoading(false); }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
                <div className="modal-header">
                    <h2>Add Task</h2>
                    <button className="modal-close-btn" onClick={onClose}><IconX /></button>
                </div>
                {error && <div className="form-error">{error}</div>}
                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Title *</label>
                        <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Set up CI/CD pipeline" required />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea name="description" value={form.description} onChange={handleChange}
                            placeholder="Task details…" rows={3}
                            style={{ resize: 'vertical', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit' }} />
                    </div>
                    <div className="form-row-2">
                        <div className="form-group">
                            <label>Priority</label>
                            <select name="priority" value={form.priority} onChange={handleChange}>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Due Date</label>
                            <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Assign To</label>
                        <select name="assignedToUserId" value={form.assignedToUserId} onChange={handleChange}>
                            <option value="">— Unassigned —</option>
                            {users.filter(u => u.userStatus === 'ENABLED').map(u => (
                                <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.userLoginName})</option>
                            ))}
                        </select>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Add Task'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Tasks Tab ────────────────────────────────────────────────────────────────
const TASK_STATUS_ORDER = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED'];
const TASK_STATUS_NEXT = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'REVIEW', REVIEW: 'DONE', DONE: null, CANCELLED: null };
const TASK_STATUS_LABEL = { TODO: 'To Do', IN_PROGRESS: 'In Progress', REVIEW: 'Review', DONE: 'Done', CANCELLED: 'Cancelled' };
const TASK_STATUS_CLS   = { TODO: 'ts-todo', IN_PROGRESS: 'ts-inprog', REVIEW: 'ts-review', DONE: 'ts-done', CANCELLED: 'ts-cancel' };

function TasksTab({ projectId, users }) {
    const [tasks,       setTasks]      = useState([]);
    const [loading,     setLoading]    = useState(false);
    const [showCreate,  setShowCreate] = useState(false);
    const [updatingId,  setUpdatingId] = useState(null);
    const [deletingId,  setDeletingId] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try { const res = await superAdminAPI.getProjectTasks(projectId); setTasks(res.data); }
        catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [projectId]);

    useEffect(() => { load(); }, [load]);

    const handleAdvance = async (task) => {
        const next = TASK_STATUS_NEXT[task.taskStatus];
        if (!next) return;
        setUpdatingId(task.id);
        try {
            const res = await superAdminAPI.updateTaskStatus(task.id, next);
            setTasks(ts => ts.map(t => t.id === task.id ? res.data : t));
        } catch (err) { console.error(err); }
        finally { setUpdatingId(null); }
    };

    const handleCancel = async (task) => {
        if (task.taskStatus === 'CANCELLED') return;
        setUpdatingId(task.id);
        try {
            const res = await superAdminAPI.updateTaskStatus(task.id, 'CANCELLED');
            setTasks(ts => ts.map(t => t.id === task.id ? res.data : t));
        } catch (err) { console.error(err); }
        finally { setUpdatingId(null); }
    };

    const handleDelete = async (taskId) => {
        setDeletingId(taskId);
        try { await superAdminAPI.deleteTask(taskId); setTasks(ts => ts.filter(t => t.id !== taskId)); }
        catch (err) { console.error(err); }
        finally { setDeletingId(null); }
    };

    const handleCreated = (t) => { setTasks(ts => [t, ...ts]); setShowCreate(false); };

    return (
        <div>
            <div className="proj-members-header">
                <h4>Tasks ({tasks.length})</h4>
                <button className="btn-primary btn-sm" onClick={() => setShowCreate(true)}><IconPlus /> Add Task</button>
            </div>
            {loading ? <div className="loading-row">Loading tasks…</div> : tasks.length === 0 ? (
                <div className="members-empty">No tasks yet. Click "Add Task" to create one.</div>
            ) : (
                <div className="tasks-list">
                    {tasks.map(task => {
                        const nextBtn = TASK_STATUS_NEXT[task.taskStatus];
                        const isBusy = updatingId === task.id || deletingId === task.id;
                        return (
                            <div key={task.id} className={`task-row ${task.taskStatus === 'DONE' ? 'task-done' : ''}`}>
                                <div className="task-left">
                                    <span className={`task-status-dot ts-dot-${(task.taskStatus || 'TODO').toLowerCase().replace('_', '-')}`} />
                                    <div className="task-info">
                                        <span className="task-title">{task.title}</span>
                                        {task.description && <span className="task-desc">{task.description}</span>}
                                        <div className="task-meta">
                                            <span className={`task-s-badge ${TASK_STATUS_CLS[task.taskStatus] || 'ts-todo'}`}>{TASK_STATUS_LABEL[task.taskStatus] || task.taskStatus}</span>
                                            <PriorityBadge priority={task.priority} />
                                            {task.dueDate && <span className="task-due">📅 {task.dueDate}</span>}
                                            {task.assignedToName && <span className="task-assignee">👤 {task.assignedToName}</span>}
                                        </div>
                                    </div>
                                </div>
                                <div className="task-actions">
                                    {nextBtn && (
                                        <button className="btn-toggle-sm btn-ts-enable" onClick={() => handleAdvance(task)} disabled={isBusy}>
                                            {isBusy ? '…' : `→ ${TASK_STATUS_LABEL[nextBtn]}`}
                                        </button>
                                    )}
                                    {task.taskStatus !== 'CANCELLED' && task.taskStatus !== 'DONE' && (
                                        <button className="btn-toggle-sm btn-ts-disable" onClick={() => handleCancel(task)} disabled={isBusy}>
                                            Cancel
                                        </button>
                                    )}
                                    <button className="member-remove-btn" onClick={() => handleDelete(task.id)} disabled={isBusy} title="Delete task">
                                        {deletingId === task.id ? '…' : <IconTrash />}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            {showCreate && <CreateTaskModal projectId={projectId} users={users} onClose={() => setShowCreate(false)} onCreated={handleCreated} />}
        </div>
    );
}

// ─── Project Detail Panel ─────────────────────────────────────────────────────
function ProjectDetailPanel({ project, users, onRefresh }) {
    const [activeTab,    setActiveTab]    = useState('members');
    const [members,      setMembers]      = useState([]);
    const [loadingMem,   setLoadingMem]   = useState(false);
    const [showAssign,   setShowAssign]   = useState(false);
    const [removingId,   setRemovingId]   = useState(null);

    const loadMembers = useCallback(async () => {
        setLoadingMem(true);
        try {
            const res = await superAdminAPI.getProjectMembers(project.id);
            setMembers(res.data);
        } catch (err) { console.error(err); }
        finally { setLoadingMem(false); }
    }, [project.id]);

    useEffect(() => { loadMembers(); }, [loadMembers]);

    const handleRemove = async (userId) => {
        setRemovingId(userId);
        try {
            await superAdminAPI.removeProjectMember(project.id, userId);
            setMembers(m => m.filter(x => x.userId !== userId));
        } catch (err) { console.error(err); }
        finally { setRemovingId(null); }
    };

    const handleAssigned = (newMember) => {
        setMembers(m => [...m, newMember]);
        setShowAssign(false);
        onRefresh();
    };

    const currentMemberIds = members.map(m => m.userId);
    const roleLabelMap = {
        MANAGER: 'Manager', TEAM_LEAD: 'Team Lead', DEVELOPER: 'Developer',
        TESTER: 'Tester', ANALYST: 'Analyst', OTHER: 'Other',
    };
    const roleCls = { MANAGER: 'role-manager', TEAM_LEAD: 'role-lead', DEVELOPER: 'role-dev', TESTER: 'role-tester', ANALYST: 'role-analyst', OTHER: 'role-other' };

    return (
        <tr className="detail-row">
            <td colSpan="10">
                <div className="proj-detail-panel">
                    {/* Project info */}
                    <div className="proj-info-grid" style={{ marginBottom: 18, paddingBottom: 16, borderBottom: '1px solid var(--border-color)' }}>
                        <div className="proj-info-item"><span className="proj-info-label">Description</span><span className="proj-info-value">{project.description || '—'}</span></div>
                        <div className="proj-info-item"><span className="proj-info-label">Company</span><span className="proj-info-value">{project.companyName || '—'}</span></div>
                        <div className="proj-info-item"><span className="proj-info-label">Start Date</span><span className="proj-info-value">{project.startDate || '—'}</span></div>
                        <div className="proj-info-item"><span className="proj-info-label">End Date</span><span className="proj-info-value">{project.endDate || '—'}</span></div>
                        <div className="proj-info-item"><span className="proj-info-label">Created By</span><span className="proj-info-value">{project.createdBy || '—'}</span></div>
                    </div>

                    {/* Tabs */}
                    <div className="detail-tabs">
                        <button className={`detail-tab${activeTab === 'members' ? ' detail-tab-active' : ''}`} onClick={() => setActiveTab('members')}>
                            <IconUsers /> Team Members ({members.length})
                        </button>
                        <button className={`detail-tab${activeTab === 'tasks' ? ' detail-tab-active' : ''}`} onClick={() => setActiveTab('tasks')}>
                            <IconTasks /> Tasks
                        </button>
                    </div>

                    {/* Members tab */}
                    {activeTab === 'members' && (
                        <div className="proj-members-section">
                            <div className="proj-members-header">
                                <h4>Team Members ({members.length})</h4>
                                <button className="btn-primary btn-sm" onClick={() => setShowAssign(true)}>
                                    <IconPlus /> Assign Member
                                </button>
                            </div>
                            {loadingMem ? <div className="loading-row">Loading members…</div> : members.length === 0 ? (
                                <div className="members-empty">No members assigned yet.</div>
                            ) : (
                                <div className="members-grid">
                                    {members.map(m => (
                                        <div key={m.userId} className="member-card">
                                            <div className="member-avatar">
                                                {(m.firstName?.charAt(0) || '?')}{(m.lastName?.charAt(0) || '')}
                                            </div>
                                            <div className="member-info">
                                                <span className="member-name">{m.firstName} {m.lastName}</span>
                                                <span className="member-login">{m.userLoginName}</span>
                                                <span className={`member-role-badge ${roleCls[m.memberRole] || 'role-other'}`}>
                                                    {roleLabelMap[m.memberRole] || m.memberRole}
                                                </span>
                                            </div>
                                            <button className="member-remove-btn" onClick={() => handleRemove(m.userId)}
                                                disabled={removingId === m.userId} title="Remove from project">
                                                {removingId === m.userId ? '…' : <IconTrash />}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tasks tab */}
                    {activeTab === 'tasks' && (
                        <TasksTab projectId={project.id} users={users} />
                    )}

                    {showAssign && (
                        <AssignMemberModal projectId={project.id} users={users} currentMemberIds={currentMemberIds}
                            onClose={() => setShowAssign(false)} onAssigned={handleAssigned} />
                    )}
                </div>
            </td>
        </tr>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
const STATUS_CYCLE = {
    ACTIVE:    ['INACTIVE', 'COMPLETED', 'ON_HOLD'],
    INACTIVE:  ['ACTIVE'],
    COMPLETED: ['ACTIVE', 'INACTIVE'],
    ON_HOLD:   ['ACTIVE', 'INACTIVE'],
};

export default function ProjectPage() {
    const [projects,     setProjects]     = useState([]);
    const [companies,    setCompanies]    = useState([]);
    const [users,        setUsers]        = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [error,        setError]        = useState('');
    const [showCreate,   setShowCreate]   = useState(false);
    const [expandedId,   setExpandedId]   = useState(null);
    const [togglingId,   setTogglingId]   = useState(null);
    const [nextStatus,   setNextStatus]   = useState({});

    const loadAll = useCallback(async () => {
        setLoading(true); setError('');
        try {
            const [projRes, compRes, userRes] = await Promise.all([
                superAdminAPI.getProjects(),
                superAdminAPI.getCompanies(),
                superAdminAPI.getUsers(),
            ]);
            setProjects(projRes.data);
            setCompanies(compRes.data);
            setUsers(userRes.data);
        } catch (err) {
            setError('Failed to load data: ' + (err.response?.data?.message || err.message));
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { loadAll(); }, [loadAll]);

    const handleCreated = (newProject) => {
        setProjects(p => [newProject, ...p]);
        setShowCreate(false);
    };

    const handleToggleStatus = async (project, status) => {
        setTogglingId(project.id);
        try {
            await superAdminAPI.updateProjectStatus(project.id, status);
            setProjects(ps => ps.map(p => p.id === project.id ? { ...p, projectStatus: status } : p));
        } catch (err) { console.error(err); }
        finally { setTogglingId(null); }
    };

    const toggleExpand = (id) => setExpandedId(prev => prev === id ? null : id);

    return (
        <div className="page-wrapper">
            <Navbar />
            <main className="page-main">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Projects</h1>
                        <p className="page-subtitle">Create and manage projects, assign team members and track progress.</p>
                    </div>
                    <button className="btn-primary" onClick={() => setShowCreate(true)}>
                        <IconPlus /> New Project
                    </button>
                </div>

                {error && <div className="alert-error">{error}</div>}

                <div className="content-card">
                    {loading ? (
                        <div className="loading-row">Loading…</div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: 32 }}></th>
                                        <th>#</th>
                                        <th>Project</th>
                                        <th>Code</th>
                                        <th>Type</th>
                                        <th>Priority</th>
                                        <th>Company</th>
                                        <th>Members</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {projects.length === 0 && (
                                        <tr><td colSpan="10" className="empty-row">No projects yet. Click "New Project" to get started.</td></tr>
                                    )}
                                    {projects.map((project, idx) => (
                                        <>
                                            <tr key={project.id} className={expandedId === project.id ? 'row-expanded' : ''}>
                                                <td>
                                                    <button className="expand-btn" onClick={() => toggleExpand(project.id)}>
                                                        <IconChevron open={expandedId === project.id} />
                                                    </button>
                                                </td>
                                                <td className="td-num">{idx + 1}</td>
                                                <td className="td-name">{project.projectName}</td>
                                                <td><code className="proj-code">{project.projectCode}</code></td>
                                                <td><TypeBadge type={project.projectType} /></td>
                                                <td><PriorityBadge priority={project.priority} /></td>
                                                <td className="td-muted">{project.companyName || '—'}</td>
                                                <td className="td-num">{project.memberCount ?? 0}</td>
                                                <td><StatusBadge status={project.projectStatus} /></td>
                                                <td>
                                                    <div className="action-btns">
                                                        {(STATUS_CYCLE[project.projectStatus] || []).map(s => (
                                                            <button
                                                                key={s}
                                                                className={`btn-toggle-sm ${s === 'ACTIVE' ? 'btn-ts-enable' : s === 'COMPLETED' ? 'btn-ts-complete' : 'btn-ts-disable'}`}
                                                                onClick={() => handleToggleStatus(project, s)}
                                                                disabled={togglingId === project.id}
                                                            >
                                                                {togglingId === project.id ? '…' : s === 'ACTIVE' ? 'Activate' : s === 'COMPLETED' ? 'Complete' : s === 'ON_HOLD' ? 'Hold' : 'Deactivate'}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                            {expandedId === project.id && (
                                                <ProjectDetailPanel
                                                    key={`detail-${project.id}`}
                                                    project={project}
                                                    users={users}
                                                    onRefresh={loadAll}
                                                />
                                            )}
                                        </>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {showCreate && (
                <CreateProjectModal
                    onClose={() => setShowCreate(false)}
                    onCreated={handleCreated}
                    companies={companies}
                />
            )}

            <style>{`
                /* ── Page header ─────────────────────── */
                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 1.75rem;
                }
                .page-title    { font-size: 1.5rem; font-weight: 700; margin: 0 0 4px; }
                .page-subtitle { font-size: 0.875rem; color: var(--text-secondary); margin: 0; }

                /* ── Table row tweaks ─────────────────── */
                .td-name { font-weight: 600; }
                .td-muted { color: var(--text-secondary); font-size: 0.875rem; }
                .td-num  { text-align: center; width: 52px; color: var(--text-secondary); }
                .row-expanded td { background: rgba(245,166,35,.04) !important; }

                /* ── Expand button ───────────────────── */
                .expand-btn {
                    width: 28px; height: 28px;
                    border: none; background: transparent;
                    color: var(--text-secondary);
                    cursor: pointer; border-radius: 6px;
                    display: flex; align-items: center; justify-content: center;
                    transition: all .15s;
                }
                .expand-btn:hover { background: var(--bg-tertiary); color: var(--text-primary); }

                /* ── Project code badge ──────────────── */
                .proj-code {
                    font-family: monospace;
                    font-size: 0.78rem;
                    background: var(--bg-tertiary);
                    padding: 2px 7px;
                    border-radius: 4px;
                    color: var(--gold);
                    letter-spacing: .02em;
                }

                /* ── Status badges ───────────────────── */
                .proj-badge {
                    font-size: 0.72rem; font-weight: 700; letter-spacing: .04em;
                    padding: 3px 9px; border-radius: 20px;
                }
                .proj-badge-active    { background: rgba(34,197,94,.15);  color: #22c55e; }
                .proj-badge-inactive  { background: rgba(107,114,128,.15); color: #9ca3af; }
                .proj-badge-completed { background: rgba(99,102,241,.15); color: #818cf8; }
                .proj-badge-onhold    { background: rgba(245,158,11,.15); color: #f59e0b; }

                /* ── Priority badges ─────────────────── */
                .prio-badge {
                    font-size: 0.72rem; font-weight: 700; letter-spacing: .03em;
                    padding: 3px 9px; border-radius: 20px;
                }
                .prio-low      { background: rgba(34,197,94,.12);   color: #4ade80; }
                .prio-medium   { background: rgba(59,130,246,.12);  color: #60a5fa; }
                .prio-high     { background: rgba(245,158,11,.15);  color: #f59e0b; }
                .prio-critical { background: rgba(239,68,68,.15);   color: #f87171; }

                /* ── Type badges ─────────────────────── */
                .type-badge {
                    font-size: 0.72rem; font-weight: 600; letter-spacing: .03em;
                    padding: 3px 9px; border-radius: 6px;
                }
                .type-internal { background: rgba(139,92,246,.12); color: #a78bfa; }
                .type-external { background: rgba(6,182,212,.12);  color: #22d3ee; }
                .type-client   { background: rgba(245,166,35,.12); color: var(--gold); }

                /* ── Action buttons ──────────────────── */
                .action-btns { display: flex; gap: 6px; flex-wrap: wrap; }
                .btn-toggle-sm {
                    font-size: 0.74rem; font-weight: 600; padding: 4px 10px;
                    border-radius: 5px; border: 1.5px solid transparent;
                    cursor: pointer; white-space: nowrap; transition: all .15s;
                    background: transparent;
                }
                .btn-ts-enable   { border-color: #22c55e; color: #22c55e; }
                .btn-ts-enable:hover   { background: rgba(34,197,94,.12); }
                .btn-ts-disable  { border-color: #9ca3af; color: #9ca3af; }
                .btn-ts-disable:hover  { background: rgba(107,114,128,.12); }
                .btn-ts-complete { border-color: #818cf8; color: #818cf8; }
                .btn-ts-complete:hover { background: rgba(99,102,241,.12); }
                .btn-toggle-sm:disabled { opacity: .5; cursor: not-allowed; }

                /* ── Detail panel ────────────────────── */
                .detail-row td { padding: 0 !important; }
                .proj-detail-panel {
                    margin: 0;
                    padding: 20px 28px;
                    background: var(--bg-tertiary);
                    border-top: 1px solid var(--border-color);
                    border-bottom: 1px solid var(--border-color);
                }

                /* ── Project info grid ───────────────── */
                .proj-info-grid {
                    display: flex; flex-wrap: wrap; gap: 20px;
                    margin-bottom: 20px;
                    padding-bottom: 16px;
                    border-bottom: 1px solid var(--border-color);
                }
                .proj-info-item { display: flex; flex-direction: column; gap: 3px; min-width: 140px; }
                .proj-info-label { font-size: 0.73rem; font-weight: 600; color: var(--text-secondary); text-transform: uppercase; letter-spacing: .05em; }
                .proj-info-value { font-size: 0.875rem; color: var(--text-primary); }

                /* ── Members section ─────────────────── */
                .proj-members-section {}
                .proj-members-header {
                    display: flex; justify-content: space-between; align-items: center;
                    margin-bottom: 14px;
                }
                .proj-members-header h4 { font-size: 0.95rem; font-weight: 600; margin: 0; }
                .btn-sm { padding: 6px 14px !important; font-size: 0.8rem !important; }

                .members-empty { text-align: center; padding: 20px; color: var(--text-secondary); font-size: 0.875rem; font-style: italic; }

                .members-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
                .member-card {
                    display: flex; align-items: center; gap: 12px;
                    background: var(--bg-secondary);
                    border: 1px solid var(--border-color);
                    border-radius: 10px; padding: 12px 14px;
                    position: relative;
                }
                .member-avatar {
                    width: 38px; height: 38px; border-radius: 50%;
                    background: linear-gradient(135deg, var(--gold), var(--gold-light));
                    color: #000; font-weight: 700; font-size: 0.85rem;
                    display: flex; align-items: center; justify-content: center;
                    flex-shrink: 0; letter-spacing: -.5px;
                }
                .member-info { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
                .member-name  { font-size: 0.875rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .member-login { font-size: 0.75rem; color: var(--text-secondary); }
                .member-role-badge {
                    font-size: 0.68rem; font-weight: 700; letter-spacing: .04em;
                    padding: 2px 7px; border-radius: 4px; margin-top: 2px; width: fit-content;
                }
                .role-manager  { background: rgba(245,166,35,.18); color: var(--gold); }
                .role-lead     { background: rgba(139,92,246,.15); color: #a78bfa; }
                .role-dev      { background: rgba(6,182,212,.12);  color: #22d3ee; }
                .role-tester   { background: rgba(16,185,129,.12); color: #34d399; }
                .role-analyst  { background: rgba(59,130,246,.12); color: #60a5fa; }
                .role-other    { background: rgba(107,114,128,.12); color: #9ca3af; }

                .member-remove-btn {
                    background: none; border: none; color: #ef4444; cursor: pointer;
                    padding: 4px; border-radius: 6px; display: flex; opacity: .6;
                    transition: opacity .15s;
                    flex-shrink: 0;
                }
                .member-remove-btn:hover { opacity: 1; background: rgba(239,68,68,.1); }
                .member-remove-btn:disabled { opacity: .3; cursor: not-allowed; }

                /* ── Shared modal / form styles ──────── */
                .loading-row  { text-align: center; padding: 40px; color: var(--text-secondary); }
                .empty-row    { text-align: center; padding: 36px; color: var(--text-secondary); font-style: italic; }
                .alert-error  { background: rgba(239,68,68,.12); border: 1px solid rgba(239,68,68,.35); color: #fca5a5; border-radius: 8px; padding: 12px 16px; margin-bottom: 1.25rem; font-size: 0.875rem; }
                .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.55); display: flex; align-items: center; justify-content: center; z-index: 999; backdrop-filter: blur(3px); }
                .modal-card   { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 16px; padding: 28px; width: 100%; box-shadow: 0 24px 60px rgba(0,0,0,.5); max-height: 90vh; overflow-y: auto; }
                .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
                .modal-header h2 { font-size: 1.15rem; font-weight: 700; margin: 0; }
                .modal-close-btn { background: none; border: none; color: var(--text-secondary); cursor: pointer; padding: 4px; border-radius: 6px; display: flex; transition: color .15s; }
                .modal-close-btn:hover { color: var(--text-primary); }
                .modal-form   { display: flex; flex-direction: column; gap: 14px; }
                .form-row-2   { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
                .form-row-3   { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
                .form-group   { display: flex; flex-direction: column; gap: 6px; }
                .form-group label { font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); }
                .form-group input, .form-group select, .form-group textarea {
                    padding: 9px 12px; border-radius: 8px; border: 1px solid var(--border-color);
                    background: var(--bg-primary); color: var(--text-primary); font-size: 0.875rem;
                    outline: none; transition: border-color .15s;
                }
                .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
                    border-color: var(--gold); box-shadow: 0 0 0 3px rgba(245,166,35,.15);
                }
                .form-error { background: rgba(239,68,68,.12); border: 1px solid rgba(239,68,68,.35); color: #fca5a5; border-radius: 8px; padding: 10px 14px; font-size: 0.82rem; margin-bottom: 4px; }
                .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 6px; }

                @media (max-width: 640px) {
                    .form-row-2, .form-row-3 { grid-template-columns: 1fr; }
                    .page-header { flex-direction: column; gap: 12px; }
                    .members-grid { grid-template-columns: 1fr; }
                    .proj-info-grid { flex-direction: column; }
                }
            `}</style>
        </div>
    );
}
