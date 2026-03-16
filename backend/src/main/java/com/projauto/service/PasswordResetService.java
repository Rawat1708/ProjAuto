package com.projauto.service;

import com.projauto.entity.PasswordResetToken;
import com.projauto.entity.User;
import com.projauto.entity.UserCredential;
import com.projauto.repository.PasswordResetTokenRepository;
import com.projauto.repository.UserCredentialRepository;
import com.projauto.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final UserCredentialRepository userCredentialRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Value("${app.base-url}")
    private String baseUrl;

    @Value("${app.password-reset.expiry-hours:24}")
    private int expiryHours;

    // ── Called when a new Company Admin is auto-created ───────────────────────

    @Transactional
    public void generateTokenAndSendSetupEmail(User user) {
        // Invalidate any existing tokens for this user
        tokenRepository.deleteByUser(user);

        PasswordResetToken tokenEntity = buildToken(user, "PASSWORD_SETUP");
        tokenRepository.save(tokenEntity);

        String link = baseUrl + "/reset-password?token=" + tokenEntity.getToken();
        emailService.sendPasswordSetupEmail(user, link);
        log.info("Password setup email sent to {} for user {}", user.getEmailId(), user.getUserLoginName());
    }

    // ── Called from forgot-password endpoint ─────────────────────────────────

    @Transactional
    public void generateTokenAndSendResetEmail(String usernameOrEmail) {
        User user = userRepository.findByUserLoginName(usernameOrEmail)
                .orElseGet(() -> userRepository.findByEmailId(usernameOrEmail)
                        .orElseThrow(() -> new RuntimeException("No account found for: " + usernameOrEmail)));

        if (!"ENABLED".equalsIgnoreCase(user.getUserStatus())) {
            throw new RuntimeException("Account is not active.");
        }

        // Invalidate any existing tokens
        tokenRepository.deleteByUser(user);

        PasswordResetToken tokenEntity = buildToken(user, "PASSWORD_RESET");
        tokenRepository.save(tokenEntity);

        String link = baseUrl + "/reset-password?token=" + tokenEntity.getToken();
        emailService.sendPasswordResetEmail(user, link);
        log.info("Password reset email sent to {} for user {}", user.getEmailId(), user.getUserLoginName());
    }

    // ── Validate a token (called before showing the set-password form) ────────

    public String validateToken(String token) {
        PasswordResetToken tokenEntity = tokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired reset link."));

        if (tokenEntity.isUsed()) {
            throw new RuntimeException("This reset link has already been used.");
        }
        if (tokenEntity.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("This reset link has expired. Please request a new one.");
        }
        return tokenEntity.getUser().getUserLoginName();
    }

    // ── Apply the new password ────────────────────────────────────────────────

    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken tokenEntity = tokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired reset link."));

        if (tokenEntity.isUsed()) {
            throw new RuntimeException("This reset link has already been used.");
        }
        if (tokenEntity.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("This reset link has expired. Please request a new one.");
        }

        User user = tokenEntity.getUser();
        String encoded = passwordEncoder.encode(newPassword);

        UserCredential credential = userCredentialRepository.findByUser(user)
                .orElseGet(() -> {
                    UserCredential c = new UserCredential();
                    c.setUser(user);
                    c.setCreatedDate(new Date());
                    return c;
                });

        credential.setPassword(encoded);
        credential.setModifiedDate(new Date());
        userCredentialRepository.save(credential);

        // Mark token consumed
        tokenEntity.setUsed(true);
        tokenRepository.save(tokenEntity);

        // Mark passwordLinkSent so no re-send happens
        user.setPasswordLinkSent(true);
        user.setModifiedDate(new Date());
        userRepository.save(user);

        log.info("Password successfully reset for user {}", user.getUserLoginName());
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private PasswordResetToken buildToken(User user, String tokenType) {
        PasswordResetToken t = new PasswordResetToken();
        t.setToken(UUID.randomUUID().toString());
        t.setUser(user);
        t.setTokenType(tokenType);
        t.setUsed(false);
        t.setCreatedDate(LocalDateTime.now());
        t.setExpiryDate(LocalDateTime.now().plusHours(expiryHours));
        return t;
    }
}
