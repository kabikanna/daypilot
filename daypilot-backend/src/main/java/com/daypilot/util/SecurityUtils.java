package com.daypilot.util;

import com.daypilot.security.DayPilotUserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {}

    public static String getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof DayPilotUserPrincipal principal) {
            return principal.getUserId();
        }
        throw new IllegalStateException("No authenticated user found");
    }

    public static String getCurrentUserEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof DayPilotUserPrincipal principal) {
            return principal.getEmail();
        }
        return null;
    }
}
