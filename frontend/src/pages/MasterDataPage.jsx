import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { superAdminAPI } from '../services/api';

/* ─── Icon components ─── */
const GearIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
    </svg>
);

const TABS = [
    { key: 'uomCategories',      label: 'UOM Categories',      icon: '📐' },
    { key: 'uoms',               label: 'Units of Measure',    icon: '📏' },
    { key: 'machineCategories',  label: 'Asset Categories',    icon: '🏗️' },
    { key: 'activityCategories', label: 'Activity Categories', icon: '📋' },
    { key: 'currencies',         label: 'Currencies',          icon: '💰' },
    { key: 'languages',          label: 'Languages',           icon: '🌐' },
];

function StatusBadge({ status }) {
    const active = status === 'ACTIVE';
    return (
        <span className={`status-badge ${active ? 'status-active' : 'status-inactive'}`}>
            {active ? 'Active' : 'Inactive'}
        </span>
    );
}

function Modal({ title, onClose, children }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="modal-title">{title}</h3>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
}

export default function MasterDataPage() {
    const [activeTab, setActiveTab] = useState('uomCategories');
    const [loading, setLoading]     = useState(false);
    const [error, setError]         = useState('');
    const [success, setSuccess]     = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [search, setSearch]       = useState('');

    // Data
    const [uomCategories,      setUomCategories]      = useState([]);
    const [uoms,               setUoms]               = useState([]);
    const [machineCategories,  setMachineCategories]  = useState([]);
    const [activityCategories, setActivityCategories] = useState([]);
    const [currencies,         setCurrencies]         = useState([]);
    const [languages,          setLanguages]          = useState([]);

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [editItem,  setEditItem]  = useState(null);

    // Forms
    const blankUomCat  = { categoryCode: '', categoryName: '', description: '' };
    const blankUom     = { uomCode: '', uomName: '', abbreviation: '', uomCategoryId: '' };
    const blankMacCat  = { categoryCode: '', categoryName: '', description: '' };
    const blankActCat  = { categoryCode: '', categoryName: '', description: '' };
    const blankCurr    = { currencyCode: '', currencyName: '', symbol: '', countryName: '' };
    const blankLang    = { languageCode: '', languageName: '', nativeName: '' };
    const blankForms   = {
        uomCategories: blankUomCat,
        uoms: blankUom,
        machineCategories: blankMacCat,
        activityCategories: blankActCat,
        currencies: blankCurr,
        languages: blankLang,
    };
    const [form, setForm] = useState(blankUomCat);

    // Load all data on mount
    useEffect(() => { loadAll(); }, []);

    const loadAll = async () => {
        setLoading(true);
        try {
            const [ucRes, uRes, mcRes, acRes, cRes, lRes] = await Promise.all([
                superAdminAPI.getUomCategories(),
                superAdminAPI.getUoms(),
                superAdminAPI.getMachineCategories(),
                superAdminAPI.getActivityCategories(),
                superAdminAPI.getCurrencies(),
                superAdminAPI.getLanguages(),
            ]);
            setUomCategories(ucRes.data);
            setUoms(uRes.data);
            setMachineCategories(mcRes.data);
            setActivityCategories(acRes.data);
            setCurrencies(cRes.data);
            setLanguages(lRes.data);
        } catch {
            setError('Failed to load master data');
        } finally {
            setLoading(false);
        }
    };

    const flash = (msg) => {
        setSuccess(msg);
        setTimeout(() => setSuccess(''), 3000);
    };

    // ─── Open modal ───────────────────────────────────────────────────────────
    const openCreate = () => {
        setEditItem(null);
        setForm({ ...blankForms[activeTab] });
        setFormError('');
        setShowModal(true);
    };

    const openEdit = (item) => {
        setEditItem(item);
        setFormError('');
        if (activeTab === 'uomCategories') {
            setForm({ categoryCode: item.categoryCode, categoryName: item.categoryName, description: item.description || '' });
        } else if (activeTab === 'uoms') {
            setForm({ uomCode: item.uomCode, uomName: item.uomName, abbreviation: item.abbreviation || '', uomCategoryId: String(item.uomCategoryId || '') });
        } else if (activeTab === 'machineCategories') {
            setForm({ categoryCode: item.categoryCode, categoryName: item.categoryName, description: item.description || '' });
        } else if (activeTab === 'activityCategories') {
            setForm({ categoryCode: item.categoryCode, categoryName: item.categoryName, description: item.description || '' });
        } else if (activeTab === 'currencies') {
            setForm({ currencyCode: item.currencyCode, currencyName: item.currencyName, symbol: item.symbol || '', countryName: item.countryName || '' });
        } else {
            setForm({ languageCode: item.languageCode, languageName: item.languageName, nativeName: item.nativeName || '' });
        }
        setShowModal(true);
    };

    // ─── Submit form ──────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setSubmitting(true);
        try {
            if (activeTab === 'uomCategories') {
                if (!form.categoryCode || !form.categoryName) { setFormError('Code and Name are required'); setSubmitting(false); return; }
                if (editItem) await superAdminAPI.updateUomCategory(editItem.id, form);
                else          await superAdminAPI.createUomCategory(form);
            } else if (activeTab === 'uoms') {
                if (!form.uomCode || !form.uomName) { setFormError('Code and Name are required'); setSubmitting(false); return; }
                const payload = { ...form, uomCategoryId: form.uomCategoryId ? Number(form.uomCategoryId) : null };
                if (editItem) await superAdminAPI.updateUom(editItem.id, payload);
                else          await superAdminAPI.createUom(payload);
            } else if (activeTab === 'machineCategories') {
                if (!form.categoryCode || !form.categoryName) { setFormError('Code and Name are required'); setSubmitting(false); return; }
                if (editItem) await superAdminAPI.updateMachineCategory(editItem.id, form);
                else          await superAdminAPI.createMachineCategory(form);
            } else if (activeTab === 'activityCategories') {
                if (!form.categoryCode || !form.categoryName) { setFormError('Code and Name are required'); setSubmitting(false); return; }
                if (editItem) await superAdminAPI.updateActivityCategory(editItem.id, form);
                else          await superAdminAPI.createActivityCategory(form);
            } else if (activeTab === 'currencies') {
                if (!form.currencyCode || !form.currencyName) { setFormError('Code and Name are required'); setSubmitting(false); return; }
                if (editItem) await superAdminAPI.updateCurrency(editItem.id, form);
                else          await superAdminAPI.createCurrency(form);
            } else {
                if (!form.languageCode || !form.languageName) { setFormError('Code and Name are required'); setSubmitting(false); return; }
                if (editItem) await superAdminAPI.updateLanguage(editItem.id, form);
                else          await superAdminAPI.createLanguage(form);
            }
            await loadAll();
            setShowModal(false);
            flash(editItem ? 'Updated successfully' : 'Created successfully');
        } catch (err) {
            setFormError(err.response?.data?.message || err.response?.data || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    // ─── Delete ───────────────────────────────────────────────────────────────
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this entry?')) return;
        try {
            if (activeTab === 'uomCategories')         await superAdminAPI.deleteUomCategory(id);
            else if (activeTab === 'uoms')              await superAdminAPI.deleteUom(id);
            else if (activeTab === 'machineCategories')  await superAdminAPI.deleteMachineCategory(id);
            else if (activeTab === 'activityCategories') await superAdminAPI.deleteActivityCategory(id);
            else if (activeTab === 'currencies')         await superAdminAPI.deleteCurrency(id);
            else                                        await superAdminAPI.deleteLanguage(id);
            await loadAll();
            flash('Deleted successfully');
        } catch { setError('Delete failed'); }
    };

    // ─── Status toggle ────────────────────────────────────────────────────────
    const toggleStatus = async (id, current) => {
        const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        try {
            if (activeTab === 'uomCategories')         await superAdminAPI.updateUomCategoryStatus(id, next);
            else if (activeTab === 'uoms')              await superAdminAPI.updateUomStatus(id, next);
            else if (activeTab === 'machineCategories')  await superAdminAPI.updateMachineCategoryStatus(id, next);
            else if (activeTab === 'activityCategories') await superAdminAPI.updateActivityCategoryStatus(id, next);
            else if (activeTab === 'currencies')         await superAdminAPI.updateCurrencyStatus(id, next);
            else                                        await superAdminAPI.updateLanguageStatus(id, next);
            await loadAll();
        } catch { setError('Status update failed'); }
    };

    // ─── Filtered rows ────────────────────────────────────────────────────────
    const getRows = () => {
        const q = search.toLowerCase();
        if (activeTab === 'uomCategories')
            return uomCategories.filter(r => r.categoryName?.toLowerCase().includes(q) || r.categoryCode?.toLowerCase().includes(q));
        if (activeTab === 'uoms')
            return uoms.filter(r => r.uomName?.toLowerCase().includes(q) || r.uomCode?.toLowerCase().includes(q) || r.uomCategoryName?.toLowerCase().includes(q));
        if (activeTab === 'machineCategories')
            return machineCategories.filter(r => r.categoryName?.toLowerCase().includes(q) || r.categoryCode?.toLowerCase().includes(q));
        if (activeTab === 'activityCategories')
            return activityCategories.filter(r => r.categoryName?.toLowerCase().includes(q) || r.categoryCode?.toLowerCase().includes(q));
        if (activeTab === 'currencies')
            return currencies.filter(r => r.currencyName?.toLowerCase().includes(q) || r.currencyCode?.toLowerCase().includes(q) || r.symbol?.toLowerCase().includes(q));
        return languages.filter(r => r.languageName?.toLowerCase().includes(q) || r.languageCode?.toLowerCase().includes(q) || r.nativeName?.toLowerCase().includes(q));
    };

    const rows = getRows();

    // ─── Modal title ──────────────────────────────────────────────────────────
    const modalTitle = () => {
        const labels = { uomCategories: 'UOM Category', uoms: 'Unit of Measurement', machineCategories: 'Asset Category', activityCategories: 'Activity Category', currencies: 'Currency', languages: 'Language' };
        return `${editItem ? 'Edit' : 'Add'} ${labels[activeTab]}`;
    };

    // ─── Form fields ──────────────────────────────────────────────────────────
    const renderFormFields = () => {
        if (activeTab === 'uomCategories' || activeTab === 'machineCategories' || activeTab === 'activityCategories') {
            const namePlaceholder = activeTab === 'uomCategories' ? 'e.g. Length' : activeTab === 'machineCategories' ? 'e.g. Excavator' : 'e.g. Civil Work';
            return (
                <>
                    <div className="form-row">
                        <label>Code <span className="required">*</span></label>
                        <input className="form-input" value={form.categoryCode || ''} onChange={e => setForm({ ...form, categoryCode: e.target.value })} placeholder="e.g. ACT" />
                    </div>
                    <div className="form-row">
                        <label>Name <span className="required">*</span></label>
                        <input className="form-input" value={form.categoryName || ''} onChange={e => setForm({ ...form, categoryName: e.target.value })} placeholder={namePlaceholder} />
                    </div>
                    <div className="form-row">
                        <label>Description</label>
                        <input className="form-input" value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Optional description" />
                    </div>
                </>
            );
        }
        if (activeTab === 'uoms') {
            return (
                <>
                    <div className="form-row">
                        <label>UOM Code <span className="required">*</span></label>
                        <input className="form-input" value={form.uomCode || ''} onChange={e => setForm({ ...form, uomCode: e.target.value })} placeholder="e.g. MTR" />
                    </div>
                    <div className="form-row">
                        <label>UOM Name <span className="required">*</span></label>
                        <input className="form-input" value={form.uomName || ''} onChange={e => setForm({ ...form, uomName: e.target.value })} placeholder="e.g. Meter" />
                    </div>
                    <div className="form-row">
                        <label>Abbreviation</label>
                        <input className="form-input" value={form.abbreviation || ''} onChange={e => setForm({ ...form, abbreviation: e.target.value })} placeholder="e.g. m" />
                    </div>
                    <div className="form-row">
                        <label>Category</label>
                        <select className="form-input" value={form.uomCategoryId || ''} onChange={e => setForm({ ...form, uomCategoryId: e.target.value })}>
                            <option value="">-- Select Category --</option>
                            {uomCategories.filter(c => c.status === 'ACTIVE').map(c => (
                                <option key={c.id} value={c.id}>{c.categoryName}</option>
                            ))}
                        </select>
                    </div>
                </>
            );
        }
        // currencies
        if (activeTab === 'currencies') {
            return (
                <>
                    <div className="form-row">
                        <label>Currency Code <span className="required">*</span></label>
                        <input className="form-input" value={form.currencyCode || ''} onChange={e => setForm({ ...form, currencyCode: e.target.value })} placeholder="e.g. USD" />
                    </div>
                    <div className="form-row">
                        <label>Currency Name <span className="required">*</span></label>
                        <input className="form-input" value={form.currencyName || ''} onChange={e => setForm({ ...form, currencyName: e.target.value })} placeholder="e.g. US Dollar" />
                    </div>
                    <div className="form-row">
                        <label>Symbol</label>
                        <input className="form-input" value={form.symbol || ''} onChange={e => setForm({ ...form, symbol: e.target.value })} placeholder="e.g. $" />
                    </div>
                    <div className="form-row">
                        <label>Country</label>
                        <input className="form-input" value={form.countryName || ''} onChange={e => setForm({ ...form, countryName: e.target.value })} placeholder="e.g. United States" />
                    </div>
                </>
            );
        }
        // languages
        return (
            <>
                <div className="form-row">
                    <label>Language Code <span className="required">*</span></label>
                    <input className="form-input" value={form.languageCode || ''} onChange={e => setForm({ ...form, languageCode: e.target.value })} placeholder="e.g. EN" />
                </div>
                <div className="form-row">
                    <label>Language Name <span className="required">*</span></label>
                    <input className="form-input" value={form.languageName || ''} onChange={e => setForm({ ...form, languageName: e.target.value })} placeholder="e.g. English" />
                </div>
                <div className="form-row">
                    <label>Native Name</label>
                    <input className="form-input" value={form.nativeName || ''} onChange={e => setForm({ ...form, nativeName: e.target.value })} placeholder="e.g. English, Deutsch…" />
                </div>
            </>
        );
    };

    // ─── Table columns ────────────────────────────────────────────────────────
    const renderTable = () => {
        if (activeTab === 'uomCategories' || activeTab === 'machineCategories' || activeTab === 'activityCategories') {
            return (
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Status</th>
                            <th>Created By</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr><td colSpan={7} className="empty-state">No records found</td></tr>
                        ) : rows.map((row, i) => (
                            <tr key={row.id}>
                                <td>{i + 1}</td>
                                <td><span className="code-chip">{row.categoryCode}</span></td>
                                <td className="name-cell">{row.categoryName}</td>
                                <td className="desc-cell">{row.description || '—'}</td>
                                <td><StatusBadge status={row.status} /></td>
                                <td>{row.createdBy || '—'}</td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-action btn-edit" onClick={() => openEdit(row)} title="Edit">✏️</button>
                                        <button
                                            className={`btn-action ${row.status === 'ACTIVE' ? 'btn-deactivate' : 'btn-activate'}`}
                                            onClick={() => toggleStatus(row.id, row.status)}
                                            title={row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                        >
                                            {row.status === 'ACTIVE' ? '⏸' : '▶'}
                                        </button>
                                        <button className="btn-action btn-delete" onClick={() => handleDelete(row.id)} title="Delete">🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }
        if (activeTab === 'uoms') {
            return (
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Abbreviation</th>
                            <th>Category</th>
                            <th>Status</th>
                            <th>Created By</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr><td colSpan={8} className="empty-state">No records found</td></tr>
                        ) : rows.map((row, i) => (
                            <tr key={row.id}>
                                <td>{i + 1}</td>
                                <td><span className="code-chip">{row.uomCode}</span></td>
                                <td className="name-cell">{row.uomName}</td>
                                <td>{row.abbreviation || '—'}</td>
                                <td><span className="tag-chip">{row.uomCategoryName || '—'}</span></td>
                                <td><StatusBadge status={row.status} /></td>
                                <td>{row.createdBy || '—'}</td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-action btn-edit" onClick={() => openEdit(row)} title="Edit">✏️</button>
                                        <button
                                            className={`btn-action ${row.status === 'ACTIVE' ? 'btn-deactivate' : 'btn-activate'}`}
                                            onClick={() => toggleStatus(row.id, row.status)}
                                            title={row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                        >
                                            {row.status === 'ACTIVE' ? '⏸' : '▶'}
                                        </button>
                                        <button className="btn-action btn-delete" onClick={() => handleDelete(row.id)} title="Delete">🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }
        // currencies
        if (activeTab === 'currencies') {
            return (
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Symbol</th>
                            <th>Country</th>
                            <th>Status</th>
                            <th>Created By</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr><td colSpan={8} className="empty-state">No records found</td></tr>
                        ) : rows.map((row, i) => (
                            <tr key={row.id}>
                                <td>{i + 1}</td>
                                <td><span className="code-chip">{row.currencyCode}</span></td>
                                <td className="name-cell">{row.currencyName}</td>
                                <td><span className="symbol-chip">{row.symbol || '—'}</span></td>
                                <td>{row.countryName || '—'}</td>
                                <td><StatusBadge status={row.status} /></td>
                                <td>{row.createdBy || '—'}</td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-action btn-edit" onClick={() => openEdit(row)} title="Edit">✏️</button>
                                        <button
                                            className={`btn-action ${row.status === 'ACTIVE' ? 'btn-deactivate' : 'btn-activate'}`}
                                            onClick={() => toggleStatus(row.id, row.status)}
                                            title={row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                        >
                                            {row.status === 'ACTIVE' ? '⏸' : '▶'}
                                        </button>
                                        <button className="btn-action btn-delete" onClick={() => handleDelete(row.id)} title="Delete">🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }
        // languages
        return (
            <table className="data-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Code</th>
                        <th>Language Name</th>
                        <th>Native Name</th>
                        <th>Status</th>
                        <th>Created By</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 ? (
                        <tr><td colSpan={7} className="empty-state">No records found</td></tr>
                    ) : rows.map((row, i) => (
                        <tr key={row.id}>
                            <td>{i + 1}</td>
                            <td><span className="code-chip">{row.languageCode}</span></td>
                            <td className="name-cell">{row.languageName}</td>
                            <td style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>{row.nativeName || '—'}</td>
                            <td><StatusBadge status={row.status} /></td>
                            <td>{row.createdBy || '—'}</td>
                            <td>
                                <div className="action-btns">
                                    <button className="btn-action btn-edit" onClick={() => openEdit(row)} title="Edit">✏️</button>
                                    <button
                                        className={`btn-action ${row.status === 'ACTIVE' ? 'btn-deactivate' : 'btn-activate'}`}
                                        onClick={() => toggleStatus(row.id, row.status)}
                                        title={row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                    >
                                        {row.status === 'ACTIVE' ? '⏸' : '▶'}
                                    </button>
                                    <button className="btn-action btn-delete" onClick={() => handleDelete(row.id)} title="Delete">🗑️</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    };

    // ─── KPI counts ───────────────────────────────────────────────────────────
    const kpis = [
        { label: 'UOM Categories',      count: uomCategories.length,      active: uomCategories.filter(r => r.status === 'ACTIVE').length,      tab: 'uomCategories',      color: '#6366F1' },
        { label: 'Units of Measure',    count: uoms.length,               active: uoms.filter(r => r.status === 'ACTIVE').length,               tab: 'uoms',               color: '#10B981' },
        { label: 'Asset Categories',    count: machineCategories.length,  active: machineCategories.filter(r => r.status === 'ACTIVE').length,  tab: 'machineCategories',  color: '#F59E0B' },
        { label: 'Activity Categories', count: activityCategories.length, active: activityCategories.filter(r => r.status === 'ACTIVE').length, tab: 'activityCategories', color: '#EF4444' },
        { label: 'Currencies',          count: currencies.length,         active: currencies.filter(r => r.status === 'ACTIVE').length,         tab: 'currencies',         color: '#3B82F6' },
        { label: 'Languages',           count: languages.length,          active: languages.filter(r => r.status === 'ACTIVE').length,          tab: 'languages',          color: '#8B5CF6' },
    ];

    return (
        <div className="app-shell">
            <Navbar />
            <div className="page-wrapper">
                {/* ─── Page Header ─── */}
                <div className="page-header">
                    <div className="page-header-left">
                        <div className="page-header-icon"><GearIcon /></div>
                        <div>
                            <h1 className="page-title">Master Data &amp; Units</h1>
                            <p className="page-subtitle">Manage UOM categories, units of measurement, asset categories, activity categories, currencies, and languages</p>
                        </div>
                    </div>
                    <button className="btn-primary" onClick={openCreate}>
                        + Add {TABS.find(t => t.key === activeTab)?.label?.replace(/s$/, '')}
                    </button>
                </div>

                {/* ─── Alerts ─── */}
                {error   && <div className="alert alert-error">⚠ {error}   <button onClick={() => setError('')}>✕</button></div>}
                {success && <div className="alert alert-success">✔ {success}</div>}

                {/* ─── KPI Row ─── */}
                <div className="md-kpi-row">
                    {kpis.map(k => (
                        <div key={k.tab} className={`md-kpi-card ${activeTab === k.tab ? 'md-kpi-active' : ''}`}
                             style={{ '--kpi-color': k.color }}
                             onClick={() => { setActiveTab(k.tab); setSearch(''); }}>
                            <div className="md-kpi-value">{k.count}</div>
                            <div className="md-kpi-label">{k.label}</div>
                            <div className="md-kpi-sub">{k.active} Active</div>
                        </div>
                    ))}
                </div>

                {/* ─── Tabs ─── */}
                <div className="tabs-bar">
                    {TABS.map(t => (
                        <button key={t.key} className={`tab-btn ${activeTab === t.key ? 'tab-active' : ''}`}
                                onClick={() => { setActiveTab(t.key); setSearch(''); }}>
                            {t.icon} {t.label}
                        </button>
                    ))}
                </div>

                {/* ─── Table Card ─── */}
                <div className="section-card">
                    <div className="section-toolbar">
                        <div className="search-wrap">
                            <span className="search-icon">🔍</span>
                            <input className="search-input" placeholder={`Search ${TABS.find(t => t.key === activeTab)?.label}…`}
                                   value={search} onChange={e => setSearch(e.target.value)} />
                        </div>
                        <span className="result-hint">{rows.length} record{rows.length !== 1 ? 's' : ''}</span>
                    </div>

                    {loading ? (
                        <div className="loading-state">Loading master data…</div>
                    ) : (
                        <div className="table-scroll">{renderTable()}</div>
                    )}
                </div>

                {/* ─── Modal ─── */}
                {showModal && (
                    <Modal title={modalTitle()} onClose={() => setShowModal(false)}>
                        <form onSubmit={handleSubmit} className="modal-form">
                            {renderFormFields()}
                            {formError && <div className="form-error">⚠ {formError}</div>}
                            <div className="modal-actions">
                                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>
                                    {submitting ? 'Saving…' : (editItem ? 'Update' : 'Create')}
                                </button>
                            </div>
                        </form>
                    </Modal>
                )}
            </div>
        </div>
    );
}
