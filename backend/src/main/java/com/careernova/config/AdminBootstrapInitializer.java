package com.careernova.config;

import com.careernova.entity.AccountStatus;
import com.careernova.entity.User;
import com.careernova.entity.UserRole;
import com.careernova.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Controlled initial admin setup driven strictly by environment variables (ADMIN_EMAIL, ADMIN_PASSWORD).
 * Does nothing when credentials are omitted so no hardcoded admin secrets ever exist.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class AdminBootstrapInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.bootstrap.email:}")
    private String adminEmail;

    @Value("${app.admin.bootstrap.password:}")
    private String adminPassword;

    @Value("${app.admin.bootstrap.full-name:CareerNova Administrator}")
    private String adminFullName;

    @Override
    public void run(ApplicationArguments args) {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            return;
        }
        if (adminPassword.length() < 8) {
            log.warn("Skipping initial admin creation: ADMIN_PASSWORD must be at least 8 characters.");
            return;
        }

        String normalizedEmail = adminEmail.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            return;
        }

        userRepository.save(User.builder()
                .fullName(adminFullName.trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(adminPassword))
                .role(UserRole.ADMIN)
                .status(AccountStatus.ACTIVE)
                .build());
        log.info("Initialized default ADMIN account for {}", normalizedEmail);
    }
}
