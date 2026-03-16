package com.projauto.repository;

import com.projauto.entity.ActivityCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityCategoryRepository extends JpaRepository<ActivityCategory, Long> {
    boolean existsByCategoryCode(String categoryCode);
    boolean existsByCategoryName(String categoryName);
    boolean existsByCategoryCodeAndIdNot(String categoryCode, Long id);
    boolean existsByCategoryNameAndIdNot(String categoryName, Long id);
}
