package com.projauto.service;

import com.projauto.dto.AuthResponse;
import com.projauto.dto.LoginRequest;
import com.projauto.entity.*;
import com.projauto.repository.*;
import com.projauto.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserCredentialRepository userCredentialRepository;
    private final UserRoleRepository userRoleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        User user = userRepository.findByUserLoginName(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Get role name
        String roleName = user.getUserRoles().stream()
                .filter(ur -> "ENABLED".equals(ur.getUserRoleStatus()))
                .map(ur -> ur.getRole().getRoleName())
                .findFirst()
                .orElse("USER");

        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getUserLoginName())
                .password("")
                .roles(roleName)
                .build();

        String token = jwtService.generateToken(userDetails);

        // Update last login
        user.setLastLogin(new Date());
        userRepository.save(user);

        return AuthResponse.builder()
                .token(token)
                .username(user.getUserLoginName())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmailId())
                .role(roleName)
                .message("Login successful!")
                .build();
    }
}
