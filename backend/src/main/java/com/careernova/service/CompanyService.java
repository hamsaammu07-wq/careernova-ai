package com.careernova.service;

import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.company.CompanyDto;
import com.careernova.dto.company.CompanyUpdateRequest;
import com.careernova.entity.AccountStatus;
import com.careernova.entity.Company;
import com.careernova.entity.JobStatus;
import com.careernova.entity.RecruiterProfile;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.CompanyRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.RecruiterProfileRepository;
import com.careernova.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final JobRepository jobRepository;

    @Transactional(readOnly = true)
    public PagedResponse<CompanyDto> getPublicCompanies(
            String query, String industry, AccountStatus status, Pageable pageable) {
        String normalizedQuery = blankToNull(query);
        String normalizedIndustry = blankToNull(industry);
        Page<CompanyDto> page = companyRepository
                .searchCompanies(normalizedQuery, normalizedIndustry, status, pageable)
                .map(this::toDto);
        return PagedResponse.from(page);
    }

    @Transactional(readOnly = true)
    public CompanyDto getCompanyById(Long id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found with id: " + id));
        return toDto(company);
    }

    @Transactional(readOnly = true)
    public CompanyDto getRecruiterCompany() {
        Long userId = SecurityUtils.requireCurrentUserId();
        RecruiterProfile profile = recruiterProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        return toDto(profile.getCompany());
    }

    @Transactional
    public CompanyDto updateRecruiterCompany(CompanyUpdateRequest request) {
        Long userId = SecurityUtils.requireCurrentUserId();
        RecruiterProfile profile = recruiterProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));

        Company company = profile.getCompany();
        company.setName(request.name().trim());
        company.setIndustry(request.industry().trim());
        company.setLocation(request.location().trim());
        company.setCompanySize(request.companySize() == null ? null : request.companySize().trim());
        company.setWebsite(request.website() == null ? null : request.website().trim());
        company.setDescription(request.description().trim());

        return toDto(companyRepository.save(company));
    }

    public CompanyDto toDto(Company company) {
        long openRoles = jobRepository.countByCompanyIdAndStatus(company.getId(), JobStatus.ACTIVE);
        return new CompanyDto(
                company.getId(),
                company.getName(),
                company.getIndustry(),
                company.getLocation(),
                company.getCompanySize(),
                company.getWebsite(),
                company.getDescription(),
                company.getStatus().name(),
                openRoles
        );
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
