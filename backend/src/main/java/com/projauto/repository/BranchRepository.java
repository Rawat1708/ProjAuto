package com.projauto.repository;

import com.projauto.entity.Branch;
import com.projauto.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BranchRepository extends JpaRepository<Branch, Long> {
    List<Branch> findByCompany(Company company);
    long countByCompany(Company company);
    boolean existsByBranchCodeAndCompany(String branchCode, Company company);
}
