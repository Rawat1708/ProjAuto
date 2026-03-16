package com.projauto.controller;

import com.projauto.dto.AuthResponse;
import com.projauto.dto.LoginRequest;
import com.projauto.service.AuthService;
import com.projauto.service.PasswordResetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        try {
            return ResponseEntity.ok(authService.login(request));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(AuthResponse.builder().message("Invalid username or password").build());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(AuthResponse.builder().message(e.getMessage() != null ? e.getMessage() : "Login failed").build());
        }
    }

    /** Step 1 – user enters their username or email to trigger a reset email */
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody Map<String, String> body) {
        try {
            String usernameOrEmail = body.get("usernameOrEmail");
            if (usernameOrEmail == null || usernameOrEmail.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Username or email is required."));
            }
            passwordResetService.generateTokenAndSendResetEmail(usernameOrEmail.trim());
            return ResponseEntity.ok(Map.of("message", "Password reset email sent. Please check your inbox."));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    /** Step 2 – validate the token from the email link before showing the password form */
    @PostMapping("/validate-reset-token")
    public ResponseEntity<Map<String, String>> validateResetToken(@RequestBody Map<String, String> body) {
        try {
            String token = body.get("token");
            if (token == null || token.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Token is required."));
            }
            String username = passwordResetService.validateToken(token.trim());
            return ResponseEntity.ok(Map.of("username", username, "message", "Token is valid."));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    /** Step 3 – submit the new password */
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> body) {
        try {
            String token = body.get("token");
            String newPassword = body.get("newPassword");
            String confirmPassword = body.get("confirmPassword");

            if (token == null || token.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Token is required."));
            }
            if (newPassword == null || newPassword.length() < 8) {
                return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 8 characters."));
            }
            if (!newPassword.equals(confirmPassword)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
            }

            passwordResetService.resetPassword(token.trim(), newPassword);
            return ResponseEntity.ok(Map.of("message", "Password updated successfully. You can now log in."));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }
}

