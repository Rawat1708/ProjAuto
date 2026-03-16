package com.projauto.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "role_menu_privilege")
public class RoleMenuPrivilege {

    @EmbeddedId
    private RoleMenuPrivilegeId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MENU_ID", insertable = false, updatable = false)
    private Menu menu;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ROLE_ID", insertable = false, updatable = false)
    private Role role;

    @Column(name = "VIEW_PRIVILEGE")
    private Boolean viewPrivilege = false;

    @Column(name = "CREATE_PRIVILEGE")
    private Boolean createPrivilege = false;

    @Column(name = "UPDATE_PRIVILEGE")
    private Boolean updatePrivilege = false;

    @Column(name = "DELETE_PRIVILEGE")
    private Boolean deletePrivilege = false;

    @Column(name = "PRIVILEGE_STATUS", length = 20)
    @Enumerated(EnumType.STRING)
    private PrivilegeStatus privilegeStatus = PrivilegeStatus.ENABLED;

    @Column(name = "CREATED_BY", length = 100)
    private String createdBy;

    @Column(name = "CREATED_DATE")
    private LocalDateTime createdDate;

    @Column(name = "MODIFIED_BY", length = 100)
    private String modifiedBy;

    @Column(name = "MODIFIED_DATE")
    private LocalDateTime modifiedDate;

    public enum PrivilegeStatus { ENABLED, DISABLED }
}
