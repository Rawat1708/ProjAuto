package com.projauto.repository;

import com.projauto.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findAllByOrderByCreatedDateDesc();
    List<Notification> findByNotificationStatusOrderByCreatedDateDesc(String status);
    long countByNotificationStatus(String status);
}
