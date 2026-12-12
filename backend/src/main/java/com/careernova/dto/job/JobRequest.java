package com.careernova.dto.job;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record JobRequest(
        @NotBlank(message = "Job title is required.")
        @Size(max = 180)
        String title,

        @NotBlank(message = "Category is required.")
        @Size(max = 100)
        String category,

        @NotBlank(message = "Location is required.")
        @Size(max = 160)
        String location,

        @NotBlank(message = "Work mode is required.")
        @Size(max = 40)
        String workMode,

        @Size(max = 40)
        String employmentType,

        @NotBlank(message = "Experience level is required.")
        @Size(max = 80)
        String experience,

        @NotBlank(message = "Salary range is required.")
        @Size(max = 100)
        String salary,

        @NotEmpty(message = "At least one required skill is needed.")
        List<String> skills,

        @NotBlank(message = "Role description is required.")
        String description,

        List<String> responsibilities,

        List<String> requirements,

        @FutureOrPresent(message = "Application deadline cannot be in the past.")
        LocalDate applicationDeadline,

        String status
) {
}
