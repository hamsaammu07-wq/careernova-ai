package com.careernova.service;

import com.careernova.dto.auth.AuthResponse;
import com.careernova.dto.auth.CandidateRegisterRequest;
import com.careernova.dto.auth.LoginRequest;
import com.careernova.dto.auth.RecruiterRegisterRequest;
import com.careernova.dto.auth.RegisterRequest;
import com.careernova.dto.auth.UserSummaryDto;
import com.careernova.entity.AccountStatus;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.CandidateSkill;
import com.careernova.entity.Company;
import com.careernova.entity.RecruiterProfile;
import com.careernova.entity.User;
import com.careernova.entity.UserRole;
import com.careernova.exception.BadRequestException;
import com.careernova.exception.ConflictException;
import com.careernova.exception.ForbiddenException;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.CandidateSkillRepository;
import com.careernova.repository.CompanyRepository;
import com.careernova.repository.RecruiterProfileRepository;
import com.careernova.repository.UserRepository;
import com.careernova.security.JwtService;
import com.careernova.security.UserPrincipal;
import com.careernova.util.SecurityUtils;
import com.careernova.util.SkillAnalyzerUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final TokenRevocationService tokenRevocationService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.role() == UserRole.ADMIN) {
            throw new ForbiddenException("Administrator accounts cannot be self-registered.");
        }
        if (request.role() == UserRole.CANDIDATE) {
            if (request.location() == null || request.location().isBlank()) {
                throw new BadRequestException("Location is required for candidate registration.");
            }
            return registerCandidate(new CandidateRegisterRequest(
                    request.fullName(),
                    request.email(),
                    request.location(),
                    request.primarySkills(),
                    request.password()
            ));
        }
        if (request.role() == UserRole.RECRUITER) {
            if (request.companyName() == null || request.companyName().isBlank()) {
                throw new BadRequestException("Company name is required for recruiter registration.");
            }
            if (request.designation() == null || request.designation().isBlank()) {
                throw new BadRequestException("Designation is required for recruiter registration.");
            }
            return registerRecruiter(new RecruiterRegisterRequest(
                    request.fullName(),
                    request.email(),
                    request.companyName(),
                    request.designation(),
                    request.password()
            ));
        }
        throw new BadRequestException("Unsupported registration role.");
    }

    @Transactional
    public AuthResponse registerCandidate(CandidateRegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists.");
        }

        User user = userRepository.save(User.builder()
                .fullName(request.fullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(UserRole.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .build());

        List<String> parsedSkills = SkillAnalyzerUtil.parseDelimitedList(request.primarySkills());
        String normalizedSkills = SkillAnalyzerUtil.joinComma(parsedSkills);

        CandidateProfile profile = candidateProfileRepository.save(CandidateProfile.builder()
                .user(user)
                .location(request.location().trim())
                .experienceYears(0)
                .preferredWorkMode("Hybrid")
                .skills(normalizedSkills)
                .build());

        if (candidateSkillRepository != null) {
            for (String skillName : parsedSkills) {
                candidateSkillRepository.save(CandidateSkill.builder()
                        .candidateProfile(profile)
                        .skillName(skillName)
                        .build());
            }
        }

        return buildAuthResponse(new UserPrincipal(user));
    }

    @Transactional
    public AuthResponse registerRecruiter(RecruiterRegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists.");
        }

        User user = userRepository.save(User.builder()
                .fullName(request.fullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(UserRole.RECRUITER)
                .status(AccountStatus.PENDING)
                .build());

        String companyName = request.companyName().trim();
        Company company = companyRepository.findByNameIgnoreCase(companyName)
                .orElseGet(() -> companyRepository.save(Company.builder()
                        .name(companyName)
                        .industry("Technology")
                        .location("Remote")
                        .description("Company profile pending full onboarding.")
                        .status(AccountStatus.PENDING)
                        .build()));

        recruiterProfileRepository.save(RecruiterProfile.builder()
                .user(user)
                .company(company)
                .designation(request.designation().trim())
                .build());

        return buildAuthResponse(new UserPrincipal(user));
    }

    public AuthResponse login(LoginRequest request, UserRole expectedRole) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim(), request.password())
        );
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        if (expectedRole != null && principal.getRole() != expectedRole) {
            throw new ForbiddenException("Account is not authorized for the " + expectedRole.name().toLowerCase() + " portal.");
        }
        return buildAuthResponse(principal);
    }

    public void logout(String authorizationHeader) {
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            String token = authorizationHeader.substring(7);
            tokenRevocationService.revokeToken(token, jwtService.extractExpiration(token));
        }
    }

    public UserSummaryDto getCurrentUser() {
        Long userId = SecurityUtils.requireCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toSummary(user);
    }

    private AuthResponse buildAuthResponse(UserPrincipal principal) {
        String token = jwtService.generateToken(principal);
        UserSummaryDto summary = new UserSummaryDto(
                principal.getId(),
                principal.getFullName(),
                principal.getEmail(),
                principal.getRole().name(),
                principal.getStatus().name()
        );
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), summary);
    }

    public static UserSummaryDto toSummary(User user) {
        return new UserSummaryDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getStatus().name()
        );
    }
}
