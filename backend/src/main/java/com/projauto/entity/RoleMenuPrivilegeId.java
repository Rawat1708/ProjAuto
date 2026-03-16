package com.projauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RoleMenuPrivilegeId implements Serializable {

    @Column(name = "ROLE_ID", nullable = false)
    private Long roleId;

    @Column(name = "MENU_ID", nullable = false)
    private Long menuId;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof RoleMenuPrivilegeId)) return false;
        RoleMenuPrivilegeId that = (RoleMenuPrivilegeId) o;
        return Objects.equals(roleId, that.roleId) && Objects.equals(menuId, that.menuId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(roleId, menuId);
    }
}
