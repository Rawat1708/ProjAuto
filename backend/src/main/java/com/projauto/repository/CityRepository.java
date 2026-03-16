package com.projauto.repository;

import com.projauto.entity.City;
import com.projauto.entity.State;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CityRepository extends JpaRepository<City, Long> {
    boolean existsByCityCode(String cityCode);
    boolean existsByCityName(String cityName);
    boolean existsByCityCodeAndIdNot(String cityCode, Long id);
    boolean existsByCityNameAndIdNot(String cityName, Long id);
    List<City> findByState(State state);
    List<City> findByCityStatus(String status);
}
