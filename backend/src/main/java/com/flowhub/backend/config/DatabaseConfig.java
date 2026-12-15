package com.flowhub.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;

/**
 * Builds the DataSource. Handles two cases:
 *  - Local profile: H2 in-memory (jdbc:h2:…)
 *  - Railway / any bare Postgres URL without the jdbc: prefix (postgresql://…)
 * JPA reads spring.jpa.* as usual; only the connection itself is defined here.
 */
@Configuration
public class DatabaseConfig {

    private static final Logger log = LoggerFactory.getLogger(DatabaseConfig.class);

    @Value("${spring.datasource.url:}")
    private String url;

    @Value("${spring.datasource.username:}")
    private String username;

    @Value("${spring.datasource.password:}")
    private String password;

    @Bean
    public DataSource dataSource() {
        String jdbcUrl = normalize(url);

        // Sanitized: helps diagnose wrong/misconfigured hosts in deployed logs.
        log.info("DataSource URL: {}", jdbcUrl.replaceAll("(?i)(password=)[^&]*", "$1***"));

        return DataSourceBuilder.create()
                .driverClassName(resolveDriver(jdbcUrl))
                .url(jdbcUrl)
                .username(username)
                .password(password)
                .build();
    }

    private String normalize(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new IllegalStateException("spring.datasource.url is not configured");
        }
        if (raw.startsWith("postgres://") || raw.startsWith("postgresql://")) {
            return "jdbc:" + raw;
        }
        return raw;
    }

    private String resolveDriver(String jdbcUrl) {
        if (jdbcUrl.startsWith("jdbc:h2")) {
            return "org.h2.Driver";
        }
        return "org.postgresql.Driver";
    }
}
