package com.projauto.repository;

import com.projauto.entity.Uom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UomRepository extends JpaRepository<Uom, Long> {
    boolean existsByUomCode(String uomCode);
    boolean existsByUomName(String uomName);
    boolean existsByUomCodeAndIdNot(String uomCode, Long id);
    boolean existsByUomNameAndIdNot(String uomName, Long id);
    List<Uom> findByUomCategoryId(Long categoryId);
}
