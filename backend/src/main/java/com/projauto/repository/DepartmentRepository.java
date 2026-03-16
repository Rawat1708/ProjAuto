package com.projauto.repository;

import com.projauto.entity.Company;
import com.projauto.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    List<Department> findByCompany(Company company);
    long countByCompany(Company company);
    boolean existsByDepartmentCodeAndCompany(String departmentCode, Company company);
}
