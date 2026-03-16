package com.projauto.repository;

import com.projauto.entity.MachineCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MachineCategoryRepository extends JpaRepository<MachineCategory, Long> {
    boolean existsByCategoryCode(String categoryCode);
    boolean existsByCategoryName(String categoryName);
    boolean existsByCategoryCodeAndIdNot(String categoryCode, Long id);
    boolean existsByCategoryNameAndIdNot(String categoryName, Long id);
}
