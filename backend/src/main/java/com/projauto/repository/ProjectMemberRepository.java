package com.projauto.repository;

import com.projauto.entity.ProjectMember;
import com.projauto.entity.ProjectMemberId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectMemberRepository extends JpaRepository<ProjectMember, ProjectMemberId> {
    List<ProjectMember> findByIdProjectId(Long projectId);
    long countByIdProjectId(Long projectId);
    boolean existsByIdProjectIdAndIdUserId(Long projectId, Long userId);
}
