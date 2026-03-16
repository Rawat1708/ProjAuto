package com.projauto.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "menu")
public class Menu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @Column(name = "MENU_NAME", nullable = false, unique = true, length = 100)
    private String menuName;

    @Column(name = "MENU_DISPLAY_NAME", nullable = false, length = 100)
    private String menuDisplayName;

    @Column(name = "MENU_URL", length = 200)
    private String menuUrl;

    @Column(name = "MENU_ICON", length = 100)
    private String menuIcon;

    @Column(name = "PARENT_MENU_ID")
    private Long parentMenuId;

    @Column(name = "MENU_ORDER")
    private Integer menuOrder;

    @Column(name = "LEVEL", length = 20)
    private String level;   // PARENT / CHILD

    @Column(name = "MENU_STATUS", length = 20)
    @Enumerated(EnumType.STRING)
    private MenuStatus menuStatus;

    @Column(name = "CREATED_BY", length = 100)
    private String createdBy;

    @Column(name = "CREATED_DATE")
    private LocalDateTime createdDate;

    @Column(name = "MODIFIED_BY", length = 100)
    private String modifiedBy;

    @Column(name = "MODIFIED_DATE")
    private LocalDateTime modifiedDate;

    @OneToMany(fetch = FetchType.LAZY, mappedBy = "menu", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<RoleMenuPrivilege> privileges = new HashSet<>();

    public enum MenuStatus { ENABLED, DISABLED }
}
