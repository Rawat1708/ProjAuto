package com.projauto.repository;

import com.projauto.entity.UomCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UomCategoryRepository extends JpaRepository<UomCategory, Long> {
    boolean existsByCategoryCode(String categoryCode);
    boolean existsByCategoryName(String categoryName);
    boolean existsByCategoryCodeAndIdNot(String categoryCode, Long id);
    boolean existsByCategoryNameAndIdNot(String categoryName, Long id);
    Optional<UomCategory> findByCategoryCode(String categoryCode);
}
