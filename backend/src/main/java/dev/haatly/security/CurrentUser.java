package dev.haatly.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import java.util.Optional;

public final class CurrentUser {
    private CurrentUser() {
    }

    public static Optional<Long> id(Authentication authentication) {
        if (authentication instanceof JwtAuthenticationToken jwt) {
            return Optional.of(Long.valueOf(jwt.getToken().getSubject()));
        }
        return Optional.empty();
    }

    public static Long require(Authentication authentication) {
        return id(authentication).orElseThrow(() -> dev.haatly.common.ApiException.unauthorized("Sign in required"));
    }
}
