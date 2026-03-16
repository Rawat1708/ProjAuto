package com.projauto.repository;

import com.projauto.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByProjectIdOrderByCreatedDateDesc(Long projectId);
    List<Task> findByAssignedToIdOrderByCreatedDateDesc(Long userId);
    List<Task> findAllByOrderByCreatedDateDesc();
    long countByTaskStatus(String taskStatus);
    long countByProjectId(Long projectId);
    long countByProjectIdAndTaskStatus(Long projectId, String taskStatus);
    long countByAssignedToId(Long userId);
    long countByAssignedToIdAndTaskStatus(Long userId, String taskStatus);
}
