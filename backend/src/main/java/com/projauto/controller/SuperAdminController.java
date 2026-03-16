package com.projauto.controller;

import com.projauto.dto.*;
import com.projauto.service.SuperAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/superadmin")
@RequiredArgsConstructor
public class SuperAdminController {

    private final SuperAdminService superAdminService;

    // ─── Dashboard ───────────────────────────────────────────────────────────
    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<DashboardResponse> getDashboard(Authentication authentication) {
        return ResponseEntity.ok(superAdminService.getDashboardStats(authentication.getName()));
    }

    // ─── Users ───────────────────────────────────────────────────────────────
    @GetMapping("/users")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<UserListResponse>> getUsers() {
        return ResponseEntity.ok(superAdminService.getAllUsers());
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<UserListResponse> createUser(@RequestBody CreateUserRequest request) {
        return ResponseEntity.ok(superAdminService.createUser(request));
    }

    @PutMapping("/users/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateUserStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request) {
        superAdminService.updateUserStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "User status updated to " + request.getStatus()));
    }

    @PostMapping("/users/{userId}/assign-role")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> assignRole(
            @PathVariable Long userId,
            @RequestBody AssignRoleRequest request) {
        superAdminService.assignRoleToUser(userId, request.getRoleId());
        return ResponseEntity.ok(Map.of("message", "Role assigned successfully"));
    }

    @DeleteMapping("/users/{userId}/roles/{roleId}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> removeRole(
            @PathVariable Long userId,
            @PathVariable Long roleId) {
        superAdminService.removeRoleFromUser(userId, roleId);
        return ResponseEntity.ok(Map.of("message", "Role removed successfully"));
    }

    // ─── Roles ────────────────────────────────────────────────────────────────
    @GetMapping("/roles")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<RoleListResponse>> getRoles() {
        return ResponseEntity.ok(superAdminService.getAllRoles());
    }

    @PostMapping("/roles")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<RoleListResponse> createRole(@RequestBody CreateRoleRequest request) {
        return ResponseEntity.ok(superAdminService.createRole(request));
    }

    @PutMapping("/roles/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateRoleStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request) {
        superAdminService.updateRoleStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Role status updated to " + request.getStatus()));
    }

    // ─── Companies ────────────────────────────────────────────────────────────
    @GetMapping("/companies")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<CompanyListResponse>> getCompanies() {
        return ResponseEntity.ok(superAdminService.getAllCompanies());
    }

    @PostMapping("/companies")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<CompanyListResponse> createCompany(@RequestBody CreateCompanyRequest request,
                                                              Authentication authentication) {
        return ResponseEntity.ok(superAdminService.createCompany(request, authentication.getName()));
    }

    @PutMapping("/companies/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateCompanyStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request) {
        superAdminService.updateCompanyStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Company status updated to " + request.getStatus()));
    }

    // ─── Branches ─────────────────────────────────────────────────────────────
    @GetMapping("/companies/{companyId}/branches")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<BranchListResponse>> getBranches(@PathVariable Long companyId) {
        return ResponseEntity.ok(superAdminService.getBranchesByCompany(companyId));
    }

    @PostMapping("/companies/{companyId}/branches")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<BranchListResponse> createBranch(@PathVariable Long companyId,
                                                             @RequestBody CreateBranchRequest request,
                                                             Authentication authentication) {
        return ResponseEntity.ok(superAdminService.createBranch(companyId, request, authentication.getName()));
    }

    @PutMapping("/companies/{companyId}/branches/{branchId}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateBranchStatus(
            @PathVariable Long companyId,
            @PathVariable Long branchId,
            @RequestBody UpdateStatusRequest request) {
        superAdminService.updateBranchStatus(branchId, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Branch status updated to " + request.getStatus()));
    }

    // ─── Departments ──────────────────────────────────────────────────────────
    @GetMapping("/companies/{companyId}/departments")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<DepartmentListResponse>> getDepartments(@PathVariable Long companyId) {
        return ResponseEntity.ok(superAdminService.getDepartmentsByCompany(companyId));
    }

    @PostMapping("/companies/{companyId}/departments")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<DepartmentListResponse> createDepartment(@PathVariable Long companyId,
                                                                    @RequestBody CreateDepartmentRequest request,
                                                                    Authentication authentication) {
        return ResponseEntity.ok(superAdminService.createDepartment(companyId, request, authentication.getName()));
    }

    @PutMapping("/companies/{companyId}/departments/{deptId}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateDepartmentStatus(
            @PathVariable Long companyId,
            @PathVariable Long deptId,
            @RequestBody UpdateStatusRequest request) {
        superAdminService.updateDepartmentStatus(deptId, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Department status updated to " + request.getStatus()));
    }

    // ─── Menus ────────────────────────────────────────────────────────────────
    @GetMapping("/menus")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<MenuListResponse>> getMenusTree() {
        return ResponseEntity.ok(superAdminService.getAllMenus());
    }

    @GetMapping("/menus/flat")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<MenuListResponse>> getMenusFlat() {
        return ResponseEntity.ok(superAdminService.getAllMenusFlat());
    }

    @PostMapping("/menus")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<MenuListResponse> createMenu(@RequestBody CreateMenuRequest request,
                                                        Authentication authentication) {
        return ResponseEntity.ok(superAdminService.createMenu(request, authentication.getName()));
    }

    @PutMapping("/menus/{menuId}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateMenuStatus(@PathVariable Long menuId,
                                                                 @RequestBody UpdateStatusRequest request) {
        superAdminService.updateMenuStatus(menuId, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Menu status updated to " + request.getStatus()));
    }

    // ─── Privileges ──────────────────────────────────────────────────────────
    @GetMapping("/roles/{roleId}/privileges")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<RolePrivilegeResponse>> getRolePrivileges(@PathVariable Long roleId) {
        return ResponseEntity.ok(superAdminService.getPrivilegesForRole(roleId));
    }

    @PostMapping("/privileges")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<RolePrivilegeResponse> savePrivilege(@RequestBody AssignPrivilegeRequest request,
                                                                Authentication authentication) {
        return ResponseEntity.ok(superAdminService.savePrivilege(request, authentication.getName()));
    }

    @DeleteMapping("/roles/{roleId}/privileges/{menuId}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> removePrivilege(@PathVariable Long roleId,
                                                                @PathVariable Long menuId) {
        superAdminService.removePrivilege(roleId, menuId);
        return ResponseEntity.ok(Map.of("message", "Privilege removed"));
    }

    // ─── Projects ─────────────────────────────────────────────────────────────
    @GetMapping("/projects")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<ProjectListResponse>> getProjects() {
        return ResponseEntity.ok(superAdminService.getAllProjects());
    }

    @PostMapping("/projects")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<ProjectListResponse> createProject(@RequestBody CreateProjectRequest request,
                                                              Authentication authentication) {
        return ResponseEntity.ok(superAdminService.createProject(request, authentication.getName()));
    }

    @PutMapping("/projects/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateProjectStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request) {
        superAdminService.updateProjectStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Project status updated to " + request.getStatus()));
    }

    // ─── Project Members ──────────────────────────────────────────────────────
    @GetMapping("/projects/{projectId}/members")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<ProjectMemberResponse>> getProjectMembers(@PathVariable Long projectId) {
        return ResponseEntity.ok(superAdminService.getProjectMembers(projectId));
    }

    @PostMapping("/projects/{projectId}/members")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<ProjectMemberResponse> assignProjectMember(
            @PathVariable Long projectId,
            @RequestBody AssignProjectMemberRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(superAdminService.assignProjectMember(projectId, request, authentication.getName()));
    }

    @DeleteMapping("/projects/{projectId}/members/{userId}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> removeProjectMember(
            @PathVariable Long projectId,
            @PathVariable Long userId) {
        superAdminService.removeProjectMember(projectId, userId);
        return ResponseEntity.ok(Map.of("message", "Member removed from project"));
    }

    // ─── Tasks ────────────────────────────────────────────────────────────────
    @GetMapping("/tasks")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<TaskListResponse>> getAllTasks() {
        return ResponseEntity.ok(superAdminService.getAllTasks());
    }

    @GetMapping("/projects/{projectId}/tasks")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<TaskListResponse>> getTasksByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(superAdminService.getTasksByProject(projectId));
    }

    @PostMapping("/projects/{projectId}/tasks")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<TaskListResponse> createTask(@PathVariable Long projectId,
                                                        @RequestBody CreateTaskRequest request,
                                                        Authentication authentication) {
        return ResponseEntity.ok(superAdminService.createTask(projectId, request, authentication.getName()));
    }

    @PutMapping("/tasks/{taskId}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<TaskListResponse> updateTaskStatus(@PathVariable Long taskId,
                                                              @RequestBody UpdateStatusRequest request,
                                                              Authentication authentication) {
        return ResponseEntity.ok(superAdminService.updateTaskStatus(taskId, request.getStatus(), authentication.getName()));
    }

    @PutMapping("/tasks/{taskId}/assign")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<TaskListResponse> assignTask(@PathVariable Long taskId,
                                                        @RequestBody AssignTaskRequest request,
                                                        Authentication authentication) {
        return ResponseEntity.ok(superAdminService.assignTask(taskId, request.getUserId(), authentication.getName()));
    }

    @DeleteMapping("/tasks/{taskId}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteTask(@PathVariable Long taskId) {
        superAdminService.deleteTask(taskId);
        return ResponseEntity.ok(Map.of("message", "Task deleted"));
    }

    // ─── Phase 8: Audit Logs ─────────────────────────────────────────────────
    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<AuditLogResponse>> getAuditLogs() {
        return ResponseEntity.ok(superAdminService.getAuditLogs());
    }

    // ─── Phase 8: Profile ─────────────────────────────────────────────────────
    @GetMapping("/profile")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<UserListResponse> getProfile(Authentication authentication) {
        return ResponseEntity.ok(superAdminService.getProfile(authentication.getName()));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<UserListResponse> updateProfile(@RequestBody UpdateProfileRequest request,
                                                          Authentication authentication) {
        return ResponseEntity.ok(superAdminService.updateProfile(authentication.getName(), request));
    }

    @PutMapping("/profile/change-password")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> changePassword(@RequestBody ChangePasswordRequest request,
                                                               Authentication authentication) {
        superAdminService.changePassword(authentication.getName(), request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }

    // ─── Phase 8: Reports ─────────────────────────────────────────────────────
    @GetMapping("/reports")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<ReportsResponse> getReports() {
        return ResponseEntity.ok(superAdminService.getReports());
    }

    // ─── Phase 8: Notifications ───────────────────────────────────────────────
    @GetMapping("/notifications")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<NotificationResponse>> getNotifications() {
        return ResponseEntity.ok(superAdminService.getAllNotifications());
    }

    @PostMapping("/notifications")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<NotificationResponse> createNotification(@RequestBody CreateNotificationRequest request,
                                                                    Authentication authentication) {
        return ResponseEntity.ok(superAdminService.createNotification(request, authentication.getName()));
    }

    @PutMapping("/notifications/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<NotificationResponse> updateNotificationStatus(@PathVariable Long id,
                                                                          @RequestBody UpdateStatusRequest request,
                                                                          Authentication authentication) {
        return ResponseEntity.ok(superAdminService.updateNotificationStatus(id, request.getStatus(), authentication.getName()));
    }

    @DeleteMapping("/notifications/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteNotification(@PathVariable Long id) {
        superAdminService.deleteNotification(id);
        return ResponseEntity.ok(Map.of("message", "Notification deleted"));
    }
}
