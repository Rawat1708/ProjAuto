package com.projauto.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "password_reset_token")
public class PasswordResetToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    /** UUID token sent in the reset link */
    @Column(name = "TOKEN", unique = true, nullable = false, length = 100)
    private String token;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", nullable = false)
    private User user;

    @Column(name = "EXPIRY_DATE", nullable = false)
    private LocalDateTime expiryDate;

    @Column(name = "USED")
    private boolean used = false;

    /** "PASSWORD_SETUP" for new company admin first-time setup, "PASSWORD_RESET" for forgot-password */
    @Column(name = "TOKEN_TYPE", length = 20)
    private String tokenType;

    @Column(name = "CREATED_DATE")
    private LocalDateTime createdDate;
}
