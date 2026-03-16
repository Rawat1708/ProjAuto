import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add JWT token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle 401 responses (expired/invalid token)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isAuthEndpoint = error.config?.url?.includes('/auth/');
        if (!isAuthEndpoint && (error.response?.status === 401 || error.response?.status === 403)) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    login:               (data) => api.post('/auth/login', data),
    registerSuperAdmin:  (data) => api.post('/auth/register-superadmin', data),
    forgotPassword:      (data) => api.post('/auth/forgot-password', data),
    validateResetToken:  (data) => api.post('/auth/validate-reset-token', data),
    resetPassword:       (data) => api.post('/auth/reset-password', data),
};

export const superAdminAPI = {
    // Dashboard
    getDashboard:     ()            => api.get('/superadmin/dashboard'),

    // Users
    getUsers:         ()            => api.get('/superadmin/users'),
    createUser:       (data)        => api.post('/superadmin/users', data),
    updateUserStatus: (id, status)  => api.put(`/superadmin/users/${id}/status`, { status }),
    assignRole:       (userId, roleId) => api.post(`/superadmin/users/${userId}/assign-role`, { roleId }),
    removeRole:       (userId, roleId) => api.delete(`/superadmin/users/${userId}/roles/${roleId}`),

    // Roles
    getRoles:         ()            => api.get('/superadmin/roles'),
    createRole:       (data)        => api.post('/superadmin/roles', data),
    updateRoleStatus: (id, status)  => api.put(`/superadmin/roles/${id}/status`, { status }),

    // Companies
    getCompanies:         ()                   => api.get('/superadmin/companies'),
    createCompany:        (data)               => api.post('/superadmin/companies', data),
    updateCompanyStatus:  (id, status)         => api.put(`/superadmin/companies/${id}/status`, { status }),

    // Branches
    getBranches:          (companyId)          => api.get(`/superadmin/companies/${companyId}/branches`),
    createBranch:         (companyId, data)    => api.post(`/superadmin/companies/${companyId}/branches`, data),
    updateBranchStatus:   (companyId, branchId, status) =>
        api.put(`/superadmin/companies/${companyId}/branches/${branchId}/status`, { status }),

    // Departments
    getDepartments:       (companyId)          => api.get(`/superadmin/companies/${companyId}/departments`),
    createDepartment:     (companyId, data)    => api.post(`/superadmin/companies/${companyId}/departments`, data),
    updateDepartmentStatus: (companyId, deptId, status) =>
        api.put(`/superadmin/companies/${companyId}/departments/${deptId}/status`, { status }),

    // Menus
    getMenus:             ()            => api.get('/superadmin/menus'),
    getMenusFlat:         ()            => api.get('/superadmin/menus/flat'),
    createMenu:           (data)        => api.post('/superadmin/menus', data),
    updateMenuStatus:     (id, status)  => api.put(`/superadmin/menus/${id}/status`, { status }),

    // Privileges
    getRolePrivileges:    (roleId)      => api.get(`/superadmin/roles/${roleId}/privileges`),
    savePrivilege:        (data)        => api.post('/superadmin/privileges', data),
    removePrivilege:      (roleId, menuId) => api.delete(`/superadmin/roles/${roleId}/privileges/${menuId}`),

    // Projects
    getProjects:              ()                   => api.get('/superadmin/projects'),
    createProject:            (data)               => api.post('/superadmin/projects', data),
    updateProjectStatus:      (id, status)         => api.put(`/superadmin/projects/${id}/status`, { status }),

    // Project Members
    getProjectMembers:        (projectId)          => api.get(`/superadmin/projects/${projectId}/members`),
    assignProjectMember:      (projectId, data)    => api.post(`/superadmin/projects/${projectId}/members`, data),
    removeProjectMember:      (projectId, userId)  => api.delete(`/superadmin/projects/${projectId}/members/${userId}`),

    // Tasks
    getAllTasks:               ()                   => api.get('/superadmin/tasks'),
    getProjectTasks:          (projectId)          => api.get(`/superadmin/projects/${projectId}/tasks`),
    createTask:               (projectId, data)    => api.post(`/superadmin/projects/${projectId}/tasks`, data),
    updateTaskStatus:         (taskId, status)     => api.put(`/superadmin/tasks/${taskId}/status`, { status }),
    assignTask:               (taskId, userId)     => api.put(`/superadmin/tasks/${taskId}/assign`, { userId }),
    deleteTask:               (taskId)             => api.delete(`/superadmin/tasks/${taskId}`),

    // Audit Logs
    getAuditLogs:             ()           => api.get('/superadmin/audit-logs'),

    // Profile
    getProfile:               ()           => api.get('/superadmin/profile'),
    updateProfile:            (data)       => api.put('/superadmin/profile', data),
    changePassword:           (data)       => api.put('/superadmin/profile/change-password', data),

    // Reports
    getReports:               ()           => api.get('/superadmin/reports'),

    // Notifications
    getNotifications:             ()           => api.get('/superadmin/notifications'),
    createNotification:           (data)       => api.post('/superadmin/notifications', data),
    updateNotificationStatus:     (id, status) => api.put(`/superadmin/notifications/${id}/status`, { status }),
    deleteNotification:           (id)         => api.delete(`/superadmin/notifications/${id}`),

    // Demographics
    // Regions
    getRegions:           ()            => api.get('/superadmin/demographics/regions'),
    createRegion:         (data)        => api.post('/superadmin/demographics/regions', data),
    updateRegion:         (id, data)    => api.put(`/superadmin/demographics/regions/${id}`, data),
    updateRegionStatus:   (id, status)  => api.put(`/superadmin/demographics/regions/${id}/status`, { status }),
    deleteRegion:         (id)          => api.delete(`/superadmin/demographics/regions/${id}`),
    // Countries
    getCountries:         (regionId)    => api.get('/superadmin/demographics/countries', { params: regionId ? { regionId } : {} }),
    createCountry:        (data)        => api.post('/superadmin/demographics/countries', data),
    updateCountry:        (id, data)    => api.put(`/superadmin/demographics/countries/${id}`, data),
    updateCountryStatus:  (id, status)  => api.put(`/superadmin/demographics/countries/${id}/status`, { status }),
    deleteCountry:        (id)          => api.delete(`/superadmin/demographics/countries/${id}`),
    // States
    getStates:            (countryId)   => api.get('/superadmin/demographics/states', { params: countryId ? { countryId } : {} }),
    createState:          (data)        => api.post('/superadmin/demographics/states', data),
    updateState:          (id, data)    => api.put(`/superadmin/demographics/states/${id}`, data),
    updateStateStatus:    (id, status)  => api.put(`/superadmin/demographics/states/${id}/status`, { status }),
    deleteState:          (id)          => api.delete(`/superadmin/demographics/states/${id}`),
    // Cities
    getCities:            (stateId)     => api.get('/superadmin/demographics/cities', { params: stateId ? { stateId } : {} }),
    createCity:           (data)        => api.post('/superadmin/demographics/cities', data),
    updateCity:           (id, data)    => api.put(`/superadmin/demographics/cities/${id}`, data),
    updateCityStatus:     (id, status)  => api.put(`/superadmin/demographics/cities/${id}/status`, { status }),
    deleteCity:           (id)          => api.delete(`/superadmin/demographics/cities/${id}`),
    // Zones
    getZones:             ()            => api.get('/superadmin/demographics/zones'),
    createZone:           (data)        => api.post('/superadmin/demographics/zones', data),
    updateZone:           (id, data)    => api.put(`/superadmin/demographics/zones/${id}`, data),
    updateZoneStatus:     (id, status)  => api.put(`/superadmin/demographics/zones/${id}/status`, { status }),
    deleteZone:           (id)          => api.delete(`/superadmin/demographics/zones/${id}`),

    // Master Data — UOM Categories
    getUomCategories:         ()           => api.get('/superadmin/masterdata/uom-categories'),
    createUomCategory:        (data)       => api.post('/superadmin/masterdata/uom-categories', data),
    updateUomCategory:        (id, data)   => api.put(`/superadmin/masterdata/uom-categories/${id}`, data),
    updateUomCategoryStatus:  (id, status) => api.put(`/superadmin/masterdata/uom-categories/${id}/status`, { status }),
    deleteUomCategory:        (id)         => api.delete(`/superadmin/masterdata/uom-categories/${id}`),
    // Master Data — UOMs
    getUoms:                  ()           => api.get('/superadmin/masterdata/uoms'),
    createUom:                (data)       => api.post('/superadmin/masterdata/uoms', data),
    updateUom:                (id, data)   => api.put(`/superadmin/masterdata/uoms/${id}`, data),
    updateUomStatus:          (id, status) => api.put(`/superadmin/masterdata/uoms/${id}/status`, { status }),
    deleteUom:                (id)         => api.delete(`/superadmin/masterdata/uoms/${id}`),
    // Master Data — Machine Categories
    getMachineCategories:         ()           => api.get('/superadmin/masterdata/machine-categories'),
    createMachineCategory:        (data)       => api.post('/superadmin/masterdata/machine-categories', data),
    updateMachineCategory:        (id, data)   => api.put(`/superadmin/masterdata/machine-categories/${id}`, data),
    updateMachineCategoryStatus:  (id, status) => api.put(`/superadmin/masterdata/machine-categories/${id}/status`, { status }),
    deleteMachineCategory:        (id)         => api.delete(`/superadmin/masterdata/machine-categories/${id}`),
    // Master Data — Currencies
    getCurrencies:            ()           => api.get('/superadmin/masterdata/currencies'),
    createCurrency:           (data)       => api.post('/superadmin/masterdata/currencies', data),
    updateCurrency:           (id, data)   => api.put(`/superadmin/masterdata/currencies/${id}`, data),
    updateCurrencyStatus:     (id, status) => api.put(`/superadmin/masterdata/currencies/${id}/status`, { status }),
    deleteCurrency:           (id)         => api.delete(`/superadmin/masterdata/currencies/${id}`),
    // Master Data — Languages
    getLanguages:             ()           => api.get('/superadmin/masterdata/languages'),
    createLanguage:           (data)       => api.post('/superadmin/masterdata/languages', data),
    updateLanguage:           (id, data)   => api.put(`/superadmin/masterdata/languages/${id}`, data),
    updateLanguageStatus:     (id, status) => api.put(`/superadmin/masterdata/languages/${id}/status`, { status }),
    deleteLanguage:           (id)         => api.delete(`/superadmin/masterdata/languages/${id}`),
    // Master Data — Activity Categories
    getActivityCategories:         ()           => api.get('/superadmin/masterdata/activity-categories'),
    createActivityCategory:        (data)       => api.post('/superadmin/masterdata/activity-categories', data),
    updateActivityCategory:        (id, data)   => api.put(`/superadmin/masterdata/activity-categories/${id}`, data),
    updateActivityCategoryStatus:  (id, status) => api.put(`/superadmin/masterdata/activity-categories/${id}/status`, { status }),
    deleteActivityCategory:        (id)         => api.delete(`/superadmin/masterdata/activity-categories/${id}`),
};

export default api;
