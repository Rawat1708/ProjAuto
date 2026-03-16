# SuperAdmin Module — New ProjautoAPP

## Project Overview

A **brand-new REST API project** (`new_projautoAPP`) that will:
- **Backend**: Spring Boot 3.x REST API (JSON only, no Thymeleaf)
- **Frontend**: React + Vite (calls REST API for fast response)
- **Database**: New MySQL `newprojauto_db` (separate from old project, username: root, password: root)
- **Auth**: JWT-based authentication (no session/cookie)
- **First Feature**: SuperAdmin login, dashboard, user management, role management

> ⚠️ The existing `projauto_application` will NOT be touched.

---

## Step-by-Step Plan

### Phase 1 — SuperAdmin Backend (REST API) ✅ DONE

| # | Task | Status | Details |
|---|------|--------|---------|
| 1 | **Create Spring Boot 3 Backend** | ✅ | `backend/` folder with Maven, Java 17, Spring Web, Spring Security, Spring Data JPA, MySQL, JWT |
| 2 | **Database Connection** | ✅ | Connected to `newprojauto_db` MySQL (username: root, password: root), port 8080 |
| 3 | **SuperAdmin Entity** | ✅ | `user` table — SuperAdmin is a user with `ROLE_SUPERADMIN` role. Separate `user_credential` table for BCrypt password |
| 4 | **Auth REST APIs** | ✅ | `POST /api/auth/login` → JWT token; `POST /api/auth/register-superadmin` → one-time setup |
| 5 | **SuperAdmin Dashboard API** | ✅ | `GET /api/superadmin/dashboard` → totalUsers, activeUsers, inactiveUsers, totalRoles, enabledRoles |
| 6 | **Security Config** | ✅ | JWT stateless filter, BCryptPasswordEncoder, role-based access (`ROLE_SUPERADMIN`), CORS for `localhost:5173` |

### Phase 2 — SuperAdmin Frontend (React + Vite) ✅ DONE

| # | Task | Status | Details |
|---|------|--------|---------|
| 7 | **Create React + Vite App** | ✅ | `frontend/` folder with React 18, React Router v6, Axios |
| 8 | **Login Page** | ✅ | Dark theme login form → `POST /api/auth/login`, stores JWT + user in localStorage |
| 9 | **Register Page** | ✅ | One-time SuperAdmin registration form with client-side password validation |
| 10 | **Dashboard Page** | ✅ | Shows 4 stat cards (Total Users, Total Roles, Active Users, Logged In As), Quick Actions |
| 11 | **JWT Token Handling** | ✅ | Axios request interceptor attaches `Bearer <token>`; response interceptor auto-logout on 401/403 |
| 12 | **Protected Routes** | ✅ | `ProtectedRoute` redirects to login if no token; `PublicRoute` redirects to dashboard if already logged in |

### Phase 3 — User & Role Management ✅ DONE

| # | Task | Status | Details |
|---|------|--------|---------|
| 13 | **User List API** | ✅ | `GET /api/superadmin/users` → all users with their roles, status, email, mobile |
| 14 | **Create User API** | ✅ | `POST /api/superadmin/users` → creates user + credential + optional role assignment |
| 15 | **Toggle User Status API** | ✅ | `PUT /api/superadmin/users/{id}/status` → ENABLED / DISABLED |
| 16 | **Assign Role to User API** | ✅ | `POST /api/superadmin/users/{userId}/assign-role` → links role to user |
| 17 | **Remove Role from User API** | ✅ | `DELETE /api/superadmin/users/{userId}/roles/{roleId}` |
| 18 | **Role List API** | ✅ | `GET /api/superadmin/roles` → all roles with user count |
| 19 | **Create Role API** | ✅ | `POST /api/superadmin/roles` → creates new role (INTERNAL / EXTERNAL) |
| 20 | **Toggle Role Status API** | ✅ | `PUT /api/superadmin/roles/{id}/status` → ENABLED / DISABLED |
| 21 | **Shared Navbar Component** | ✅ | `Navbar.jsx` with nav links (Dashboard / Users / Roles), active highlighting, user avatar, logout |
| 22 | **Users Page** | ✅ | Table with avatar, roles tags (removable), status badge, Disable/Enable + Assign Role buttons, Create User modal |
| 23 | **Roles Page** | ✅ | Table with role type badge, user count, status badge, Disable/Enable button, Create Role modal |
| 24 | **Dashboard Action Cards** | ✅ | Manage Users + Manage Roles cards now clickable (navigate to `/users` and `/roles`) |

### Phase 4 — Company / Branch / Department Management ✅ DONE

| # | Task | Status | Details |
|---|------|--------|---------|
| 25 | **Company Entity** | ✅ | `company` table — id, companyName (unique), companyCode (unique), companyType, picName, picEmailId, picContactNumber, address, postalCode, companyStatus, parentCompany (self-ref), createdBy/Date, modifiedBy/Date |
| 26 | **Branch Entity** | ✅ | `branch` table — id, company (FK), branchName, branchCode, isHeadOffice, picName, picEmailId, contactNumbers, address, branchStatus, createdBy/Date, modifiedBy/Date |
| 27 | **Department Entity** | ✅ | `department` table — id, company (FK), departmentName, departmentCode, departmentType, departmentStatus, createdBy/Date, modifiedBy/Date |
| 28 | **Company Repositories** | ✅ | `CompanyRepository`, `BranchRepository`, `DepartmentRepository` — JpaRepository + custom finders |
| 29 | **Company DTOs (6)** | ✅ | `CreateCompanyRequest`, `CompanyListResponse`, `CreateBranchRequest`, `BranchListResponse`, `CreateDepartmentRequest`, `DepartmentListResponse` |
| 30 | **Company / Branch / Dept APIs** | ✅ | 9 new endpoints under `/api/superadmin/companies/**` — CRUD + status toggle |
| 31 | **Dashboard Updated** | ✅ | `DashboardResponse` now includes `totalCompanies`, `activeCompanies`; Companies stat card added |
| 32 | **CompanyPage.jsx** | ✅ | Companies table → click Manage → expandable detail panel with Branches/Departments tabs |
| 33 | **Navbar Updated** | ✅ | Added Companies nav link (🏠 icon, `/companies` route) |
| 34 | **Dashboard Companies Card** | ✅ | Companies quick action card now clickable → `/companies` (was "Coming Soon") |

### Phase 5 — Menu & Privilege Management ✅ DONE

| # | Task | Status | Details |
|---|------|--------|--------|
| 35 | **Menu Entity** | ✅ | `menu` table — id, menuName (unique), menuDisplayName, menuUrl, menuIcon, parentMenuId (self-ref), menuOrder, level (PARENT/CHILD), menuStatus, createdBy/Date, modifiedBy/Date |
| 36 | **RoleMenuPrivilege Entity** | ✅ | `role_menu_privilege` table — composite PK (roleId + menuId), viewPrivilege, createPrivilege, updatePrivilege, deletePrivilege, privilegeStatus, createdBy/Date, modifiedBy/Date |
| 37 | **RoleMenuPrivilegeId** | ✅ | Composite PK embeddable with equals/hashCode |
| 38 | **MenuRepository** | ✅ | `existsByMenuName`, `findByParentMenuIdIsNull`, `findByParentMenuIdOrderByMenuOrder`, `findAllByOrderByParentMenuIdAscMenuOrderAsc` |
| 39 | **RoleMenuPrivilegeRepository** | ✅ | `findByIdRoleId`, `findByIdMenuId`, `existsByIdRoleIdAndIdMenuId`, custom `deleteByRoleIdAndMenuId` |
| 40 | **Menu DTOs (4)** | ✅ | `CreateMenuRequest`, `MenuListResponse` (with children list), `AssignPrivilegeRequest`, `RolePrivilegeResponse` |
| 41 | **Menu APIs (4)** | ✅ | `GET /api/superadmin/menus` (tree), `GET /api/superadmin/menus/flat`, `POST /api/superadmin/menus`, `PUT /api/superadmin/menus/{id}/status` |
| 42 | **Privilege APIs (3)** | ✅ | `GET /api/superadmin/roles/{roleId}/privileges`, `POST /api/superadmin/privileges` (save/update), `DELETE /api/superadmin/roles/{roleId}/privileges/{menuId}` |
| 43 | **SuperAdminService Menu/Privilege Methods** | ✅ | `getAllMenus()` (tree), `getAllMenusFlat()`, `createMenu()`, `updateMenuStatus()`, `getPrivilegesForRole()`, `savePrivilege()`, `removePrivilege()` |
| 44 | **MenuPrivilegePage.jsx** | ✅ | Two-tab page: **Menus tab** (tree table with parent/child rows, Add Menu modal, Enable/Disable toggle) + **Role Privileges tab** (role selector dropdown → checkbox matrix VIEW/CREATE/UPDATE/DELETE per menu row, auto-save on check) |
| 45 | **Navbar Updated** | ✅ | Added Menus nav link (🔐 icon, `/menus` route) |
| 46 | **Dashboard Menus Card** | ✅ | "Menus & Privileges" quick action card → `/menus` |
| 47 | **api.js Updated** | ✅ | Added `getMenus`, `getMenusFlat`, `createMenu`, `updateMenuStatus`, `getRolePrivileges`, `savePrivilege`, `removePrivilege` |
| 48 | **App.jsx Updated** | ✅ | `/menus` protected route added |

### Phase 6 — Project Management ✅ DONE

| # | Task | Status | Details |
|---|------|--------|---------|
| 49 | **Project Entity** | ✅ | `project` table — id, projectName (unique), projectCode (unique), description, projectType (INTERNAL/EXTERNAL/CLIENT), priority (LOW/MEDIUM/HIGH/CRITICAL), startDate, endDate, projectStatus (ACTIVE/INACTIVE/COMPLETED/ON_HOLD), company (FK), createdBy/Date, modifiedBy/Date |
| 50 | **ProjectMember Entity** | ✅ | `project_member` table — composite PK (projectId + userId), memberRole (MANAGER/TEAM_LEAD/DEVELOPER/TESTER/ANALYST/OTHER), memberStatus, assignedDate, createdBy/Date, modifiedBy/Date |
| 51 | **ProjectMemberId** | ✅ | Composite PK embeddable with equals/hashCode |
| 52 | **ProjectRepository** | ✅ | `existsByProjectName/Code`, `countByProjectStatus`, `findAllByOrderByCreatedDateDesc` |
| 53 | **ProjectMemberRepository** | ✅ | `findByIdProjectId`, `countByIdProjectId`, `existsByIdProjectIdAndIdUserId` |
| 54 | **Project DTOs (4)** | ✅ | `CreateProjectRequest`, `ProjectListResponse`, `AssignProjectMemberRequest`, `ProjectMemberResponse` |
| 55 | **Project APIs (6)** | ✅ | `GET/POST /api/superadmin/projects`, `PUT /api/superadmin/projects/{id}/status`, `GET/POST /api/superadmin/projects/{id}/members`, `DELETE /api/superadmin/projects/{id}/members/{userId}` |
| 56 | **SuperAdminService Project Methods** | ✅ | `getAllProjects()`, `createProject()`, `updateProjectStatus()`, `getProjectMembers()`, `assignProjectMember()`, `removeProjectMember()` |
| 57 | **DashboardResponse Updated** | ✅ | Added `totalProjects`, `activeProjects` fields |
| 58 | **Dashboard Stats Updated** | ✅ | Projects stat card (cyan gradient) added |
| 59 | **Dashboard Quick Action** | ✅ | Projects quick action card → `/projects` |
| 60 | **ProjectPage.jsx** | ✅ | Project table with expand → detail panel (project info + team member cards grid with add/remove), Create Project modal (name, code, description, type, priority, company, start/end dates), status cycle buttons (Activate / Deactivate / Complete / Hold) |
| 61 | **Navbar Updated** | ✅ | Added Projects nav link (monitor icon, `/projects` route) |
| 62 | **api.js Updated** | ✅ | Added `getProjects`, `createProject`, `updateProjectStatus`, `getProjectMembers`, `assignProjectMember`, `removeProjectMember` |
| 63 | **App.jsx Updated** | ✅ | `/projects` protected route added |

### Phase 7 — Task Management ✅ DONE

| # | Task | Status | Details |
|---|------|--------|---------|
| 64 | **Task Entity** | ✅ | `task` table — id, title, description, taskStatus (TODO/IN_PROGRESS/REVIEW/DONE/CANCELLED), priority (LOW/MEDIUM/HIGH/CRITICAL), dueDate (LocalDate), project (FK), assignedTo (User FK), createdBy/Date, modifiedBy/Date |
| 65 | **TaskRepository** | ✅ | `findByProjectIdOrderByCreatedDateDesc`, `findByAssignedToIdOrderByCreatedDateDesc`, `findAllByOrderByCreatedDateDesc`, `countByTaskStatus`, `countByProjectId`, `countByProjectIdAndTaskStatus` |
| 66 | **Task DTOs (3)** | ✅ | `CreateTaskRequest` (title, description, priority, dueDate, assignedToUserId), `TaskListResponse` (id, title, description, taskStatus, priority, dueDate, projectId, projectName, assignedToName, assignedToLogin, createdBy, createdDate), `AssignTaskRequest` (userId) |
| 67 | **Task APIs (6)** | ✅ | `GET /api/superadmin/tasks`, `GET /api/superadmin/projects/{id}/tasks`, `POST /api/superadmin/projects/{id}/tasks`, `PUT /api/superadmin/tasks/{id}/status`, `PUT /api/superadmin/tasks/{id}/assign`, `DELETE /api/superadmin/tasks/{id}` |
| 68 | **SuperAdminService Task Methods** | ✅ | `getAllTasks()`, `getTasksByProject(projectId)`, `createTask(projectId, request, username)`, `updateTaskStatus(taskId, status, username)`, `assignTask(taskId, userId, username)`, `deleteTask(taskId)` |
| 69 | **DashboardResponse Updated** | ✅ | Added `totalTasks`, `pendingTasks` fields |
| 70 | **Dashboard Stats Updated** | ✅ | Tasks stat card (green gradient) added showing totalTasks + pending sub-label |
| 71 | **Dashboard Quick Action** | ✅ | Tasks quick action card → `/tasks` |
| 72 | **ProjectPage.jsx Updated** | ✅ | Detail panel now has two tabs: **Team Members** tab (existing member cards + assign/remove) and **Tasks** tab (task list with status advance / cancel / delete, Add Task modal with title/desc/priority/dueDate/assignee) |
| 73 | **TasksPage.jsx** | ✅ | Global all-tasks view: stat chips (total/pending/done/critical), filter bar (project / status / priority / search), full table with advance/cancel/delete actions |
| 74 | **Navbar Updated** | ✅ | Added Tasks nav link (checklist icon, `/tasks` route) |
| 75 | **api.js Updated** | ✅ | Added `getAllTasks`, `getProjectTasks`, `createTask`, `updateTaskStatus`, `assignTask`, `deleteTask` |
| 76 | **App.jsx Updated** | ✅ | `/tasks` protected route added |

---

## Folder Structure (Actual)

```
new_projautoAPP/
├── backend/
│   ├── pom.xml                              # Spring Boot 3.2.3, Java 17
│   └── src/main/java/com/projauto/
│       ├── ProjautoApplication.java         # @SpringBootApplication entry point
│       ├── config/
│       │   ├── SecurityConfig.java          # JWT stateless, BCrypt, role access rules
│       │   └── CorsConfig.java              # CORS allowed for localhost:5173
│       ├── security/
│       │   ├── JwtService.java              # Generate/validate JWT tokens
│       │   ├── JwtAuthFilter.java           # OncePerRequestFilter - reads Bearer token
│       │   └── CustomUserDetailsService.java# Loads user + roles from DB for Spring Security
│       ├── entity/
│       │   ├── User.java                    # 'user' table
│       │   ├── Role.java                    # 'role' table
│       │   ├── UserCredential.java          # 'user_credential' table (BCrypt password)
│       │   ├── UserRole.java                # 'user_role' join table
│       │   ├── UserRoleId.java              # Composite PK (userId + roleId)
│       │   ├── Company.java                 # 'company' table (self-ref parentCompany)
│       │   ├── Branch.java                  # 'branch' table (FK → company)
│       │   ├── Department.java              # 'department' table (FK → company)
│       │   ├── Project.java                 # 'project' table (FK → company)
│       │   ├── ProjectMember.java           # 'project_member' table (composite PK projectId+userId)
│       │   ├── ProjectMemberId.java         # Composite PK embeddable
│       │   └── Task.java                    # 'task' table (FK → project, FK → user assignee)
│       ├── repository/
│       │   ├── UserRepository.java          # findByUserLoginName, existsByUserLoginName, countByUserStatus
│       │   ├── RoleRepository.java          # findByRoleName, countByRoleStatus
│       │   ├── UserCredentialRepository.java# findByUser
│       │   ├── UserRoleRepository.java      # JpaRepository with composite key
│       │   ├── CompanyRepository.java       # existsByCompanyName/Code, countByCompanyStatus
│       │   ├── BranchRepository.java        # findByCompany, countByCompany
│       │   ├── DepartmentRepository.java    # findByCompany, countByCompany
│       │   ├── MenuRepository.java          # existsByMenuName, findByParentMenuIdIsNull, findByParentMenuIdOrderByMenuOrder, findAllByOrder
│       │   ├── RoleMenuPrivilegeRepository.java # findByIdRoleId, deleteByRoleIdAndMenuId (custom @Query)
│       │   ├── ProjectRepository.java       # existsByProjectName/Code, countByProjectStatus, findAllByOrderByCreatedDateDesc
│       │   ├── ProjectMemberRepository.java # findByIdProjectId, countByIdProjectId
│       │   └── TaskRepository.java          # findByProjectId, findByAssignedToId, findAllByOrder, countByTaskStatus
│       ├── dto/
│       │   ├── LoginRequest.java            # { username, password }
│       │   ├── RegisterSuperAdminRequest.java # { username, password, email, firstName, lastName, mobileNumber }
│       │   ├── AuthResponse.java            # { token, username, firstName, lastName, email, role, message }
│       │   ├── DashboardResponse.java       # { totalUsers, activeUsers, inactiveUsers, totalRoles, enabledRoles, totalCompanies, activeCompanies, superAdminName }
│       │   ├── UserListResponse.java        # { id, userLoginName, firstName, lastName, emailId, mobileNumber, userStatus, roles[], lastLogin, createdDate }
│       │   ├── RoleListResponse.java        # { id, roleName, roleType, roleStatus, userCount }
│       │   ├── CreateUserRequest.java       # { username, password, email, firstName, lastName, mobileNumber, roleName }
│       │   ├── CreateRoleRequest.java       # { roleName, roleType }
│       │   ├── UpdateStatusRequest.java     # { status }
│       │   ├── AssignRoleRequest.java       # { roleId }
│       │   ├── CreateCompanyRequest.java    # { companyName, companyCode, companyType, picName, picEmailId, picContactNumber, address, postalCode, parentCompanyId }
│       │   ├── CompanyListResponse.java     # { id, companyName, code, type, pic*, address*, status, parentCompanyName, branchCount, departmentCount }
│       │   ├── CreateBranchRequest.java     # { branchName, branchCode, isHeadOffice, pic*, contactNumbers, address* }
│       │   ├── BranchListResponse.java      # { id, companyId, companyName, branchName, code, isHeadOffice, pic*, contact*, address*, status }
│       │   ├── CreateDepartmentRequest.java # { departmentName, departmentCode, departmentType }
│       │   ├── DepartmentListResponse.java  # { id, companyId, companyName, departmentName, code, type, status }
│       │   ├── CreateMenuRequest.java       # { menuName, menuDisplayName, menuUrl, menuIcon, parentMenuId, menuOrder }
│       │   ├── MenuListResponse.java        # { id, menuName, displayName, url, icon, parentMenuId, parentMenuName, order, level, status, children[] }
│       │   ├── AssignPrivilegeRequest.java  # { roleId, menuId, viewPrivilege, createPrivilege, updatePrivilege, deletePrivilege }
│       │   └── RolePrivilegeResponse.java   # { menuId, menuName, displayName, url, level, parentMenuId, menuStatus, view/create/update/delete privilege flags, privilegeAssigned, privilegeStatus }
│       │   ├── CreateProjectRequest.java    # { projectName, projectCode, description, projectType, priority, startDate, endDate, companyId }
│       │   ├── ProjectListResponse.java     # { id, projectName, code, description, type, priority, startDate, endDate, status, companyId, companyName, memberCount, createdBy, createdDate }
│       │   ├── AssignProjectMemberRequest.java # { userId, memberRole }
│       │   ├── ProjectMemberResponse.java   # { userId, userLoginName, firstName, lastName, emailId, memberRole, memberStatus, assignedDate }
│       │   ├── CreateTaskRequest.java       # { title, description, priority, dueDate, assignedToUserId }
│       │   ├── TaskListResponse.java        # { id, title, description, taskStatus, priority, dueDate, projectId, projectName, assignedToName, assignedToLogin, createdBy, createdDate }
│       │   └── AssignTaskRequest.java       # { userId }
│       ├── controller/
│       │   ├── AuthController.java          # POST /api/auth/login, /register-superadmin
│       │   └── SuperAdminController.java    # All /api/superadmin/** endpoints
│       └── service/
│           ├── AuthService.java             # login(), registerSuperAdmin()
│           └── SuperAdminService.java       # User CRUD, Role CRUD, dashboard stats, Company/Branch/Dept CRUD, Menu CRUD, Privilege CRUD
│
├── frontend/
│   ├── index.html                           # Google Fonts Inter, title: ProjautoAPP - SuperAdmin
│   ├── package.json                         # React 18, React Router v6, Axios
│   ├── vite.config.js                       # Port 5173, proxy /api → localhost:8080
│   └── src/
│       ├── main.jsx                         # ReactDOM.createRoot entry
│   ├── App.jsx                          # BrowserRouter + all routes (/, /login, /register, /dashboard, /users, /roles, /companies)
│       ├── pages/
│       │   ├── LoginPage.jsx                # Login form with dark theme, loading spinner
│       │   ├── RegisterPage.jsx             # SuperAdmin registration form (2-column layout)
│       │   ├── DashboardPage.jsx            # Stats cards (5 incl. Companies) + clickable quick action cards
│       │   ├── UsersPage.jsx                # User table + Create User modal + Assign Role modal
│       │   ├── RolesPage.jsx                # Role table + Create Role modal
│       │   ├── CompanyPage.jsx              # Company table + detail panel (Branches/Departments tabs) + modals
│       │   ├── MenuPrivilegePage.jsx        # Two tabs: Menus (tree table + Add Menu modal) + Role Privileges (role selector + checkbox matrix)
│       │   ├── ProjectPage.jsx             # Project table + expand detail panel (TABBED: Team Members + Tasks) + Create Project modal + status cycle
│       │   └── TasksPage.jsx               # Global all-tasks view with stat chips + filter bar + table (advance/cancel/delete)
│       ├── components/
│       │   └── Navbar.jsx                   # Shared navbar with nav links + user info + logout
│       ├── services/
│       │   └── api.js                       # Axios instance + all authAPI and superAdminAPI calls
│       └── styles/
│           └── index.css                    # Full dark theme CSS (~1400 lines): auth, dashboard, table, modal, navbar, company detail panel
│
└── superadmin.md                            # This file
```

---

## API Endpoints — Complete List

### Auth (Public — no JWT required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Login → returns JWT token + user info |
| `POST` | `/api/auth/register-superadmin` | One-time SuperAdmin creation |

### SuperAdmin (JWT + `ROLE_SUPERADMIN` required)

| Method | Endpoint | Description |
|--------|----------|--------------|
| `GET` | `/api/superadmin/dashboard` | Stats: totalUsers, activeUsers, inactiveUsers, totalRoles, enabledRoles, totalCompanies, activeCompanies |
| `GET` | `/api/superadmin/users` | List all users with their roles |
| `POST` | `/api/superadmin/users` | Create a new user (with optional role) |
| `PUT` | `/api/superadmin/users/{id}/status` | Toggle user status: ENABLED / DISABLED |
| `POST` | `/api/superadmin/users/{userId}/assign-role` | Assign a role to a user |
| `DELETE` | `/api/superadmin/users/{userId}/roles/{roleId}` | Remove a role from a user |
| `GET` | `/api/superadmin/roles` | List all roles with user count |
| `POST` | `/api/superadmin/roles` | Create a new role |
| `PUT` | `/api/superadmin/roles/{id}/status` | Toggle role status: ENABLED / DISABLED |
| `GET` | `/api/superadmin/companies` | List all companies with branch/department counts |
| `POST` | `/api/superadmin/companies` | Create a new company |
| `PUT` | `/api/superadmin/companies/{id}/status` | Toggle company status: ACTIVE / INACTIVE |
| `GET` | `/api/superadmin/companies/{companyId}/branches` | List all branches for a company |
| `POST` | `/api/superadmin/companies/{companyId}/branches` | Add a branch to a company |
| `PUT` | `/api/superadmin/companies/{companyId}/branches/{branchId}/status` | Toggle branch status: ACTIVE / INACTIVE |
| `GET` | `/api/superadmin/companies/{companyId}/departments` | List all departments for a company |
| `POST` | `/api/superadmin/companies/{companyId}/departments` | Add a department to a company |
| `PUT` | `/api/superadmin/companies/{companyId}/departments/{deptId}/status` | Toggle department status: ACTIVE / INACTIVE |
| `GET` | `/api/superadmin/menus` | List all menus as tree (parents + children) |
| `GET` | `/api/superadmin/menus/flat` | List all menus as flat ordered list |
| `POST` | `/api/superadmin/menus` | Create a new menu (PARENT or CHILD) |
| `PUT` | `/api/superadmin/menus/{menuId}/status` | Toggle menu status: ENABLED / DISABLED |
| `GET` | `/api/superadmin/roles/{roleId}/privileges` | Get all menus with privilege flags for a role |
| `POST` | `/api/superadmin/privileges` | Save/update privileges for a role+menu |
| `DELETE` | `/api/superadmin/roles/{roleId}/privileges/{menuId}` | Remove privilege for a role+menu |
| `GET` | `/api/superadmin/projects` | List all projects |
| `POST` | `/api/superadmin/projects` | Create a new project |
| `PUT` | `/api/superadmin/projects/{id}/status` | Change project status: ACTIVE / INACTIVE / COMPLETED / ON_HOLD |
| `GET` | `/api/superadmin/projects/{projectId}/members` | List team members for a project |
| `POST` | `/api/superadmin/projects/{projectId}/members` | Assign a team member to a project |
| `DELETE` | `/api/superadmin/projects/{projectId}/members/{userId}` | Remove a team member from a project |
| `GET` | `/api/superadmin/tasks` | List all tasks across all projects |
| `GET` | `/api/superadmin/projects/{projectId}/tasks` | List all tasks for a specific project |
| `POST` | `/api/superadmin/projects/{projectId}/tasks` | Create a new task in a project |
| `PUT` | `/api/superadmin/tasks/{taskId}/status` | Advance task status: TODO → IN_PROGRESS → REVIEW → DONE (or CANCELLED) |
| `PUT` | `/api/superadmin/tasks/{taskId}/assign` | Assign task to a user |
| `DELETE` | `/api/superadmin/tasks/{taskId}` | Delete a task |

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend | Spring Boot | 3.2.3 |
| Java | JDK | 17 |
| Database | MySQL | `newprojauto_db` on port 3306 |
| Auth | JWT (jjwt) | 0.12.5 |
| Password | BCryptPasswordEncoder | Spring Security 6 |
| Frontend | React + Vite | React 18.3, Vite 5.3 |
| Routing | React Router | v6.23 |
| HTTP Client | Axios | 1.7.2 |
| Styling | Vanilla CSS | Custom dark theme |

---

## How to Run

### Backend (Port 8080)
```bash
cd new_projautoAPP/backend
.\mvnw spring-boot:run
```

### Frontend (Port 5173)
```bash
cd new_projautoAPP/frontend
npm install
npm run dev
```

### Browser
1. Open `http://localhost:5173`
2. Click **Register SuperAdmin** → fill in details → submit (one-time only)
3. Login with your SuperAdmin credentials
4. Dashboard → see stats
5. Click **Manage Users** or navigate via navbar → `/users`
6. Click **Manage Roles** or navigate via navbar → `/roles`

---

## What's Next?

- [x] SuperAdmin Auth (Login / Register)
- [x] Dashboard (Stats Cards)
- [x] User Management (List, Create, Enable/Disable, Assign/Remove Roles)
- [x] Role Management (List, Create, Enable/Disable)
- [x] Company / Branch / Department Management
- [x] Menu & Privilege Management
- [x] Project Management modules
- [x] Task Management (create/advance/assign/delete tasks per project, global TasksPage)
- [ ] And all other modules step by step...
