package com.projauto.repository;

import com.projauto.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    boolean existsByProjectName(String projectName);
    boolean existsByProjectCode(String projectCode);
    long countByProjectStatus(String projectStatus);
    List<Project> findAllByOrderByCreatedDateDesc();
    Optional<Project> findByProjectCode(String projectCode);
}
