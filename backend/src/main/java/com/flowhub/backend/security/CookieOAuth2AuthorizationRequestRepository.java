package com.flowhub.backend.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.stereotype.Component;

import java.util.Base64;
import java.util.Map;
import java.util.Set;

/**
 * Keeps the OAuth2 authorization request in a short-lived cookie instead of the
 * HTTP session, so the rest of the API stays stateless (JWT only). Spring
 * Security 7 no longer ships a cookie-backed repository, hence this one.
 */
@Component
public class CookieOAuth2AuthorizationRequestRepository
        implements AuthorizationRequestRepository<OAuth2AuthorizationRequest> {

    private static final String COOKIE_NAME = "flowhub_oauth2_auth";
    private static final int MAX_AGE_SECONDS = 300;
    private static final ObjectMapper MAPPER = new ObjectMapper();

    public record StoredRequest(
            String state,
            String authorizationUri,
            String clientId,
            String redirectUri,
            Set<String> scopes,
            Map<String, Object> additionalParameters,
            Map<String, Object> attributes) {
    }

    @Override
    public OAuth2AuthorizationRequest loadAuthorizationRequest(HttpServletRequest request) {
        Cookie cookie = findCookie(request);
        if (cookie == null || cookie.getValue().isBlank()) {
            return null;
        }
        try {
            byte[] json = Base64.getUrlDecoder().decode(cookie.getValue());
            StoredRequest stored = MAPPER.readValue(json, StoredRequest.class);
            return OAuth2AuthorizationRequest.authorizationCode()
                    .authorizationUri(stored.authorizationUri())
                    .clientId(stored.clientId())
                    .redirectUri(stored.redirectUri())
                    .state(stored.state())
                    .scopes(stored.scopes() == null ? Set.of() : stored.scopes())
                    .additionalParameters(stored.additionalParameters() == null ? Map.of() : stored.additionalParameters())
                    .attributes(stored.attributes() == null ? Map.of() : stored.attributes())
                    .build();
        } catch (Exception ex) {
            return null;
        }
    }

    @Override
    public void saveAuthorizationRequest(OAuth2AuthorizationRequest authorizationRequest,
                                         HttpServletRequest request,
                                         HttpServletResponse response) {
        if (authorizationRequest == null) {
            clearCookie(request, response);
            return;
        }

        try {
            StoredRequest stored = new StoredRequest(
                    authorizationRequest.getState(),
                    authorizationRequest.getAuthorizationUri(),
                    authorizationRequest.getClientId(),
                    authorizationRequest.getRedirectUri(),
                    authorizationRequest.getScopes(),
                    authorizationRequest.getAdditionalParameters(),
                    authorizationRequest.getAttributes());
            String value = Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(MAPPER.writeValueAsBytes(stored));

            Cookie cookie = new Cookie(COOKIE_NAME, value);
            cookie.setPath("/");
            cookie.setHttpOnly(true);
            cookie.setSecure(request.isSecure());
            cookie.setMaxAge(MAX_AGE_SECONDS);
            cookie.setAttribute("SameSite", "Lax");
            response.addCookie(cookie);
        } catch (Exception ex) {
            throw new IllegalStateException("Could not serialize OAuth2 authorization request", ex);
        }
    }

    @Override
    public OAuth2AuthorizationRequest removeAuthorizationRequest(HttpServletRequest request,
                                                                 HttpServletResponse response) {
        OAuth2AuthorizationRequest authorizationRequest = loadAuthorizationRequest(request);
        clearCookie(request, response);
        return authorizationRequest;
    }

    private void clearCookie(HttpServletRequest request, HttpServletResponse response) {
        Cookie cookie = new Cookie(COOKIE_NAME, "");
        cookie.setPath("/");
        cookie.setHttpOnly(true);
        cookie.setSecure(request.isSecure());
        cookie.setMaxAge(0);
        cookie.setAttribute("SameSite", "Lax");
        response.addCookie(cookie);
    }

    private Cookie findCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if (COOKIE_NAME.equals(cookie.getName())) {
                return cookie;
            }
        }
        return null;
    }
}
