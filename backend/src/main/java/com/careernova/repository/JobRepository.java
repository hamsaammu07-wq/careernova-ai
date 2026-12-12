package com.careernova.repository;

import com.careernova.entity.Job;
import com.careernova.entity.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {

    long countByStatus(JobStatus status);

    long countByCompanyIdAndStatus(Long companyId, JobStatus status);

    long countByRecruiterId(Long recruiterId);

    long countByRecruiterIdAndStatus(Long recruiterId, JobStatus status);

    Page<Job> findByRecruiterId(Long recruiterId, Pageable pageable);

    List<Job> findByStatus(JobStatus status);

    @Query("""
            SELECT j FROM Job j
            JOIN FETCH j.company c
            WHERE (:status IS NULL OR j.status = :status)
              AND (:category IS NULL OR LOWER(j.category) = LOWER(:category))
              AND (:workMode IS NULL OR LOWER(j.workMode) = LOWER(:workMode))
              AND (:employmentType IS NULL OR LOWER(j.employmentType) = LOWER(:employmentType))
              AND (:experience IS NULL OR LOWER(j.experienceRange) LIKE LOWER(CONCAT('%', :experience, '%')))
              AND (:location IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%')))
              AND (:query IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(j.requiredSkills) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')))
            """)
    Page<Job> searchJobs(
            @Param("status") JobStatus status,
            @Param("category") String category,
            @Param("workMode") String workMode,
            @Param("employmentType") String employmentType,
            @Param("experience") String experience,
            @Param("location") String location,
            @Param("query") String query,
            Pageable pageable);
}
