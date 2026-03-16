package com.projauto.service;

import com.projauto.dto.*;
import com.projauto.entity.*;
import com.projauto.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SuperAdminService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserCredentialRepository userCredentialRepository;
    private final UserRoleRepository userRoleRepository;
    private final CompanyRepository companyRepository;
    private final BranchRepository branchRepository;
    private final DepartmentRepository departmentRepository;
    private final MenuRepository menuRepository;
    private final RoleMenuPrivilegeRepository roleMenuPrivilegeRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final TaskRepository taskRepository;
    private final AuditLogRepository auditLogRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetService passwordResetService;

    // ─── Dashboard ───────────────────────────────────────────────────────────
    public DashboardResponse getDashboardStats(String username) {
        long totalUsers     = userRepository.count();
        long activeUsers    = userRepository.countByUserStatus("ENABLED");
        long inactiveUsers  = userRepository.countByUserStatus("DISABLED");
        long totalRoles     = roleRepository.count();
        long enabledRoles   = roleRepository.countByRoleStatus("ENABLED");
        long totalCompanies  = companyRepository.count();
        long activeCompanies = companyRepository.countByCompanyStatus("ACTIVE");
        long totalProjects   = projectRepository.count();
        long activeProjects  = projectRepository.countByProjectStatus("ACTIVE");
        long totalTasks      = taskRepository.count();
        long doneTasks       = taskRepository.countByTaskStatus("DONE");
        long cancelledTasks  = taskRepository.countByTaskStatus("CANCELLED");
        long pendingTasks    = totalTasks - doneTasks - cancelledTasks;

        Map<String, Object> additionalStats = new HashMap<>();
        additionalStats.put("enabledRoles",   enabledRoles);
        additionalStats.put("inactiveUsers",  inactiveUsers);
        additionalStats.put("totalCompanies", totalCompanies);
        additionalStats.put("totalProjects",  totalProjects);
        additionalStats.put("totalTasks",     totalTasks);

        return DashboardResponse.builder()
                .totalUsers(totalUsers)
                .activeUsers(activeUsers)
                .inactiveUsers(inactiveUsers)
                .totalRoles(totalRoles)
                .enabledRoles(enabledRoles)
                .totalCompanies(totalCompanies)
                .activeCompanies(activeCompanies)
                .totalProjects(totalProjects)
                .activeProjects(activeProjects)
                .totalTasks(totalTasks)
                .pendingTasks(pendingTasks)
                .superAdminName(username)
                .additionalStats(additionalStats)
                .build();
    }

    // ─── Users ───────────────────────────────────────────────────────────────
    public List<UserListResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToUserListResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserListResponse createUser(CreateUserRequest request) {
        if (userRepository.existsByUserLoginName(request.getUsername())) {
            throw new RuntimeException("Username already exists: " + request.getUsername());
        }

        User user = new User();
        user.setUserLoginName(request.getUsername());
        user.setEmailId(request.getEmail());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setMobileNumber(request.getMobileNumber());
        user.setUserStatus("ENABLED");
        user.setCreatedDate(new Date());
        User savedUser = userRepository.save(user);

        UserCredential credential = new UserCredential();
        credential.setUser(savedUser);
        credential.setPassword(passwordEncoder.encode(request.getPassword()));
        credential.setCreatedDate(new Date());
        userCredentialRepository.save(credential);

        if (request.getRoleName() != null && !request.getRoleName().isBlank()) {
            Role role = roleRepository.findByRoleName(request.getRoleName())
                    .orElseGet(() -> {
                        Role newRole = new Role();
                        newRole.setRoleName(request.getRoleName());
                        newRole.setRoleType("INTERNAL");
                        newRole.setRoleStatus("ENABLED");
                        newRole.setCreatedDate(new Date());
                        return roleRepository.save(newRole);
                    });
            UserRole userRole = new UserRole();
            userRole.setId(new UserRoleId(savedUser.getId(), role.getId()));
            userRole.setUserRoleStatus("ENABLED");
            userRole.setCreatedDate(new Date());
            userRoleRepository.save(userRole);
        }

        return mapToUserListResponse(userRepository.findById(savedUser.getId()).orElse(savedUser));
    }

    @Transactional
    public void updateUserStatus(Long userId, String status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        user.setUserStatus(status);
        user.setModifiedDate(new Date());
        userRepository.save(user);
    }

    @Transactional
    public void assignRoleToUser(Long userId, Long roleId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleId));

        UserRoleId id = new UserRoleId(userId, roleId);
        if (!userRoleRepository.existsById(id)) {
            UserRole userRole = new UserRole();
            userRole.setId(id);
            userRole.setUserRoleStatus("ENABLED");
            userRole.setCreatedDate(new Date());
            userRoleRepository.save(userRole);
        }
    }

    @Transactional
    public void removeRoleFromUser(Long userId, Long roleId) {
        UserRoleId id = new UserRoleId(userId, roleId);
        if (userRoleRepository.existsById(id)) {
            userRoleRepository.deleteById(id);
        }
    }

    // ─── Roles ────────────────────────────────────────────────────────────────
    public List<RoleListResponse> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(this::mapToRoleListResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public RoleListResponse createRole(CreateRoleRequest request) {
        if (roleRepository.findByRoleName(request.getRoleName()).isPresent()) {
            throw new RuntimeException("Role already exists: " + request.getRoleName());
        }
        Role role = new Role();
        role.setRoleName(request.getRoleName());
        role.setRoleType(request.getRoleType() != null ? request.getRoleType() : "INTERNAL");
        role.setRoleStatus("ENABLED");
        role.setCreatedDate(new Date());
        return mapToRoleListResponse(roleRepository.save(role));
    }

    @Transactional
    public void updateRoleStatus(Long roleId, String status) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleId));
        role.setRoleStatus(status);
        role.setModifiedDate(new Date());
        roleRepository.save(role);
    }

    // ─── Mappers ─────────────────────────────────────────────────────────────
    private UserListResponse mapToUserListResponse(User user) {
        List<String> roles = user.getUserRoles().stream()
                .filter(ur -> "ENABLED".equals(ur.getUserRoleStatus()))
                .map(ur -> ur.getRole().getRoleName())
                .collect(Collectors.toList());

        return UserListResponse.builder()
                .id(user.getId())
                .userLoginName(user.getUserLoginName())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .emailId(user.getEmailId())
                .mobileNumber(user.getMobileNumber())
                .userStatus(user.getUserStatus())
                .roles(roles)
                .lastLogin(user.getLastLogin() != null ? user.getLastLogin().toString() : null)
                .createdDate(user.getCreatedDate() != null ? user.getCreatedDate().toString() : null)
                .build();
    }

    private RoleListResponse mapToRoleListResponse(Role role) {
        long userCount = role.getUserRoles() != null
                ? role.getUserRoles().stream()
                        .filter(ur -> "ENABLED".equals(ur.getUserRoleStatus()))
                        .count()
                : 0;

        return RoleListResponse.builder()
                .id(role.getId())
                .roleName(role.getRoleName())
                .roleType(role.getRoleType())
                .roleStatus(role.getRoleStatus())
                .userCount(userCount)
                .build();
    }

    // ─── Companies ───────────────────────────────────────────────────────────
    public List<CompanyListResponse> getAllCompanies() {
        return companyRepository.findAll().stream()
                .map(this::mapToCompanyListResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CompanyListResponse createCompany(CreateCompanyRequest request, String createdByUsername) {
        if (companyRepository.existsByCompanyName(request.getCompanyName())) {
            throw new RuntimeException("Company name already exists: " + request.getCompanyName());
        }
        if (companyRepository.existsByCompanyCode(request.getCompanyCode())) {
            throw new RuntimeException("Company code already exists: " + request.getCompanyCode());
        }
        Company company = new Company();
        company.setCompanyName(request.getCompanyName());
        company.setCompanyCode(request.getCompanyCode().toUpperCase());
        company.setCompanyType(request.getCompanyType());
        company.setPicName(request.getPicName());
        company.setPicEmailId(request.getPicEmailId());
        company.setPicContactNumber(request.getPicContactNumber());
        company.setAddressLine1(request.getAddressLine1());
        company.setAddressLine2(request.getAddressLine2());
        company.setPostalCode(request.getPostalCode());
        company.setCompanyStatus("ACTIVE");
        company.setCreatedBy(createdByUsername);
        company.setCreatedDate(new Date());
        if (request.getParentCompanyId() != null) {
            companyRepository.findById(request.getParentCompanyId())
                    .ifPresent(company::setParentCompany);
        }
        CompanyListResponse result = mapToCompanyListResponse(companyRepository.save(company));
        logAction("CREATE_COMPANY", "COMPANY", result.getId(), result.getCompanyName(), "Company created", createdByUsername);

        // Auto-create a Company Admin user and send password-setup email
        String adminLogin = "admin." + company.getCompanyCode().toLowerCase();
        if (!userRepository.existsByUserLoginName(adminLogin)) {
            User adminUser = new User();
            adminUser.setUserLoginName(adminLogin);
            adminUser.setEmailId(request.getPicEmailId());
            adminUser.setFirstName(request.getPicName());
            adminUser.setUserStatus("ENABLED");
            adminUser.setPasswordLinkSent(false);
            adminUser.setCreatedDate(new Date());
            userRepository.findByUserLoginName(createdByUsername).ifPresent(adminUser::setCreatedBy);
            User savedAdmin = userRepository.save(adminUser);

            // Create a placeholder credential (password set via the emailed link)
            UserCredential cred = new UserCredential();
            cred.setUser(savedAdmin);
            cred.setPassword("");
            cred.setCreatedDate(new Date());
            userCredentialRepository.save(cred);

            // Assign COMPANY_ADMIN role
            Role adminRole = roleRepository.findByRoleName("COMPANY_ADMIN")
                    .orElseGet(() -> {
                        Role r = new Role();
                        r.setRoleName("COMPANY_ADMIN");
                        r.setRoleType("COMPANY");
                        r.setRoleStatus("ENABLED");
                        r.setCreatedDate(new Date());
                        return roleRepository.save(r);
                    });
            UserRole userRole = new UserRole();
            userRole.setId(new UserRoleId(savedAdmin.getId(), adminRole.getId()));
            userRole.setUserRoleStatus("ENABLED");
            userRole.setCreatedDate(new Date());
            userRoleRepository.save(userRole);

            // Send password-setup email
            passwordResetService.generateTokenAndSendSetupEmail(savedAdmin);

            savedAdmin.setPasswordLinkSent(true);
            userRepository.save(savedAdmin);

            logAction("CREATE_USER", "USER", savedAdmin.getId(), adminLogin, "Company admin auto-created for company " + company.getCompanyCode(), createdByUsername);
        }

        return result;
    }

    @Transactional
    public void updateCompanyStatus(Long companyId, String status) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found: " + companyId));
        company.setCompanyStatus(status);
        company.setModifiedDate(new Date());
        companyRepository.save(company);
    }

    // ─── Branches ────────────────────────────────────────────────────────────
    public List<BranchListResponse> getBranchesByCompany(Long companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found: " + companyId));
        return branchRepository.findByCompany(company).stream()
                .map(this::mapToBranchListResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BranchListResponse createBranch(Long companyId, CreateBranchRequest request, String createdByUsername) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found: " + companyId));
        Branch branch = new Branch();
        branch.setCompany(company);
        branch.setBranchName(request.getBranchName());
        branch.setBranchCode(request.getBranchCode().toUpperCase());
        branch.setHeadOffice(request.isHeadOffice());
        branch.setPicName(request.getPicName());
        branch.setPicEmailId(request.getPicEmailId());
        branch.setContactNumberOffice(request.getContactNumberOffice());
        branch.setContactNumberMobile(request.getContactNumberMobile());
        branch.setAddressLine1(request.getAddressLine1());
        branch.setAddressLine2(request.getAddressLine2());
        branch.setPostalCode(request.getPostalCode());
        branch.setBranchStatus("ACTIVE");
        branch.setCreatedBy(createdByUsername);
        branch.setCreatedDate(new Date());
        BranchListResponse result = mapToBranchListResponse(branchRepository.save(branch));
        logAction("CREATE_BRANCH", "BRANCH", result.getId(), result.getBranchName(), "Branch created in " + result.getCompanyName(), createdByUsername);
        return result;
    }

    @Transactional
    public void updateBranchStatus(Long branchId, String status) {
        Branch branch = branchRepository.findById(branchId)
                .orElseThrow(() -> new RuntimeException("Branch not found: " + branchId));
        branch.setBranchStatus(status);
        branch.setModifiedDate(new Date());
        branchRepository.save(branch);
    }

    // ─── Departments ─────────────────────────────────────────────────────────
    public List<DepartmentListResponse> getDepartmentsByCompany(Long companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found: " + companyId));
        return departmentRepository.findByCompany(company).stream()
                .map(this::mapToDepartmentListResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public DepartmentListResponse createDepartment(Long companyId, CreateDepartmentRequest request, String createdByUsername) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found: " + companyId));
        Department dept = new Department();
        dept.setCompany(company);
        dept.setDepartmentName(request.getDepartmentName());
        dept.setDepartmentCode(request.getDepartmentCode().toUpperCase());
        dept.setDepartmentType(request.getDepartmentType());
        dept.setDepartmentStatus("ACTIVE");
        dept.setCreatedBy(createdByUsername);
        dept.setCreatedDate(new Date());
        DepartmentListResponse result = mapToDepartmentListResponse(departmentRepository.save(dept));
        logAction("CREATE_DEPT", "DEPARTMENT", result.getId(), result.getDepartmentName(), "Department created in " + result.getCompanyName(), createdByUsername);
        return result;
    }

    @Transactional
    public void updateDepartmentStatus(Long deptId, String status) {
        Department dept = departmentRepository.findById(deptId)
                .orElseThrow(() -> new RuntimeException("Department not found: " + deptId));
        dept.setDepartmentStatus(status);
        dept.setModifiedDate(new Date());
        departmentRepository.save(dept);
    }

    // ─── Company Mappers ─────────────────────────────────────────────────────
    private CompanyListResponse mapToCompanyListResponse(Company company) {
        CompanyListResponse r = new CompanyListResponse();
        r.setId(company.getId());
        r.setCompanyName(company.getCompanyName());
        r.setCompanyCode(company.getCompanyCode());
        r.setCompanyType(company.getCompanyType());
        r.setPicName(company.getPicName());
        r.setPicEmailId(company.getPicEmailId());
        r.setPicContactNumber(company.getPicContactNumber());
        r.setAddressLine1(company.getAddressLine1());
        r.setAddressLine2(company.getAddressLine2());
        r.setPostalCode(company.getPostalCode());
        r.setCompanyStatus(company.getCompanyStatus());
        r.setParentCompanyName(company.getParentCompany() != null ? company.getParentCompany().getCompanyName() : null);
        r.setBranchCount(branchRepository.countByCompany(company));
        r.setDepartmentCount(departmentRepository.countByCompany(company));
        r.setCreatedBy(company.getCreatedBy());
        r.setCreatedDate(company.getCreatedDate() != null ? company.getCreatedDate().toString() : null);
        return r;
    }

    private BranchListResponse mapToBranchListResponse(Branch branch) {
        BranchListResponse r = new BranchListResponse();
        r.setId(branch.getId());
        r.setCompanyId(branch.getCompany().getId());
        r.setCompanyName(branch.getCompany().getCompanyName());
        r.setBranchName(branch.getBranchName());
        r.setBranchCode(branch.getBranchCode());
        r.setHeadOffice(branch.isHeadOffice());
        r.setPicName(branch.getPicName());
        r.setPicEmailId(branch.getPicEmailId());
        r.setContactNumberOffice(branch.getContactNumberOffice());
        r.setContactNumberMobile(branch.getContactNumberMobile());
        r.setAddressLine1(branch.getAddressLine1());
        r.setAddressLine2(branch.getAddressLine2());
        r.setPostalCode(branch.getPostalCode());
        r.setBranchStatus(branch.getBranchStatus());
        r.setCreatedBy(branch.getCreatedBy());
        r.setCreatedDate(branch.getCreatedDate() != null ? branch.getCreatedDate().toString() : null);
        return r;
    }

    private DepartmentListResponse mapToDepartmentListResponse(Department dept) {
        DepartmentListResponse r = new DepartmentListResponse();
        r.setId(dept.getId());
        r.setCompanyId(dept.getCompany().getId());
        r.setCompanyName(dept.getCompany().getCompanyName());
        r.setDepartmentName(dept.getDepartmentName());
        r.setDepartmentCode(dept.getDepartmentCode());
        r.setDepartmentType(dept.getDepartmentType());
        r.setDepartmentStatus(dept.getDepartmentStatus());
        r.setCreatedBy(dept.getCreatedBy());
        r.setCreatedDate(dept.getCreatedDate() != null ? dept.getCreatedDate().toString() : null);
        return r;
    }

    // ─── Menus ───────────────────────────────────────────────────────────────
    public List<MenuListResponse> getAllMenus() {
        List<Menu> parents = menuRepository.findByParentMenuIdIsNullOrderByMenuOrder();
        return parents.stream().map(this::mapToMenuWithChildren).collect(Collectors.toList());
    }

    public List<MenuListResponse> getAllMenusFlat() {
        return menuRepository.findAllByOrderByParentMenuIdAscMenuOrderAsc()
                .stream().map(this::mapToMenuListResponseFlat).collect(Collectors.toList());
    }

    @Transactional
    public MenuListResponse createMenu(CreateMenuRequest request, String createdByUsername) {
        if (menuRepository.existsByMenuName(request.getMenuName())) {
            throw new RuntimeException("Menu name already exists: " + request.getMenuName());
        }
        Menu menu = new Menu();
        menu.setMenuName(request.getMenuName());
        menu.setMenuDisplayName(request.getMenuDisplayName());
        menu.setMenuUrl(request.getMenuUrl());
        menu.setMenuIcon(request.getMenuIcon());
        menu.setParentMenuId(request.getParentMenuId());
        menu.setMenuOrder(request.getMenuOrder() != null ? request.getMenuOrder() : 0);
        menu.setLevel(request.getParentMenuId() == null ? "PARENT" : "CHILD");
        menu.setMenuStatus(Menu.MenuStatus.ENABLED);
        menu.setCreatedBy(createdByUsername);
        menu.setCreatedDate(LocalDateTime.now());
        MenuListResponse result = mapToMenuListResponseFlat(menuRepository.save(menu));
        logAction("CREATE_MENU", "MENU", result.getId(), result.getMenuDisplayName(), "Menu created", createdByUsername);
        return result;
    }

    @Transactional
    public void updateMenuStatus(Long menuId, String status) {
        Menu menu = menuRepository.findById(menuId)
                .orElseThrow(() -> new RuntimeException("Menu not found: " + menuId));
        menu.setMenuStatus(Menu.MenuStatus.valueOf(status));
        menu.setModifiedDate(LocalDateTime.now());
        menuRepository.save(menu);
    }

    private MenuListResponse mapToMenuWithChildren(Menu menu) {
        MenuListResponse r = mapToMenuListResponseFlat(menu);
        List<Menu> children = menuRepository.findByParentMenuIdOrderByMenuOrder(menu.getId());
        if (!children.isEmpty()) {
            r.setChildren(children.stream().map(this::mapToMenuListResponseFlat).collect(Collectors.toList()));
        }
        return r;
    }

    private MenuListResponse mapToMenuListResponseFlat(Menu menu) {
        MenuListResponse r = new MenuListResponse();
        r.setId(menu.getId());
        r.setMenuName(menu.getMenuName());
        r.setMenuDisplayName(menu.getMenuDisplayName());
        r.setMenuUrl(menu.getMenuUrl());
        r.setMenuIcon(menu.getMenuIcon());
        r.setParentMenuId(menu.getParentMenuId());
        r.setMenuOrder(menu.getMenuOrder());
        r.setLevel(menu.getLevel());
        r.setMenuStatus(menu.getMenuStatus() != null ? menu.getMenuStatus().name() : "ENABLED");
        r.setCreatedDate(menu.getCreatedDate());
        if (menu.getParentMenuId() != null) {
            menuRepository.findById(menu.getParentMenuId())
                    .ifPresent(p -> r.setParentMenuName(p.getMenuDisplayName()));
        }
        return r;
    }

    // ─── Privileges ──────────────────────────────────────────────────────────
    public List<RolePrivilegeResponse> getPrivilegesForRole(Long roleId) {
        List<Menu> allMenus = menuRepository.findAllByOrderByParentMenuIdAscMenuOrderAsc();
        List<RoleMenuPrivilege> assigned = roleMenuPrivilegeRepository.findByIdRoleId(roleId);
        Map<Long, RoleMenuPrivilege> assignedMap = assigned.stream()
                .collect(Collectors.toMap(p -> p.getId().getMenuId(), p -> p));

        return allMenus.stream().map(menu -> {
            RolePrivilegeResponse r = new RolePrivilegeResponse();
            r.setMenuId(menu.getId());
            r.setMenuName(menu.getMenuName());
            r.setMenuDisplayName(menu.getMenuDisplayName());
            r.setMenuUrl(menu.getMenuUrl());
            r.setMenuIcon(menu.getMenuIcon());
            r.setLevel(menu.getLevel());
            r.setParentMenuId(menu.getParentMenuId());
            r.setMenuStatus(menu.getMenuStatus() != null ? menu.getMenuStatus().name() : "ENABLED");
            RoleMenuPrivilege priv = assignedMap.get(menu.getId());
            if (priv != null) {
                r.setPrivilegeAssigned(true);
                r.setViewPrivilege(Boolean.TRUE.equals(priv.getViewPrivilege()));
                r.setCreatePrivilege(Boolean.TRUE.equals(priv.getCreatePrivilege()));
                r.setUpdatePrivilege(Boolean.TRUE.equals(priv.getUpdatePrivilege()));
                r.setDeletePrivilege(Boolean.TRUE.equals(priv.getDeletePrivilege()));
                r.setPrivilegeStatus(priv.getPrivilegeStatus() != null ? priv.getPrivilegeStatus().name() : "ENABLED");
            } else {
                r.setPrivilegeAssigned(false);
                r.setViewPrivilege(false);
                r.setCreatePrivilege(false);
                r.setUpdatePrivilege(false);
                r.setDeletePrivilege(false);
                r.setPrivilegeStatus("NONE");
            }
            return r;
        }).collect(Collectors.toList());
    }

    @Transactional
    public RolePrivilegeResponse savePrivilege(AssignPrivilegeRequest request, String updatedByUsername) {
        roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new RuntimeException("Role not found: " + request.getRoleId()));
        menuRepository.findById(request.getMenuId())
                .orElseThrow(() -> new RuntimeException("Menu not found: " + request.getMenuId()));

        RoleMenuPrivilegeId id = new RoleMenuPrivilegeId(request.getRoleId(), request.getMenuId());
        RoleMenuPrivilege priv = roleMenuPrivilegeRepository.findById(id)
                .orElseGet(() -> {
                    RoleMenuPrivilege p = new RoleMenuPrivilege();
                    p.setId(id);
                    p.setCreatedBy(updatedByUsername);
                    p.setCreatedDate(LocalDateTime.now());
                    return p;
                });

        priv.setViewPrivilege(Boolean.TRUE.equals(request.getViewPrivilege()));
        priv.setCreatePrivilege(Boolean.TRUE.equals(request.getCreatePrivilege()));
        priv.setUpdatePrivilege(Boolean.TRUE.equals(request.getUpdatePrivilege()));
        priv.setDeletePrivilege(Boolean.TRUE.equals(request.getDeletePrivilege()));
        priv.setPrivilegeStatus(RoleMenuPrivilege.PrivilegeStatus.ENABLED);
        priv.setModifiedBy(updatedByUsername);
        priv.setModifiedDate(LocalDateTime.now());
        roleMenuPrivilegeRepository.save(priv);

        return getPrivilegesForRole(request.getRoleId()).stream()
                .filter(r -> r.getMenuId().equals(request.getMenuId()))
                .findFirst().orElseThrow();
    }

    @Transactional
    public void removePrivilege(Long roleId, Long menuId) {
        roleMenuPrivilegeRepository.deleteByRoleIdAndMenuId(roleId, menuId);
    }

    // ─── Projects ────────────────────────────────────────────────────────────
    public List<ProjectListResponse> getAllProjects() {
        return projectRepository.findAllByOrderByCreatedDateDesc().stream()
                .map(this::mapToProjectListResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProjectListResponse createProject(CreateProjectRequest request, String createdByUsername) {
        if (projectRepository.existsByProjectName(request.getProjectName())) {
            throw new RuntimeException("Project name already exists: " + request.getProjectName());
        }
        if (projectRepository.existsByProjectCode(request.getProjectCode())) {
            throw new RuntimeException("Project code already exists: " + request.getProjectCode());
        }
        Project project = new Project();
        project.setProjectName(request.getProjectName());
        project.setProjectCode(request.getProjectCode().toUpperCase());
        project.setDescription(request.getDescription());
        project.setProjectType(request.getProjectType() != null ? request.getProjectType() : "INTERNAL");
        project.setPriority(request.getPriority() != null ? request.getPriority() : "MEDIUM");
        if (request.getStartDate() != null && !request.getStartDate().isBlank()) {
            project.setStartDate(LocalDate.parse(request.getStartDate()));
        }
        if (request.getEndDate() != null && !request.getEndDate().isBlank()) {
            project.setEndDate(LocalDate.parse(request.getEndDate()));
        }
        project.setProjectStatus("ACTIVE");
        project.setCreatedBy(createdByUsername);
        project.setCreatedDate(new Date());
        if (request.getCompanyId() != null) {
            companyRepository.findById(request.getCompanyId())
                    .ifPresent(project::setCompany);
        }
        ProjectListResponse result = mapToProjectListResponse(projectRepository.save(project));
        logAction("CREATE_PROJECT", "PROJECT", result.getId(), result.getProjectName(), "Project created", createdByUsername);
        return result;
    }

    @Transactional
    public void updateProjectStatus(Long projectId, String status) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found: " + projectId));
        project.setProjectStatus(status);
        project.setModifiedDate(new Date());
        projectRepository.save(project);
    }

    // ─── Project Members ──────────────────────────────────────────────────────
    public List<ProjectMemberResponse> getProjectMembers(Long projectId) {
        return projectMemberRepository.findByIdProjectId(projectId).stream()
                .map(this::mapToProjectMemberResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProjectMemberResponse assignProjectMember(Long projectId, AssignProjectMemberRequest request, String assignedByUsername) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found: " + projectId));
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found: " + request.getUserId()));

        ProjectMemberId memberId = new ProjectMemberId(projectId, request.getUserId());
        if (projectMemberRepository.existsById(memberId)) {
            // Update role if already exists
            ProjectMember existing = projectMemberRepository.findById(memberId).get();
            existing.setMemberRole(request.getMemberRole());
            existing.setMemberStatus("ACTIVE");
            existing.setModifiedBy(assignedByUsername);
            existing.setModifiedDate(new Date());
            return mapToProjectMemberResponse(projectMemberRepository.save(existing));
        }

        ProjectMember member = new ProjectMember();
        member.setId(memberId);
        member.setMemberRole(request.getMemberRole() != null ? request.getMemberRole() : "DEVELOPER");
        member.setMemberStatus("ACTIVE");
        member.setAssignedDate(new Date());
        member.setCreatedBy(assignedByUsername);
        member.setCreatedDate(new Date());
        return mapToProjectMemberResponse(projectMemberRepository.save(member));
    }

    @Transactional
    public void removeProjectMember(Long projectId, Long userId) {
        ProjectMemberId memberId = new ProjectMemberId(projectId, userId);
        if (projectMemberRepository.existsById(memberId)) {
            projectMemberRepository.deleteById(memberId);
        }
    }

    // ─── Project Mappers ──────────────────────────────────────────────────────
    private ProjectListResponse mapToProjectListResponse(Project project) {
        ProjectListResponse r = new ProjectListResponse();
        r.setId(project.getId());
        r.setProjectName(project.getProjectName());
        r.setProjectCode(project.getProjectCode());
        r.setDescription(project.getDescription());
        r.setProjectType(project.getProjectType());
        r.setPriority(project.getPriority());
        r.setStartDate(project.getStartDate() != null ? project.getStartDate().toString() : null);
        r.setEndDate(project.getEndDate() != null ? project.getEndDate().toString() : null);
        r.setProjectStatus(project.getProjectStatus());
        if (project.getCompany() != null) {
            r.setCompanyId(project.getCompany().getId());
            r.setCompanyName(project.getCompany().getCompanyName());
        }
        r.setMemberCount(projectMemberRepository.countByIdProjectId(project.getId()));
        r.setCreatedBy(project.getCreatedBy());
        r.setCreatedDate(project.getCreatedDate() != null ? project.getCreatedDate().toString() : null);
        return r;
    }

    private ProjectMemberResponse mapToProjectMemberResponse(ProjectMember member) {
        ProjectMemberResponse r = new ProjectMemberResponse();
        r.setUserId(member.getId().getUserId());
        User user = userRepository.findById(member.getId().getUserId()).orElse(null);
        if (user != null) {
            r.setUserLoginName(user.getUserLoginName());
            r.setFirstName(user.getFirstName());
            r.setLastName(user.getLastName());
            r.setEmailId(user.getEmailId());
            r.setMobileNumber(user.getMobileNumber());
        }
        r.setMemberRole(member.getMemberRole());
        r.setMemberStatus(member.getMemberStatus());
        r.setAssignedDate(member.getAssignedDate() != null ? member.getAssignedDate().toString() : null);
        return r;
    }

    // ─── Tasks ───────────────────────────────────────────────────────────
    public List<TaskListResponse> getTasksByProject(Long projectId) {
        return taskRepository.findByProjectIdOrderByCreatedDateDesc(projectId)
                .stream().map(this::mapToTaskListResponse).collect(Collectors.toList());
    }

    public List<TaskListResponse> getAllTasks() {
        return taskRepository.findAllByOrderByCreatedDateDesc()
                .stream().map(this::mapToTaskListResponse).collect(Collectors.toList());
    }

    @Transactional
    public TaskListResponse createTask(Long projectId, CreateTaskRequest request, String createdByUsername) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found: " + projectId));
        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority() != null ? request.getPriority() : "MEDIUM");
        task.setTaskStatus("TODO");
        task.setProject(project);
        if (request.getDueDate() != null && !request.getDueDate().isBlank()) {
            task.setDueDate(LocalDate.parse(request.getDueDate()));
        }
        if (request.getAssignedToUserId() != null) {
            userRepository.findById(request.getAssignedToUserId())
                    .ifPresent(task::setAssignedTo);
        }
        task.setCreatedBy(createdByUsername);
        task.setCreatedDate(new Date());
        TaskListResponse result = mapToTaskListResponse(taskRepository.save(task));
        logAction("CREATE_TASK", "TASK", result.getId(), result.getTitle(), "Task created in project " + result.getProjectName(), createdByUsername);
        return result;
    }

    @Transactional
    public TaskListResponse updateTaskStatus(Long taskId, String status, String updatedByUsername) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));
        task.setTaskStatus(status);
        task.setModifiedBy(updatedByUsername);
        task.setModifiedDate(new Date());
        return mapToTaskListResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskListResponse assignTask(Long taskId, Long userId, String updatedByUsername) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));
        userRepository.findById(userId).ifPresent(task::setAssignedTo);
        task.setModifiedBy(updatedByUsername);
        task.setModifiedDate(new Date());
        return mapToTaskListResponse(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(Long taskId) {
        taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));
        taskRepository.deleteById(taskId);
    }

    private TaskListResponse mapToTaskListResponse(Task task) {
        TaskListResponse r = new TaskListResponse();
        r.setId(task.getId());
        r.setTitle(task.getTitle());
        r.setDescription(task.getDescription());
        r.setTaskStatus(task.getTaskStatus());
        r.setPriority(task.getPriority());
        r.setDueDate(task.getDueDate() != null ? task.getDueDate().toString() : null);
        if (task.getProject() != null) {
            r.setProjectId(task.getProject().getId());
            r.setProjectName(task.getProject().getProjectName());
        }
        if (task.getAssignedTo() != null) {
            r.setAssignedToUserId(task.getAssignedTo().getId());
            r.setAssignedToName(task.getAssignedTo().getFirstName() + " " + task.getAssignedTo().getLastName());
            r.setAssignedToLogin(task.getAssignedTo().getUserLoginName());
        }
        r.setCreatedBy(task.getCreatedBy());
        r.setCreatedDate(task.getCreatedDate() != null ? task.getCreatedDate().toString() : null);
        return r;
    }

    // ─── Phase 8: Audit Logs ─────────────────────────────────────────────────
    public List<AuditLogResponse> getAuditLogs() {
        return auditLogRepository.findAllByOrderByPerformedAtDesc()
                .stream().map(this::mapToAuditLogResponse).collect(Collectors.toList());
    }

    private void logAction(String action, String entityType, Long entityId, String entityName,
                           String description, String performedBy) {
        try {
            AuditLog log = new AuditLog();
            log.setAction(action);
            log.setEntityType(entityType);
            log.setEntityId(entityId);
            log.setEntityName(entityName);
            log.setDescription(description);
            log.setPerformedBy(performedBy);
            log.setPerformedAt(new Date());
            log.setStatus("SUCCESS");
            auditLogRepository.save(log);
        } catch (Exception ignored) {
            // Never let audit logging break the main operation
        }
    }

    private AuditLogResponse mapToAuditLogResponse(AuditLog log) {
        return AuditLogResponse.builder()
                .id(log.getId())
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .entityName(log.getEntityName())
                .description(log.getDescription())
                .performedBy(log.getPerformedBy())
                .performedAt(log.getPerformedAt() != null ? log.getPerformedAt().toString() : null)
                .status(log.getStatus())
                .build();
    }

    // ─── Phase 8: Profile ────────────────────────────────────────────────────
    public UserListResponse getProfile(String username) {
        User user = userRepository.findByUserLoginName(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
        return mapToUserListResponse(user);
    }

    @Transactional
    public UserListResponse updateProfile(String username, UpdateProfileRequest request) {
        User user = userRepository.findByUserLoginName(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
        if (request.getFirstName() != null && !request.getFirstName().isBlank())
            user.setFirstName(request.getFirstName());
        if (request.getLastName() != null && !request.getLastName().isBlank())
            user.setLastName(request.getLastName());
        if (request.getEmailId() != null && !request.getEmailId().isBlank())
            user.setEmailId(request.getEmailId());
        if (request.getMobileNumber() != null && !request.getMobileNumber().isBlank())
            user.setMobileNumber(request.getMobileNumber());
        user.setModifiedDate(new Date());
        User saved = userRepository.save(user);
        logAction("UPDATE_PROFILE", "USER", saved.getId(), saved.getUserLoginName(), "Profile updated", username);
        return mapToUserListResponse(saved);
    }

    @Transactional
    public void changePassword(String username, ChangePasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("New password and confirm password do not match");
        }
        User user = userRepository.findByUserLoginName(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
        UserCredential credential = userCredentialRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Credential not found for: " + username));
        if (!passwordEncoder.matches(request.getCurrentPassword(), credential.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }
        credential.setPassword(passwordEncoder.encode(request.getNewPassword()));
        credential.setModifiedDate(new Date());
        userCredentialRepository.save(credential);
        logAction("CHANGE_PASSWORD", "USER", user.getId(), username, "Password changed", username);
    }

    // ─── Phase 8: Reports ────────────────────────────────────────────────────
    public ReportsResponse getReports() {
        long tasksTodo       = taskRepository.countByTaskStatus("TODO");
        long tasksInProgress = taskRepository.countByTaskStatus("IN_PROGRESS");
        long tasksInReview   = taskRepository.countByTaskStatus("REVIEW");
        long tasksDone       = taskRepository.countByTaskStatus("DONE");
        long tasksCancelled  = taskRepository.countByTaskStatus("CANCELLED");
        long tasksTotal      = taskRepository.count();

        long projectsActive    = projectRepository.countByProjectStatus("ACTIVE");
        long projectsInactive  = projectRepository.countByProjectStatus("INACTIVE");
        long projectsCompleted = projectRepository.countByProjectStatus("COMPLETED");
        long projectsOnHold    = projectRepository.countByProjectStatus("ON_HOLD");
        long projectsTotal     = projectRepository.count();

        long usersTotal    = userRepository.count();
        long usersEnabled  = userRepository.countByUserStatus("ENABLED");
        long usersDisabled = userRepository.countByUserStatus("DISABLED");

        long companiesTotal  = companyRepository.count();
        long companiesActive = companyRepository.countByCompanyStatus("ACTIVE");

        List<ReportsResponse.ProjectTaskStat> projectStats =
                projectRepository.findAllByOrderByCreatedDateDesc().stream().map(project -> {
                    long total   = taskRepository.countByProjectId(project.getId());
                    long done    = taskRepository.countByProjectIdAndTaskStatus(project.getId(), "DONE");
                    long cancelled = taskRepository.countByProjectIdAndTaskStatus(project.getId(), "CANCELLED");
                    long pending = total - done - cancelled;
                    int pct = total > 0 ? (int) Math.round((double) done / total * 100) : 0;
                    return new ReportsResponse.ProjectTaskStat(
                            project.getId(), project.getProjectName(), project.getProjectStatus(),
                            total, done, Math.max(0, pending), pct);
                }).collect(Collectors.toList());

        List<ReportsResponse.UserTaskStat> userStats =
                userRepository.findAll().stream()
                        .map(user -> {
                            long assigned = taskRepository.countByAssignedToId(user.getId());
                            long done     = taskRepository.countByAssignedToIdAndTaskStatus(user.getId(), "DONE");
                            return new ReportsResponse.UserTaskStat(
                                    user.getId(),
                                    user.getFirstName() + " " + user.getLastName(),
                                    user.getUserLoginName(),
                                    assigned, done);
                        })
                        .filter(s -> s.getTotalAssigned() > 0)
                        .sorted((a, b) -> Long.compare(b.getTotalAssigned(), a.getTotalAssigned()))
                        .collect(Collectors.toList());

        return ReportsResponse.builder()
                .tasksTodo(tasksTodo).tasksInProgress(tasksInProgress)
                .tasksInReview(tasksInReview).tasksDone(tasksDone)
                .tasksCancelled(tasksCancelled).tasksTotal(tasksTotal)
                .projectsActive(projectsActive).projectsInactive(projectsInactive)
                .projectsCompleted(projectsCompleted).projectsOnHold(projectsOnHold)
                .projectsTotal(projectsTotal)
                .usersTotal(usersTotal).usersEnabled(usersEnabled).usersDisabled(usersDisabled)
                .companiesTotal(companiesTotal).companiesActive(companiesActive)
                .projectTaskStats(projectStats)
                .userTaskStats(userStats)
                .build();
    }

    // ─── Phase 8: Notifications ──────────────────────────────────────────────
    public List<NotificationResponse> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedDateDesc()
                .stream().map(this::mapToNotificationResponse).collect(Collectors.toList());
    }

    @Transactional
    public NotificationResponse createNotification(CreateNotificationRequest request, String createdByUsername) {
        Notification n = new Notification();
        n.setTitle(request.getTitle());
        n.setMessage(request.getMessage());
        n.setNotificationType(request.getNotificationType() != null ? request.getNotificationType() : "INFO");
        n.setNotificationStatus("ACTIVE");
        if (request.getExpiryDate() != null && !request.getExpiryDate().isBlank()) {
            try { n.setExpiryDate(java.sql.Date.valueOf(request.getExpiryDate())); } catch (Exception ignored) {}
        }
        n.setCreatedBy(createdByUsername);
        n.setCreatedDate(new Date());
        Notification saved = notificationRepository.save(n);
        logAction("CREATE_NOTIFICATION", "NOTIFICATION", saved.getId(), saved.getTitle(), "Notification posted", createdByUsername);
        return mapToNotificationResponse(saved);
    }

    @Transactional
    public NotificationResponse updateNotificationStatus(Long id, String status, String username) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found: " + id));
        n.setNotificationStatus(status);
        n.setModifiedBy(username);
        n.setModifiedDate(new Date());
        logAction("UPDATE_NOTIFICATION", "NOTIFICATION", id, n.getTitle(), "Status changed to " + status, username);
        return mapToNotificationResponse(notificationRepository.save(n));
    }

    @Transactional
    public void deleteNotification(Long id) {
        notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found: " + id));
        notificationRepository.deleteById(id);
    }

    private NotificationResponse mapToNotificationResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .notificationType(n.getNotificationType())
                .notificationStatus(n.getNotificationStatus())
                .expiryDate(n.getExpiryDate() != null ? n.getExpiryDate().toString() : null)
                .createdBy(n.getCreatedBy())
                .createdDate(n.getCreatedDate() != null ? n.getCreatedDate().toString() : null)
                .build();
    }
}