package com.flowhub.backend.security;

import com.flowhub.backend.entity.Role;
import com.flowhub.backend.entity.User;
import com.flowhub.backend.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

/**
 * Turns a successful Google login into the same JWT the password login issues,
 * then bounces the browser back to the SPA. The token travels in the URL
 * fragment so it never reaches a server log or Referer header.
 */
@Component
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final String frontendUrl;

    public OAuth2LoginSuccessHandler(UserRepository userRepository,
                                     PasswordEncoder passwordEncoder,
                                     JwtTokenProvider tokenProvider,
                                     @Value("${app.oauth.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.frontendUrl = frontendUrl.endsWith("/")
                ? frontendUrl.substring(0, frontendUrl.length() - 1)
                : frontendUrl;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {

        OAuth2User principal = (OAuth2User) authentication.getPrincipal();
        String email = trimToNull(principal.getAttribute("email"));

        if (email == null) {
            redirectWithError(response, "email");
            return;
        }

        try {
            User user = userRepository.findByEmailIgnoreCase(email)
                    .orElseGet(() -> provisionUser(email, principal.getAttribute("name")));

            String role = "ROLE_" + user.getRole().name();
            String token = tokenProvider.generateToken(user.getUsername(), role);

            String target = frontendUrl + "/oauth/callback"
                    + "#token=" + encode(token)
                    + "&username=" + encode(user.getUsername())
                    + "&role=" + encode(user.getRole().name());

            getRedirectStrategy().sendRedirect(request, response, target);
        } catch (RuntimeException ex) {
            redirectWithError(response, "server");
        }
    }

    private User provisionUser(String email, String displayName) {
        User user = new User();
        user.setEmail(email);
        user.setUsername(uniqueUsername(email, displayName));
        // Google users never use password login; store an unguessable hash so
        // the non-null column stays satisfied without enabling password auth.
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setRole(Role.USER);
        return userRepository.save(user);
    }

    private String uniqueUsername(String email, String displayName) {
        String base = sanitize(email.substring(0, email.indexOf('@')));
        if (base.length() < 3) {
            base = sanitize(StringUtils.hasText(displayName) ? displayName : "user");
        }
        if (base.length() < 3) {
            base = "user";
        }
        if (base.length() > 40) {
            base = base.substring(0, 40);
        }

        String candidate = base;
        int suffix = 1;
        while (userRepository.existsByUsername(candidate)) {
            candidate = base + suffix++;
        }
        return candidate;
    }

    private String sanitize(String raw) {
        String cleaned = raw == null ? "" : raw.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9._-]", "");
        return cleaned.isBlank() ? "user" : cleaned;
    }

    private void redirectWithError(HttpServletResponse response, String code) throws IOException {
        response.sendRedirect(frontendUrl + "/login?oauthError=" + encode(code));
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private static String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
