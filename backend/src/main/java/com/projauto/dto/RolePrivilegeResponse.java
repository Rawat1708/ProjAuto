package com.projauto.dto;

import lombok.Data;

@Data
public class RolePrivilegeResponse {
    private Long menuId;
    private String menuName;
    private String menuDisplayName;
    private String menuUrl;
    private String menuIcon;
    private String level;
    private Long parentMenuId;
    private String menuStatus;
    private Boolean viewPrivilege;
    private Boolean createPrivilege;
    private Boolean updatePrivilege;
    private Boolean deletePrivilege;
    private Boolean privilegeAssigned;
    private String privilegeStatus;
}
