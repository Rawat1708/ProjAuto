package com.projauto.dto;

import lombok.Data;

@Data
public class CreateMenuRequest {
    private String menuName;
    private String menuDisplayName;
    private String menuUrl;
    private String menuIcon;
    private Long parentMenuId;
    private Integer menuOrder;
    private String level;  // PARENT or CHILD
}
