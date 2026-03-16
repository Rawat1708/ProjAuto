package com.projauto.dto;

import lombok.Data;

@Data
public class AssignPrivilegeRequest {
    private Long roleId;
    private Long menuId;
    private Boolean viewPrivilege;
    private Boolean createPrivilege;
    private Boolean updatePrivilege;
    private Boolean deletePrivilege;
}
