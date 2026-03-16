package com.projauto.repository;

import com.projauto.entity.Zone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ZoneRepository extends JpaRepository<Zone, Long> {
    boolean existsByZoneCode(String zoneCode);
    boolean existsByZoneName(String zoneName);
    boolean existsByZoneCodeAndIdNot(String zoneCode, Long id);
    boolean existsByZoneNameAndIdNot(String zoneName, Long id);
    List<Zone> findByZoneStatus(String status);
}
