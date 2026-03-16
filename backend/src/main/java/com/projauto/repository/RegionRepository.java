package com.projauto.repository;

import com.projauto.entity.Region;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RegionRepository extends JpaRepository<Region, Long> {
    boolean existsByRegionCode(String regionCode);
    boolean existsByRegionName(String regionName);
    boolean existsByRegionCodeAndIdNot(String regionCode, Long id);
    boolean existsByRegionNameAndIdNot(String regionName, Long id);
    List<Region> findByRegionStatus(String status);
}
