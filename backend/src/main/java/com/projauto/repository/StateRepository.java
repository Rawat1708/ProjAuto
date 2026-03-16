package com.projauto.repository;

import com.projauto.entity.Country;
import com.projauto.entity.State;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StateRepository extends JpaRepository<State, Long> {
    boolean existsByStateCode(String stateCode);
    boolean existsByStateName(String stateName);
    boolean existsByStateCodeAndIdNot(String stateCode, Long id);
    boolean existsByStateNameAndIdNot(String stateName, Long id);
    List<State> findByCountry(Country country);
    List<State> findByStateStatus(String status);
}
