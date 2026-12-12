package com.careernova.util;

import com.careernova.exception.UnauthorizedException;
import com.careernova.security.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static UserPrincipal requireCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new UnauthorizedException("Authentication is required to access this resource.");
        }
        return principal;
    }

    public static Long requireCurrentUserId() {
        return requireCurrentUser().getId();
    }
}
