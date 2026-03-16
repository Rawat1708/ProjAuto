import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { superAdminAPI } from '../services/api';

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconRefresh = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>;
const IconTrash   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>;

// ─── Priority badge ───────────────────────────────────────────────────────────
const PRIO_CLS   = { LOW: 'prio-low', MEDIUM: 'prio-medium', HIGH: 'prio-high', CRITICAL: 'prio-critical' };
const PRIO_LABEL = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical' };

const PriorityBadge = ({ priority }) => (
    <span className={`priority-badge ${PRIO_CLS[priority] || 'prio-medium'}`}>
        {PRIO_LABEL[priority] || priority}
    </span>
);

// ─── Status constants ─────────────────────────────────────────────────────────
const STATUS_ALL   = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED'];
const STATUS_NEXT  = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'REVIEW', REVIEW: 'DONE', DONE: null, CANCELLED: null };
const STATUS_LABEL = { TODO: 'To Do', IN_PROGRESS: 'In Progress', REVIEW: 'Review', DONE: 'Done', CANCELLED: 'Cancelled' };
const STATUS_CLS   = { TODO: 'ts-todo', IN_PROGRESS: 'ts-inprog', REVIEW: 'ts-review', DONE: 'ts-done', CANCELLED: 'ts-cancel' };

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function TasksPage() {
    const [tasks,      setTasks]      = useState([]);
    const [loading,    setLoading]    = useState(false);
    const [error,      setError]      = useState('');
    const [filterProj, setFilterProj] = useState('');
    const [filterStat, setFilterStat] = useState('');
    const [filterPrio, setFilterPrio] = useState('');
    const [search,     setSearch]     = useState('');
    const [updating,   setUpdating]   = useState(null);
    const [deleting,   setDeleting]   = useState(null);

    const load = useCallback(async () => {
        setLoading(true); setError('');
        try { const res = await superAdminAPI.getAllTasks(); setTasks(res.data); }
        catch (err) { setError(err.response?.data?.message || 'Failed to load tasks'); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    // Derived filter options from loaded tasks
    const projectOptions = [...new Map(tasks.map(t => [t.projectId, t.projectName])).entries()];

    const filtered = tasks.filter(t => {
        if (filterProj && String(t.projectId) !== filterProj) return false;
        if (filterStat && t.taskStatus !== filterStat) return false;
        if (filterPrio && t.priority !== filterPrio) return false;
        if (search && !`${t.title} ${t.projectName} ${t.assignedToName || ''}`.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    const handleAdvance = async (task) => {
        const next = STATUS_NEXT[task.taskStatus];
        if (!next) return;
        setUpdating(task.id);
        try {
            const res = await superAdminAPI.updateTaskStatus(task.id, next);
            setTasks(ts => ts.map(t => t.id === task.id ? res.data : t));
        } catch (err) { console.error(err); }
        finally { setUpdating(null); }
    };

    const handleCancel = async (task) => {
        if (['CANCELLED', 'DONE'].includes(task.taskStatus)) return;
        setUpdating(task.id);
        try {
            const res = await superAdminAPI.updateTaskStatus(task.id, 'CANCELLED');
            setTasks(ts => ts.map(t => t.id === task.id ? res.data : t));
        } catch (err) { console.error(err); }
        finally { setUpdating(null); }
    };

    const handleDelete = async (taskId) => {
        if (!window.confirm('Delete this task? This cannot be undone.')) return;
        setDeleting(taskId);
        try { await superAdminAPI.deleteTask(taskId); setTasks(ts => ts.filter(t => t.id !== taskId)); }
        catch (err) { console.error(err); }
        finally { setDeleting(null); }
    };

    // Stats
    const totalTasks   = tasks.length;
    const pendingTasks = tasks.filter(t => !['DONE', 'CANCELLED'].includes(t.taskStatus)).length;
    const doneTasks    = tasks.filter(t => t.taskStatus === 'DONE').length;
    const criticalOpen = tasks.filter(t => t.priority === 'CRITICAL' && !['DONE', 'CANCELLED'].includes(t.taskStatus)).length;

    return (
        <div className="page-wrapper">
            <Navbar />
            <main className="page-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Tasks</h1>
                        <p className="page-subtitle">All tasks across every project</p>
                    </div>
                    <button className="btn-secondary" onClick={load} disabled={loading} style={{ gap: 6 }}>
                        <IconRefresh />{loading ? 'Refreshing…' : 'Refresh'}
                    </button>
                </div>

                {error && <div className="form-error" style={{ marginBottom: 14 }}>{error}</div>}

                {/* Stat chips */}
                <div className="task-stats-row">
                    <div className="task-stat-chip"><span className="tsc-value">{totalTasks}</span><span className="tsc-label">Total Tasks</span></div>
                    <div className="task-stat-chip tsc-pending"><span className="tsc-value">{pendingTasks}</span><span className="tsc-label">Pending</span></div>
                    <div className="task-stat-chip tsc-done"><span className="tsc-value">{doneTasks}</span><span className="tsc-label">Done</span></div>
                    <div className="task-stat-chip tsc-critical"><span className="tsc-value">{criticalOpen}</span><span className="tsc-label">Critical Open</span></div>
                </div>

                {/* Filters */}
                <div className="filter-bar">
                    <input
                        className="filter-search"
                        placeholder="Search tasks, projects, assignees…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <select value={filterProj} onChange={e => setFilterProj(e.target.value)}>
                        <option value="">All Projects</option>
                        {projectOptions.map(([id, name]) => (
                            <option key={id} value={String(id)}>{name}</option>
                        ))}
                    </select>
                    <select value={filterStat} onChange={e => setFilterStat(e.target.value)}>
                        <option value="">All Statuses</option>
                        {STATUS_ALL.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                    </select>
                    <select value={filterPrio} onChange={e => setFilterPrio(e.target.value)}>
                        <option value="">All Priorities</option>
                        {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(p => <option key={p} value={p}>{PRIO_LABEL[p]}</option>)}
                    </select>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="loading-state">Loading tasks…</div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <p>{tasks.length === 0 ? 'No tasks found. Create tasks within a project first.' : 'No tasks match the current filters.'}</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Project</th>
                                    <th>Status</th>
                                    <th>Priority</th>
                                    <th>Assigned To</th>
                                    <th>Due Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(task => {
                                    const isBusy = updating === task.id || deleting === task.id;
                                    const next   = STATUS_NEXT[task.taskStatus];
                                    return (
                                        <tr key={task.id} className={task.taskStatus === 'DONE' ? 'row-done' : ''}>
                                            <td>
                                                <div className="task-cell-title">{task.title}</div>
                                                {task.description && <div className="task-cell-desc">{task.description}</div>}
                                            </td>
                                            <td><span className="proj-link">{task.projectName}</span></td>
                                            <td><span className={`task-s-badge ${STATUS_CLS[task.taskStatus] || 'ts-todo'}`}>{STATUS_LABEL[task.taskStatus] || task.taskStatus}</span></td>
                                            <td><PriorityBadge priority={task.priority} /></td>
                                            <td>{task.assignedToName ? (
                                                <span className="assignee-chip">{task.assignedToName}</span>
                                            ) : <span className="text-muted">—</span>}</td>
                                            <td>{task.dueDate || <span className="text-muted">—</span>}</td>
                                            <td>
                                                <div className="row-actions">
                                                    {next && (
                                                        <button className="btn-toggle-sm btn-ts-enable" onClick={() => handleAdvance(task)} disabled={isBusy}>
                                                            {isBusy ? '…' : `→ ${STATUS_LABEL[next]}`}
                                                        </button>
                                                    )}
                                                    {!['CANCELLED', 'DONE'].includes(task.taskStatus) && (
                                                        <button className="btn-toggle-sm btn-ts-disable" onClick={() => handleCancel(task)} disabled={isBusy}>
                                                            Cancel
                                                        </button>
                                                    )}
                                                    <button className="btn-icon-danger" onClick={() => handleDelete(task.id)} disabled={isBusy} title="Delete">
                                                        {deleting === task.id ? '…' : <IconTrash />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}
