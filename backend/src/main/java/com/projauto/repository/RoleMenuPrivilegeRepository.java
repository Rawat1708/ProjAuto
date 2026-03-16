package com.projauto.repository;

import com.projauto.entity.RoleMenuPrivilege;
import com.projauto.entity.RoleMenuPrivilegeId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface RoleMenuPrivilegeRepository extends JpaRepository<RoleMenuPrivilege, RoleMenuPrivilegeId> {
    List<RoleMenuPrivilege> findByIdRoleId(Long roleId);
    List<RoleMenuPrivilege> findByIdMenuId(Long menuId);
    boolean existsByIdRoleIdAndIdMenuId(Long roleId, Long menuId);

    @Modifying
    @Query("DELETE FROM RoleMenuPrivilege r WHERE r.id.roleId = :roleId AND r.id.menuId = :menuId")
    void deleteByRoleIdAndMenuId(@Param("roleId") Long roleId, @Param("menuId") Long menuId);
}
