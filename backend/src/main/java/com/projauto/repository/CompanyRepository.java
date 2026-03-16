package com.projauto.repository;

import com.projauto.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {
    boolean existsByCompanyName(String companyName);
    boolean existsByCompanyCode(String companyCode);
    Optional<Company> findByCompanyCode(String companyCode);
    long countByCompanyStatus(String companyStatus);
}
