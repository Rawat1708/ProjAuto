package com.projauto.repository;

import com.projauto.entity.Menu;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MenuRepository extends JpaRepository<Menu, Long> {
    boolean existsByMenuName(String menuName);
    List<Menu> findByParentMenuIdIsNullOrderByMenuOrder();
    List<Menu> findByParentMenuIdOrderByMenuOrder(Long parentMenuId);
    List<Menu> findAllByOrderByParentMenuIdAscMenuOrderAsc();
}
