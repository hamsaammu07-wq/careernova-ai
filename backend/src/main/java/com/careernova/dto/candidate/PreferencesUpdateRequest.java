package com.careernova.dto.candidate;

public record PreferencesUpdateRequest(
        boolean recruiterVisible,
        boolean jobAlertsEnabled,
        boolean aiDigestEnabled
) {
}
