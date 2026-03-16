package com.projauto.security;

import com.projauto.entity.User;
import com.projauto.entity.UserCredential;
import com.projauto.repository.UserCredentialRepository;
import com.projauto.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserCredentialRepository userCredentialRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUserLoginName(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        UserCredential credential = userCredentialRepository.findByUser(user)
                .orElseThrow(() -> new UsernameNotFoundException("Credentials not found for: " + username));

        var authorities = user.getUserRoles().stream()
                .filter(ur -> "ENABLED".equals(ur.getUserRoleStatus()))
                .map(ur -> new SimpleGrantedAuthority("ROLE_" + ur.getRole().getRoleName()))
                .collect(Collectors.toList());

        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getUserLoginName())
                .password(credential.getPassword())
                .authorities(authorities)
                .build();
    }
}
