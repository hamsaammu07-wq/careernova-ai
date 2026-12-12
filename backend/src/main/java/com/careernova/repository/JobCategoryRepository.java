package com.careernova.repository;

import com.careernova.entity.JobCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface JobCategoryRepository extends JpaRepository<JobCategory, Long> {
    Optional<JobCategory> findBySlugIgnoreCase(String slug);

    Optional<JobCategory> findBySlugIgnoreCaseOrNameIgnoreCase(String slug, String name);
}
