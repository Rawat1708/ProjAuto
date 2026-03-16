import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { superAdminAPI } from '../services/api';

/* ─── Globe Icon ─── */
const GlobeIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
);

const TABS = [
    { key: 'regions',   label: 'Regions',   icon: '🌐' },
    { key: 'countries', label: 'Countries', icon: '🏳️' },
    { key: 'states',    label: 'States',    icon: '🗺️' },
    { key: 'cities',    label: 'Cities',    icon: '🏙️' },
    { key: 'zones',     label: 'Zones',     icon: '📍' },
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

export default function DemographicsPage() {
    const [activeTab, setActiveTab] = useState('regions');
    const [loading, setLoading]     = useState(false);
    const [error, setError]         = useState('');
    const [success, setSuccess]     = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    // Data
    const [regions,   setRegions]   = useState([]);
    const [countries, setCountries] = useState([]);
    const [states,    setStates]    = useState([]);
    const [cities,    setCities]    = useState([]);
    const [zones,     setZones]     = useState([]);

    // Filters
    const [filterRegionId,  setFilterRegionId]  = useState('');
    const [filterCountryId, setFilterCountryId] = useState('');
    const [filterStateId,   setFilterStateId]   = useState('');

    // Modals
    const [showModal, setShowModal]   = useState(false);
    const [editItem,  setEditItem]    = useState(null);

    // Forms
    const blankRegion  = { regionName: '',  regionCode: '' };
    const blankCountry = { countryName: '', countryCode: '', regionId: '' };
    const blankState   = { stateName: '',   stateCode: '',   countryId: '' };
    const blankCity    = { cityName: '',    cityCode: '',    stateId: '' };
    const blankZone    = { zoneName: '',    zoneCode: '' };

    const blankForms = { regions: blankRegion, countries: blankCountry, states: blankState, cities: blankCity, zones: blankZone };
    const [form, setForm] = useState(blankRegion);

    // Load all data on mount
    useEffect(() => { loadAll(); }, []);

    const loadAll = async () => {
        setLoading(true);
        try {
            const [rRes, cRes, sRes, ciRes, zRes] = await Promise.all([
                superAdminAPI.getRegions(),
                superAdminAPI.getCountries(),
                superAdminAPI.getStates(),
                superAdminAPI.getCities(),
                superAdminAPI.getZones(),
            ]);
            setRegions(rRes.data);
            setCountries(cRes.data);
            setStates(sRes.data);
            setCities(ciRes.data);
            setZones(zRes.data);
        } catch {
            setError('Failed to load demographic data');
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
        setForm(blankForms[activeTab]);
        setFormError('');
        setShowModal(true);
    };

    const openEdit = (item) => {
        setEditItem(item);
        setFormError('');
        if (activeTab === 'regions') {
            setForm({ regionName: item.regionName, regionCode: item.regionCode });
        } else if (activeTab === 'countries') {
            setForm({ countryName: item.countryName, countryCode: item.countryCode, regionId: String(item.regionId || '') });
        } else if (activeTab === 'states') {
            setForm({ stateName: item.stateName, stateCode: item.stateCode, countryId: String(item.countryId || '') });
        } else if (activeTab === 'cities') {
            setForm({ cityName: item.cityName, cityCode: item.cityCode, stateId: String(item.stateId || '') });
        } else {
            setForm({ zoneName: item.zoneName, zoneCode: item.zoneCode || '' });
        }
        setShowModal(true);
    };

    // ─── Submit form ──────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setSubmitting(true);
        try {
            if (activeTab === 'regions') {
                if (!form.regionName || !form.regionCode) { setFormError('Name and Code are required'); setSubmitting(false); return; }
                if (editItem) await superAdminAPI.updateRegion(editItem.id, form);
                else          await superAdminAPI.createRegion(form);
            } else if (activeTab === 'countries') {
                if (!form.countryName || !form.countryCode || !form.regionId) { setFormError('All fields required'); setSubmitting(false); return; }
                const payload = { ...form, regionId: Number(form.regionId) };
                if (editItem) await superAdminAPI.updateCountry(editItem.id, payload);
                else          await superAdminAPI.createCountry(payload);
            } else if (activeTab === 'states') {
                if (!form.stateName || !form.stateCode || !form.countryId) { setFormError('All fields required'); setSubmitting(false); return; }
                const payload = { ...form, countryId: Number(form.countryId) };
                if (editItem) await superAdminAPI.updateState(editItem.id, payload);
                else          await superAdminAPI.createState(payload);
            } else if (activeTab === 'cities') {
                if (!form.cityName || !form.cityCode || !form.stateId) { setFormError('All fields required'); setSubmitting(false); return; }
                const payload = { ...form, stateId: Number(form.stateId) };
                if (editItem) await superAdminAPI.updateCity(editItem.id, payload);
                else          await superAdminAPI.createCity(payload);
            } else {
                if (!form.zoneName) { setFormError('Zone name is required'); setSubmitting(false); return; }
                if (editItem) await superAdminAPI.updateZone(editItem.id, form);
                else          await superAdminAPI.createZone(form);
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
            if (activeTab === 'regions')   await superAdminAPI.deleteRegion(id);
            else if (activeTab === 'countries') await superAdminAPI.deleteCountry(id);
            else if (activeTab === 'states')    await superAdminAPI.deleteState(id);
            else if (activeTab === 'cities')    await superAdminAPI.deleteCity(id);
            else                                await superAdminAPI.deleteZone(id);
            await loadAll();
            flash('Deleted successfully');
        } catch { setError('Delete failed'); }
    };

    // ─── Status toggle ────────────────────────────────────────────────────────
    const toggleStatus = async (id, current, type) => {
        const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        try {
            if (type === 'regions')   await superAdminAPI.updateRegionStatus(id, next);
            else if (type === 'countries') await superAdminAPI.updateCountryStatus(id, next);
            else if (type === 'states')    await superAdminAPI.updateStateStatus(id, next);
            else if (type === 'cities')    await superAdminAPI.updateCityStatus(id, next);
            else                           await superAdminAPI.updateZoneStatus(id, next);
            await loadAll();
        } catch { setError('Status update failed'); }
    };

    // ─── Filtered data ────────────────────────────────────────────────────────
    const filteredCountries = filterRegionId
        ? countries.filter(c => String(c.regionId) === filterRegionId)
        : countries;

    const filteredStates = filterCountryId
        ? states.filter(s => String(s.countryId) === filterCountryId)
        : states;

    const filteredCities = filterStateId
        ? cities.filter(c => String(c.stateId) === filterStateId)
        : cities;

    // ─── Render form fields per tab ───────────────────────────────────────────
    const renderFormFields = () => {
        if (activeTab === 'regions') return (
            <>
                <div className="form-group">
                    <label className="form-label">Region Name *</label>
                    <input className="form-input" value={form.regionName} onChange={e => setForm(f => ({...f, regionName: e.target.value}))} placeholder="e.g. Asia Pacific" />
                </div>
                <div className="form-group">
                    <label className="form-label">Region Code *</label>
                    <input className="form-input" value={form.regionCode} onChange={e => setForm(f => ({...f, regionCode: e.target.value}))} placeholder="e.g. APAC" />
                </div>
            </>
        );
        if (activeTab === 'countries') return (
            <>
                <div className="form-group">
                    <label className="form-label">Region *</label>
                    <select className="form-input" value={form.regionId} onChange={e => setForm(f => ({...f, regionId: e.target.value}))}>
                        <option value="">-- Select Region --</option>
                        {regions.map(r => <option key={r.id} value={r.id}>{r.regionName} ({r.regionCode})</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label className="form-label">Country Name *</label>
                    <input className="form-input" value={form.countryName} onChange={e => setForm(f => ({...f, countryName: e.target.value}))} placeholder="e.g. Singapore" />
                </div>
                <div className="form-group">
                    <label className="form-label">Country Code *</label>
                    <input className="form-input" value={form.countryCode} onChange={e => setForm(f => ({...f, countryCode: e.target.value}))} placeholder="e.g. SGP" />
                </div>
            </>
        );
        if (activeTab === 'states') return (
            <>
                <div className="form-group">
                    <label className="form-label">Country *</label>
                    <select className="form-input" value={form.countryId} onChange={e => setForm(f => ({...f, countryId: e.target.value}))}>
                        <option value="">-- Select Country --</option>
                        {countries.map(c => <option key={c.id} value={c.id}>{c.countryName} ({c.countryCode})</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label className="form-label">State Name *</label>
                    <input className="form-input" value={form.stateName} onChange={e => setForm(f => ({...f, stateName: e.target.value}))} placeholder="e.g. Tamil Nadu" />
                </div>
                <div className="form-group">
                    <label className="form-label">State Code *</label>
                    <input className="form-input" value={form.stateCode} onChange={e => setForm(f => ({...f, stateCode: e.target.value}))} placeholder="e.g. TN" />
                </div>
            </>
        );
        if (activeTab === 'cities') return (
            <>
                <div className="form-group">
                    <label className="form-label">State *</label>
                    <select className="form-input" value={form.stateId} onChange={e => setForm(f => ({...f, stateId: e.target.value}))}>
                        <option value="">-- Select State --</option>
                        {states.map(s => <option key={s.id} value={s.id}>{s.stateName} ({s.stateCode}) — {s.countryName}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label className="form-label">City Name *</label>
                    <input className="form-input" value={form.cityName} onChange={e => setForm(f => ({...f, cityName: e.target.value}))} placeholder="e.g. Chennai" />
                </div>
                <div className="form-group">
                    <label className="form-label">City Code *</label>
                    <input className="form-input" value={form.cityCode} onChange={e => setForm(f => ({...f, cityCode: e.target.value}))} placeholder="e.g. CHN" />
                </div>
            </>
        );
        // zones
        return (
            <>
                <div className="form-group">
                    <label className="form-label">Zone Name *</label>
                    <input className="form-input" value={form.zoneName} onChange={e => setForm(f => ({...f, zoneName: e.target.value}))} placeholder="e.g. North Zone" />
                </div>
                <div className="form-group">
                    <label className="form-label">Zone Code</label>
                    <input className="form-input" value={form.zoneCode} onChange={e => setForm(f => ({...f, zoneCode: e.target.value}))} placeholder="e.g. NZ" />
                </div>
            </>
        );
    };

    // ─── Render table per tab ─────────────────────────────────────────────────
    const renderTable = () => {
        if (activeTab === 'regions') return (
            <table className="data-table">
                <thead><tr><th>#</th><th>Region Name</th><th>Code</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                    {regions.length === 0 ? (
                        <tr><td colSpan="5" className="table-empty">No regions found. Add your first region.</td></tr>
                    ) : regions.map((r, i) => (
                        <tr key={r.id}>
                            <td>{i+1}</td>
                            <td><strong>{r.regionName}</strong></td>
                            <td><span className="code-chip">{r.regionCode}</span></td>
                            <td><StatusBadge status={r.regionStatus} /></td>
                            <td>
                                <div className="action-btns">
                                    <button className="btn-icon btn-edit" onClick={() => openEdit(r)} title="Edit">✏️</button>
                                    <button className="btn-icon btn-toggle" onClick={() => toggleStatus(r.id, r.regionStatus, 'regions')} title="Toggle Status">
                                        {r.regionStatus === 'ACTIVE' ? '🔴' : '🟢'}
                                    </button>
                                    <button className="btn-icon btn-delete" onClick={() => handleDelete(r.id)} title="Delete">🗑️</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );

        if (activeTab === 'countries') return (
            <>
                <div className="demo-filter-bar">
                    <label className="form-label" style={{marginBottom:0}}>Filter by Region:</label>
                    <select className="form-input filter-select" value={filterRegionId} onChange={e => setFilterRegionId(e.target.value)}>
                        <option value="">All Regions</option>
                        {regions.map(r => <option key={r.id} value={r.id}>{r.regionName}</option>)}
                    </select>
                </div>
                <table className="data-table">
                    <thead><tr><th>#</th><th>Country Name</th><th>Code</th><th>Region</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        {filteredCountries.length === 0 ? (
                            <tr><td colSpan="6" className="table-empty">No countries found.</td></tr>
                        ) : filteredCountries.map((c, i) => (
                            <tr key={c.id}>
                                <td>{i+1}</td>
                                <td><strong>{c.countryName}</strong></td>
                                <td><span className="code-chip">{c.countryCode}</span></td>
                                <td>{c.regionName}</td>
                                <td><StatusBadge status={c.countryStatus} /></td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-icon btn-edit" onClick={() => openEdit(c)} title="Edit">✏️</button>
                                        <button className="btn-icon btn-toggle" onClick={() => toggleStatus(c.id, c.countryStatus, 'countries')} title="Toggle Status">
                                            {c.countryStatus === 'ACTIVE' ? '🔴' : '🟢'}
                                        </button>
                                        <button className="btn-icon btn-delete" onClick={() => handleDelete(c.id)} title="Delete">🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </>
        );

        if (activeTab === 'states') return (
            <>
                <div className="demo-filter-bar">
                    <label className="form-label" style={{marginBottom:0}}>Filter by Country:</label>
                    <select className="form-input filter-select" value={filterCountryId} onChange={e => setFilterCountryId(e.target.value)}>
                        <option value="">All Countries</option>
                        {countries.map(c => <option key={c.id} value={c.id}>{c.countryName}</option>)}
                    </select>
                </div>
                <table className="data-table">
                    <thead><tr><th>#</th><th>State Name</th><th>Code</th><th>Country</th><th>Region</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        {filteredStates.length === 0 ? (
                            <tr><td colSpan="7" className="table-empty">No states found.</td></tr>
                        ) : filteredStates.map((s, i) => (
                            <tr key={s.id}>
                                <td>{i+1}</td>
                                <td><strong>{s.stateName}</strong></td>
                                <td><span className="code-chip">{s.stateCode}</span></td>
                                <td>{s.countryName}</td>
                                <td>{s.regionName}</td>
                                <td><StatusBadge status={s.stateStatus} /></td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-icon btn-edit" onClick={() => openEdit(s)} title="Edit">✏️</button>
                                        <button className="btn-icon btn-toggle" onClick={() => toggleStatus(s.id, s.stateStatus, 'states')} title="Toggle Status">
                                            {s.stateStatus === 'ACTIVE' ? '🔴' : '🟢'}
                                        </button>
                                        <button className="btn-icon btn-delete" onClick={() => handleDelete(s.id)} title="Delete">🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </>
        );

        if (activeTab === 'cities') return (
            <>
                <div className="demo-filter-bar">
                    <label className="form-label" style={{marginBottom:0}}>Filter by State:</label>
                    <select className="form-input filter-select" value={filterStateId} onChange={e => setFilterStateId(e.target.value)}>
                        <option value="">All States</option>
                        {states.map(s => <option key={s.id} value={s.id}>{s.stateName} — {s.countryName}</option>)}
                    </select>
                </div>
                <table className="data-table">
                    <thead><tr><th>#</th><th>City Name</th><th>Code</th><th>State</th><th>Country</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        {filteredCities.length === 0 ? (
                            <tr><td colSpan="7" className="table-empty">No cities found.</td></tr>
                        ) : filteredCities.map((c, i) => (
                            <tr key={c.id}>
                                <td>{i+1}</td>
                                <td><strong>{c.cityName}</strong></td>
                                <td><span className="code-chip">{c.cityCode}</span></td>
                                <td>{c.stateName}</td>
                                <td>{c.countryName}</td>
                                <td><StatusBadge status={c.cityStatus} /></td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-icon btn-edit" onClick={() => openEdit(c)} title="Edit">✏️</button>
                                        <button className="btn-icon btn-toggle" onClick={() => toggleStatus(c.id, c.cityStatus, 'cities')} title="Toggle Status">
                                            {c.cityStatus === 'ACTIVE' ? '🔴' : '🟢'}
                                        </button>
                                        <button className="btn-icon btn-delete" onClick={() => handleDelete(c.id)} title="Delete">🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </>
        );

        // zones
        return (
            <table className="data-table">
                <thead><tr><th>#</th><th>Zone Name</th><th>Code</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                    {zones.length === 0 ? (
                        <tr><td colSpan="5" className="table-empty">No zones found.</td></tr>
                    ) : zones.map((z, i) => (
                        <tr key={z.id}>
                            <td>{i+1}</td>
                            <td><strong>{z.zoneName}</strong></td>
                            <td><span className="code-chip">{z.zoneCode || '—'}</span></td>
                            <td><StatusBadge status={z.zoneStatus} /></td>
                            <td>
                                <div className="action-btns">
                                    <button className="btn-icon btn-edit" onClick={() => openEdit(z)} title="Edit">✏️</button>
                                    <button className="btn-icon btn-toggle" onClick={() => toggleStatus(z.id, z.zoneStatus, 'zones')} title="Toggle Status">
                                        {z.zoneStatus === 'ACTIVE' ? '🔴' : '🟢'}
                                    </button>
                                    <button className="btn-icon btn-delete" onClick={() => handleDelete(z.id)} title="Delete">🗑️</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    };

    const currentTab = TABS.find(t => t.key === activeTab);
    const counts = { regions: regions.length, countries: countries.length, states: states.length, cities: cities.length, zones: zones.length };

    return (
        <div className="page-container">
            <Navbar />
            <main className="page-main">
                {/* ── Page Header ── */}
                <div className="page-header">
                    <div className="page-title-block">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <GlobeIcon />
                            <h1 className="page-title">Demographic Management</h1>
                        </div>
                        <p className="page-subtitle">
                            Manage the geographic hierarchy: Region → Country → State → City · and Zones
                        </p>
                    </div>
                    <button className="btn-primary" onClick={openCreate}>
                        + Add {currentTab?.label?.slice(0,-1) || 'Entry'}
                    </button>
                </div>

                {/* ── Hierarchy Summary Chips ── */}
                <div className="demo-hierarchy-bar">
                    {TABS.map((t, idx) => (
                        <div key={t.key} style={{ display: 'flex', alignItems: 'center' }}>
                            <div
                                className={`demo-hier-chip ${activeTab === t.key ? 'demo-hier-chip-active' : ''}`}
                                onClick={() => setActiveTab(t.key)}
                            >
                                <span className="demo-hier-icon">{t.icon}</span>
                                <span className="demo-hier-label">{t.label}</span>
                                <span className="demo-hier-count">{counts[t.key]}</span>
                            </div>
                            {idx < TABS.length - 1 && (
                                <span className="demo-hier-arrow">›</span>
                            )}
                        </div>
                    ))}
                </div>

                {error   && <div className="error-message">{error} <button onClick={() => setError('')} style={{marginLeft:8,background:'none',border:'none',cursor:'pointer',color:'inherit'}}>✕</button></div>}
                {success && <div className="success-message">{success}</div>}

                {/* ── Tab Navigation ── */}
                <div className="detail-tabs" style={{marginBottom: '1.25rem'}}>
                    {TABS.map(t => (
                        <button
                            key={t.key}
                            className={`detail-tab ${activeTab === t.key ? 'detail-tab-active' : ''}`}
                            onClick={() => setActiveTab(t.key)}
                        >
                            {t.icon} {t.label}
                            <span style={{
                                marginLeft: 6,
                                background: activeTab === t.key ? 'rgba(240,170,12,0.25)' : 'rgba(255,255,255,0.08)',
                                color: activeTab === t.key ? '#F0AA0C' : 'var(--text-secondary)',
                                borderRadius: 10,
                                padding: '1px 7px',
                                fontSize: 11,
                                fontWeight: 700,
                            }}>{counts[t.key]}</span>
                        </button>
                    ))}
                </div>

                {/* ── Table Section ── */}
                <div className="section-card">
                    <div className="section-card-header">
                        <h3 className="section-card-title">{currentTab?.icon} {currentTab?.label} Management</h3>
                        <button className="btn-primary btn-sm" onClick={openCreate}>+ Add {currentTab?.label?.slice(0,-1)}</button>
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                            <p>Loading data…</p>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            {renderTable()}
                        </div>
                    )}
                </div>
            </main>

            {/* ── Create / Edit Modal ── */}
            {showModal && (
                <Modal
                    title={`${editItem ? 'Edit' : 'Add'} ${currentTab?.label?.slice(0,-1)}`}
                    onClose={() => setShowModal(false)}
                >
                    <form onSubmit={handleSubmit}>
                        {renderFormFields()}
                        {formError && <div className="form-error">{formError}</div>}
                        <div className="modal-footer">
                            <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button type="submit" className="btn-primary" disabled={submitting}>
                                {submitting ? 'Saving…' : (editItem ? 'Update' : 'Create')}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}
