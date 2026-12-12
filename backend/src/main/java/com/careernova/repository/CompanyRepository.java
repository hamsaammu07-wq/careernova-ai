package com.careernova.repository;

import com.careernova.entity.AccountStatus;
import com.careernova.entity.Company;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    Optional<Company> findByNameIgnoreCase(String name);

    long countByStatus(AccountStatus status);

    @Query("""
            SELECT c FROM Company c
            WHERE (:query IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(c.location) LIKE LOWER(CONCAT('%', :query, '%')))
              AND (:industry IS NULL OR LOWER(c.industry) = LOWER(:industry))
              AND (:status IS NULL OR c.status = :status)
            """)
    Page<Company> searchCompanies(
            @Param("query") String query,
            @Param("industry") String industry,
            @Param("status") AccountStatus status,
            Pageable pageable);
}
