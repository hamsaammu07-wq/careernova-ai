package com.careernova.service;

import com.careernova.dto.auth.AuthResponse;
import com.careernova.dto.auth.CandidateRegisterRequest;
import com.careernova.dto.auth.LoginRequest;
import com.careernova.entity.AccountStatus;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.User;
import com.careernova.entity.UserRole;
import com.careernova.exception.ConflictException;
import com.careernova.exception.ForbiddenException;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.CandidateSkillRepository;
import com.careernova.repository.CompanyRepository;
import com.careernova.repository.RecruiterProfileRepository;
import com.careernova.repository.UserRepository;
import com.careernova.security.JwtService;
import com.careernova.security.UserPrincipal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private CandidateProfileRepository candidateProfileRepository;
    @Mock
    private CandidateSkillRepository candidateSkillRepository;
    @Mock
    private RecruiterProfileRepository recruiterProfileRepository;
    @Mock
    private CompanyRepository companyRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private JwtService jwtService;
    @Mock
    private TokenRevocationService tokenRevocationService;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerCandidate_createsUserProfileAndReturnsJwt() {
        CandidateRegisterRequest req = new CandidateRegisterRequest(
                "Aarav Sharma",
                "Aarav@Example.com",
                "Hyderabad",
                "Java 21, Spring Boot",
                "StrongPass123"
        );

        when(userRepository.existsByEmailIgnoreCase("aarav@example.com")).thenReturn(false);
        when(passwordEncoder.encode("StrongPass123")).thenReturn("encoded-hash");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("jwt-token");
        when(jwtService.getExpirationMs()).thenReturn(3600000L);

        AuthResponse response = authService.registerCandidate(req);

        assertEquals("jwt-token", response.token());
        assertEquals("CANDIDATE", response.user().role());
        assertEquals("aarav@example.com", response.user().email());
        verify(candidateProfileRepository).save(any(CandidateProfile.class));
    }

    @Test
    void registerCandidate_throwsConflictWhenEmailAlreadyExists() {
        CandidateRegisterRequest req = new CandidateRegisterRequest(
                "Aarav Sharma",
                "existing@example.com",
                "Hyderabad",
                "Java",
                "StrongPass123"
        );
        when(userRepository.existsByEmailIgnoreCase("existing@example.com")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.registerCandidate(req));
    }

    @Test
    void login_rejectsWrongPortalRole() {
        User candidateUser = User.builder()
                .id(5L)
                .fullName("Candidate")
                .email("cand@example.com")
                .passwordHash("hash")
                .role(UserRole.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(candidateUser);
        Authentication auth = mock(Authentication.class);
        when(auth.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);

        assertThrows(
                ForbiddenException.class,
                () -> authService.login(new LoginRequest("cand@example.com", "password"), UserRole.ADMIN)
        );
    }
}
