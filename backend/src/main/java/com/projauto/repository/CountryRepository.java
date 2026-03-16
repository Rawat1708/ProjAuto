package com.projauto.repository;

import com.projauto.entity.Country;
import com.projauto.entity.Region;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CountryRepository extends JpaRepository<Country, Long> {
    boolean existsByCountryCode(String countryCode);
    boolean existsByCountryName(String countryName);
    boolean existsByCountryCodeAndIdNot(String countryCode, Long id);
    boolean existsByCountryNameAndIdNot(String countryName, Long id);
    List<Country> findByRegion(Region region);
    List<Country> findByCountryStatus(String status);
}
