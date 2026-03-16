package com.projauto.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class MenuListResponse {
    private Long id;
    private String menuName;
    private String menuDisplayName;
    private String menuUrl;
    private String menuIcon;
    private Long parentMenuId;
    private String parentMenuName;
    private Integer menuOrder;
    private String level;
    private String menuStatus;
    private LocalDateTime createdDate;
    private List<MenuListResponse> children;  // for tree view
}
