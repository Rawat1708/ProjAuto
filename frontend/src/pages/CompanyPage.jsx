import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { superAdminAPI } from '../services/api';

export default function CompanyPage() {
  const [companies, setCompanies]         = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [branches, setBranches]           = useState([]);
  const [departments, setDepartments]     = useState([]);
  const [activeTab, setActiveTab]         = useState('branches');
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');

  // modals
  const [showCreateCompany, setShowCreateCompany]       = useState(false);
  const [showCreateBranch, setShowCreateBranch]         = useState(false);
  const [showCreateDepartment, setShowCreateDepartment] = useState(false);

  const [companyForm, setCompanyForm] = useState({
    companyName: '', companyCode: '', companyType: 'PRIVATE',
    picName: '', picEmailId: '', picContactNumber: '',
    addressLine1: '', addressLine2: '', postalCode: '', parentCompanyId: ''
  });
  const [branchForm, setBranchForm] = useState({
    branchName: '', branchCode: '', isHeadOffice: false,
    picName: '', picEmailId: '', contactNumberOffice: '',
    contactNumberMobile: '', addressLine1: '', addressLine2: '', postalCode: ''
  });
  const [deptForm, setDeptForm] = useState({
    departmentName: '', departmentCode: '', departmentType: 'INTERNAL'
  });

  const [formError,  setFormError]  = useState('');
  const [submitting, setSubmitting] = useState(false);

  // ─── Load companies ─────────────────────────────────────────────────────────
  const loadCompanies = async () => {
    try {
      setLoading(true);
      const res = await superAdminAPI.getCompanies();
      setCompanies(res.data);
    } catch {
      setError('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCompanies(); }, []);

  // ─── Select company ─────────────────────────────────────────────────────────
  const handleSelectCompany = async (company) => {
    if (selectedCompany?.id === company.id) {
      setSelectedCompany(null);
      setBranches([]);
      setDepartments([]);
      return;
    }
    setSelectedCompany(company);
    setActiveTab('branches');
    try {
      const [bRes, dRes] = await Promise.all([
        superAdminAPI.getBranches(company.id),
        superAdminAPI.getDepartments(company.id)
      ]);
      setBranches(bRes.data);
      setDepartments(dRes.data);
    } catch {
      setError('Failed to load company details');
    }
  };

  // ─── Status toggles ─────────────────────────────────────────────────────────
  const toggleCompanyStatus = async (id, current) => {
    const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await superAdminAPI.updateCompanyStatus(id, next);
    await loadCompanies();
    if (selectedCompany?.id === id) setSelectedCompany(c => ({ ...c, companyStatus: next }));
  };

  const toggleBranchStatus = async (id, current) => {
    const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await superAdminAPI.updateBranchStatus(selectedCompany.id, id, next);
    const res = await superAdminAPI.getBranches(selectedCompany.id);
    setBranches(res.data);
  };

  const toggleDeptStatus = async (id, current) => {
    const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await superAdminAPI.updateDepartmentStatus(selectedCompany.id, id, next);
    const res = await superAdminAPI.getDepartments(selectedCompany.id);
    setDepartments(res.data);
  };

  // ─── Create company ─────────────────────────────────────────────────────────
  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!companyForm.companyName || !companyForm.companyCode || !companyForm.picName ||
        !companyForm.picEmailId || !companyForm.picContactNumber) {
      setFormError('Please fill all required fields');
      return;
    }
    try {
      setSubmitting(true);
      await superAdminAPI.createCompany({
        ...companyForm,
        parentCompanyId: companyForm.parentCompanyId || null
      });
      setShowCreateCompany(false);
      setCompanyForm({ companyName: '', companyCode: '', companyType: 'PRIVATE',
        picName: '', picEmailId: '', picContactNumber: '',
        addressLine1: '', addressLine2: '', postalCode: '', parentCompanyId: '' });
      await loadCompanies();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create company');
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Create branch ─────────────────────────────────────────────────────────
  const handleCreateBranch = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!branchForm.branchName || !branchForm.branchCode) {
      setFormError('Branch name and code are required');
      return;
    }
    try {
      setSubmitting(true);
      await superAdminAPI.createBranch(selectedCompany.id, branchForm);
      setShowCreateBranch(false);
      setBranchForm({ branchName: '', branchCode: '', isHeadOffice: false,
        picName: '', picEmailId: '', contactNumberOffice: '',
        contactNumberMobile: '', addressLine1: '', addressLine2: '', postalCode: '' });
      const res = await superAdminAPI.getBranches(selectedCompany.id);
      setBranches(res.data);
      await loadCompanies();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create branch');
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Create department ─────────────────────────────────────────────────────
  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!deptForm.departmentName || !deptForm.departmentCode) {
      setFormError('Department name and code are required');
      return;
    }
    try {
      setSubmitting(true);
      await superAdminAPI.createDepartment(selectedCompany.id, deptForm);
      setShowCreateDepartment(false);
      setDeptForm({ departmentName: '', departmentCode: '', departmentType: 'INTERNAL' });
      const res = await superAdminAPI.getDepartments(selectedCompany.id);
      setDepartments(res.data);
      await loadCompanies();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create department');
    } finally {
      setSubmitting(false);
    }
  };

  const closeModals = () => {
    setShowCreateCompany(false);
    setShowCreateBranch(false);
    setShowCreateDepartment(false);
    setFormError('');
  };

  return (
    <div className="page-container">
      <Navbar />
      <main className="page-main">
        {/* ─── Header ───────────────────────────────────────────── */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Company Management</h1>
            <p className="page-subtitle">Manage companies, branches &amp; departments</p>
          </div>
          <button className="btn-primary" onClick={() => { setFormError(''); setShowCreateCompany(true); }}>
            + New Company
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        {/* ─── Companies Table ─────────────────────────────────── */}
        <div className="table-card">
          <div className="table-header">
            <h2 className="table-title">Companies ({companies.length})</h2>
          </div>

          {loading ? (
            <div className="empty-state">Loading companies...</div>
          ) : companies.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🏢</div>
              <p>No companies yet. Create your first company above.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Company</th>
                  <th>Code</th>
                  <th>Type</th>
                  <th>POC</th>
                  <th>Branches</th>
                  <th>Departments</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c, i) => (
                  <tr key={c.id} className={selectedCompany?.id === c.id ? 'row-selected' : ''}>
                    <td className="td-number">{i + 1}</td>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar" style={{ background: 'var(--accent-secondary)' }}>
                          {c.companyName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="user-name">{c.companyName}</div>
                          {c.parentCompanyName && (
                            <div className="user-email">Parent: {c.parentCompanyName}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td><code className="code-cell">{c.companyCode}</code></td>
                    <td><span className="badge badge-type">{c.companyType || '—'}</span></td>
                    <td>
                      <div className="user-name">{c.picName}</div>
                      <div className="user-email">{c.picEmailId}</div>
                    </td>
                    <td><span className="count-badge">{c.branchCount}</span></td>
                    <td><span className="count-badge">{c.departmentCount}</span></td>
                    <td>
                      <span className={`status-badge ${c.companyStatus === 'ACTIVE' ? 'status-enabled' : 'status-disabled'}`}>
                        {c.companyStatus}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-action btn-action-info"
                          onClick={() => handleSelectCompany(c)}
                        >
                          {selectedCompany?.id === c.id ? 'Close' : 'Manage'}
                        </button>
                        <button
                          className={`btn-action ${c.companyStatus === 'ACTIVE' ? 'btn-action-disable' : 'btn-action-enable'}`}
                          onClick={() => toggleCompanyStatus(c.id, c.companyStatus)}
                        >
                          {c.companyStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* ─── Company Detail Panel ─────────────────────────────── */}
        {selectedCompany && (
          <div className="detail-panel">
            <div className="detail-panel-header">
              <div>
                <h2 className="detail-panel-title">
                  🏢 {selectedCompany.companyName}
                </h2>
                <p className="detail-panel-subtitle">
                  {selectedCompany.companyCode} &bull; {selectedCompany.picContactNumber}
                </p>
              </div>
              <div className="detail-panel-actions">
                {activeTab === 'branches' ? (
                  <button className="btn-primary btn-sm"
                    onClick={() => { setFormError(''); setShowCreateBranch(true); }}>
                    + Add Branch
                  </button>
                ) : (
                  <button className="btn-primary btn-sm"
                    onClick={() => { setFormError(''); setShowCreateDepartment(true); }}>
                    + Add Department
                  </button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="detail-tabs">
              <button
                className={`detail-tab ${activeTab === 'branches' ? 'detail-tab-active' : ''}`}
                onClick={() => setActiveTab('branches')}
              >
                Branches ({branches.length})
              </button>
              <button
                className={`detail-tab ${activeTab === 'departments' ? 'detail-tab-active' : ''}`}
                onClick={() => setActiveTab('departments')}
              >
                Departments ({departments.length})
              </button>
            </div>

            {/* Branches Tab */}
            {activeTab === 'branches' && (
              branches.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🏬</div>
                  <p>No branches yet. Add the first branch.</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Branch</th>
                      <th>Code</th>
                      <th>Head Office</th>
                      <th>POC</th>
                      <th>Contact</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {branches.map((b, i) => (
                      <tr key={b.id}>
                        <td className="td-number">{i + 1}</td>
                        <td>
                          <div className="user-name">{b.branchName}</div>
                          {b.addressLine1 && <div className="user-email">{b.addressLine1}</div>}
                        </td>
                        <td><code className="code-cell">{b.branchCode}</code></td>
                        <td>
                          {b.headOffice
                            ? <span className="badge badge-hq">HQ</span>
                            : <span className="user-email">No</span>}
                        </td>
                        <td>
                          <div className="user-name">{b.picName || '—'}</div>
                          <div className="user-email">{b.picEmailId || ''}</div>
                        </td>
                        <td><div className="user-email">{b.contactNumberMobile || b.contactNumberOffice || '—'}</div></td>
                        <td>
                          <span className={`status-badge ${b.branchStatus === 'ACTIVE' ? 'status-enabled' : 'status-disabled'}`}>
                            {b.branchStatus}
                          </span>
                        </td>
                        <td>
                          <button
                            className={`btn-action ${b.branchStatus === 'ACTIVE' ? 'btn-action-disable' : 'btn-action-enable'}`}
                            onClick={() => toggleBranchStatus(b.id, b.branchStatus)}
                          >
                            {b.branchStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}

            {/* Departments Tab */}
            {activeTab === 'departments' && (
              departments.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🗂️</div>
                  <p>No departments yet. Add the first department.</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Department</th>
                      <th>Code</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departments.map((d, i) => (
                      <tr key={d.id}>
                        <td className="td-number">{i + 1}</td>
                        <td><div className="user-name">{d.departmentName}</div></td>
                        <td><code className="code-cell">{d.departmentCode}</code></td>
                        <td><span className="badge badge-type">{d.departmentType || '—'}</span></td>
                        <td>
                          <span className={`status-badge ${d.departmentStatus === 'ACTIVE' ? 'status-enabled' : 'status-disabled'}`}>
                            {d.departmentStatus}
                          </span>
                        </td>
                        <td>
                          <button
                            className={`btn-action ${d.departmentStatus === 'ACTIVE' ? 'btn-action-disable' : 'btn-action-enable'}`}
                            onClick={() => toggleDeptStatus(d.id, d.departmentStatus)}
                          >
                            {d.departmentStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}
          </div>
        )}
      </main>

      {/* ════════════ Create Company Modal ════════════ */}
      {showCreateCompany && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create New Company</h3>
              <button className="modal-close" onClick={closeModals}>×</button>
            </div>
            <form onSubmit={handleCreateCompany}>
              <div className="modal-body">
                {formError && <div className="alert-error">{formError}</div>}
                <div className="modal-form">
                  <div className="form-group">
                    <label className="form-label">Company Name *</label>
                    <input className="form-input" placeholder="Acme Corporation"
                      value={companyForm.companyName}
                      onChange={e => setCompanyForm(f => ({ ...f, companyName: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company Code *</label>
                    <input className="form-input" placeholder="ACME"
                      value={companyForm.companyCode}
                      onChange={e => setCompanyForm(f => ({ ...f, companyCode: e.target.value.toUpperCase() }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company Type</label>
                    <select className="form-select"
                      value={companyForm.companyType}
                      onChange={e => setCompanyForm(f => ({ ...f, companyType: e.target.value }))}>
                      <option value="PRIVATE">PRIVATE</option>
                      <option value="PUBLIC">PUBLIC</option>
                      <option value="SUBSIDIARY">SUBSIDIARY</option>
                      <option value="PARTNERSHIP">PARTNERSHIP</option>
                      <option value="GOVERNMENT">GOVERNMENT</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">POC Name *</label>
                    <input className="form-input" placeholder="John Doe"
                      value={companyForm.picName}
                      onChange={e => setCompanyForm(f => ({ ...f, picName: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">POC Email *</label>
                    <input className="form-input" type="email" placeholder="john@acme.com"
                      value={companyForm.picEmailId}
                      onChange={e => setCompanyForm(f => ({ ...f, picEmailId: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">POC Contact *</label>
                    <input className="form-input" placeholder="+1-555-0100"
                      value={companyForm.picContactNumber}
                      onChange={e => setCompanyForm(f => ({ ...f, picContactNumber: e.target.value }))} />
                  </div>
                  <div className="form-group form-group-full">
                    <label className="form-label">Address Line 1</label>
                    <input className="form-input" placeholder="123 Main Street"
                      value={companyForm.addressLine1}
                      onChange={e => setCompanyForm(f => ({ ...f, addressLine1: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address Line 2</label>
                    <input className="form-input" placeholder="Suite 100"
                      value={companyForm.addressLine2}
                      onChange={e => setCompanyForm(f => ({ ...f, addressLine2: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Postal Code</label>
                    <input className="form-input" placeholder="10001"
                      value={companyForm.postalCode}
                      onChange={e => setCompanyForm(f => ({ ...f, postalCode: e.target.value }))} />
                  </div>
                  <div className="form-group form-group-full">
                    <label className="form-label">Parent Company</label>
                    <select className="form-select"
                      value={companyForm.parentCompanyId}
                      onChange={e => setCompanyForm(f => ({ ...f, parentCompanyId: e.target.value }))}>
                      <option value="">None (Top-level company)</option>
                      {companies.map(c => (
                        <option key={c.id} value={c.id}>{c.companyName}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModals}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════ Create Branch Modal ════════════ */}
      {showCreateBranch && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Branch — {selectedCompany?.companyName}</h3>
              <button className="modal-close" onClick={closeModals}>×</button>
            </div>
            <form onSubmit={handleCreateBranch}>
              <div className="modal-body">
                {formError && <div className="alert-error">{formError}</div>}
                <div className="modal-form">
                  <div className="form-group">
                    <label className="form-label">Branch Name *</label>
                    <input className="form-input" placeholder="HQ Branch"
                      value={branchForm.branchName}
                      onChange={e => setBranchForm(f => ({ ...f, branchName: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Branch Code *</label>
                    <input className="form-input" placeholder="HQ-001"
                      value={branchForm.branchCode}
                      onChange={e => setBranchForm(f => ({ ...f, branchCode: e.target.value.toUpperCase() }))} />
                  </div>
                  <div className="form-group form-group-full">
                    <label className="form-label checkbox-label">
                      <input type="checkbox"
                        checked={branchForm.isHeadOffice}
                        onChange={e => setBranchForm(f => ({ ...f, isHeadOffice: e.target.checked }))} />
                      &nbsp; This is the Head Office
                    </label>
                  </div>
                  <div className="form-group">
                    <label className="form-label">POC Name</label>
                    <input className="form-input" placeholder="Jane Smith"
                      value={branchForm.picName}
                      onChange={e => setBranchForm(f => ({ ...f, picName: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">POC Email</label>
                    <input className="form-input" type="email" placeholder="jane@acme.com"
                      value={branchForm.picEmailId}
                      onChange={e => setBranchForm(f => ({ ...f, picEmailId: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Office Phone</label>
                    <input className="form-input" placeholder="+1-555-0100"
                      value={branchForm.contactNumberOffice}
                      onChange={e => setBranchForm(f => ({ ...f, contactNumberOffice: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile</label>
                    <input className="form-input" placeholder="+1-555-0101"
                      value={branchForm.contactNumberMobile}
                      onChange={e => setBranchForm(f => ({ ...f, contactNumberMobile: e.target.value }))} />
                  </div>
                  <div className="form-group form-group-full">
                    <label className="form-label">Address Line 1</label>
                    <input className="form-input" placeholder="456 Branch Ave"
                      value={branchForm.addressLine1}
                      onChange={e => setBranchForm(f => ({ ...f, addressLine1: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address Line 2</label>
                    <input className="form-input" placeholder="Floor 3"
                      value={branchForm.addressLine2}
                      onChange={e => setBranchForm(f => ({ ...f, addressLine2: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Postal Code</label>
                    <input className="form-input" placeholder="10002"
                      value={branchForm.postalCode}
                      onChange={e => setBranchForm(f => ({ ...f, postalCode: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModals}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Adding...' : 'Add Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════ Create Department Modal ════════════ */}
      {showCreateDepartment && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Department — {selectedCompany?.companyName}</h3>
              <button className="modal-close" onClick={closeModals}>×</button>
            </div>
            <form onSubmit={handleCreateDepartment}>
              <div className="modal-body">
                {formError && <div className="alert-error">{formError}</div>}
                <div className="modal-form">
                  <div className="form-group form-group-full">
                    <label className="form-label">Department Name *</label>
                    <input className="form-input" placeholder="Engineering"
                      value={deptForm.departmentName}
                      onChange={e => setDeptForm(f => ({ ...f, departmentName: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department Code *</label>
                    <input className="form-input" placeholder="ENG"
                      value={deptForm.departmentCode}
                      onChange={e => setDeptForm(f => ({ ...f, departmentCode: e.target.value.toUpperCase() }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department Type</label>
                    <select className="form-select"
                      value={deptForm.departmentType}
                      onChange={e => setDeptForm(f => ({ ...f, departmentType: e.target.value }))}>
                      <option value="INTERNAL">INTERNAL</option>
                      <option value="EXTERNAL">EXTERNAL</option>
                      <option value="SUPPORT">SUPPORT</option>
                      <option value="OPERATIONS">OPERATIONS</option>
                      <option value="FINANCE">FINANCE</option>
                      <option value="HR">HR</option>
                      <option value="IT">IT</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModals}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Adding...' : 'Add Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
