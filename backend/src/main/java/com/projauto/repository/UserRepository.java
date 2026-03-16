package com.projauto.repository;

import com.projauto.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUserLoginName(String userLoginName);

    boolean existsByUserLoginName(String userLoginName);

    boolean existsByEmailId(String emailId);

    Optional<User> findByEmailId(String emailId);

    long countByUserStatus(String userStatus);
}
