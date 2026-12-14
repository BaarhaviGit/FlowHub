package com.flowhub.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;
import javax.sql.DataSource;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;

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

    /** One-off connectivity probe for diagnosing blocked/odd egress networks. */
    @Value("${app.db-diag:false}")
    private boolean dbDiagnostics;

    @Bean
    public DataSource dataSource() {
        String jdbcUrl = normalize(url);
        String driver = resolveDriver(jdbcUrl);

        log.info("DataSource URL: {}", sanitize(jdbcUrl));
        log.info("DataSource user: {}", username);
        if (dbDiagnostics) {
            runConnectivityProbe(jdbcUrl);
        }

        return DataSourceBuilder.create()
                .driverClassName(driver)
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

    private String sanitize(String jdbcUrl) {
        return jdbcUrl.replaceAll("(?i)(password=)[^&]*", "$1***");
    }

    /**
     * Logs what the runtime can actually do with the configured host: DNS,
     * plain TCP, then a TLS handshake. Runs only when app.db-diag=true.
     */
    private void runConnectivityProbe(String jdbcUrl) {
        try {
            URI uri = URI.create(jdbcUrl.substring("jdbc:".length()));
            String host = uri.getHost();
            int port = uri.getPort() > 0 ? uri.getPort() : 5432;

            for (InetAddress address : InetAddress.getAllByName(host)) {
                log.info("DB diag: {} resolves to {}", host, address.getHostAddress());
            }

            try (Socket socket = new Socket()) {
                socket.connect(new InetSocketAddress(host, port), 8_000);
                log.info("DB diag: TCP connect to {}:{} succeeded", host, port);

                SSLSocket ssl = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault())
                        .createSocket(socket, host, port, true);
                ssl.setSoTimeout(10_000);
                ssl.startHandshake();
                log.info("DB diag: TLS handshake succeeded ({}, {})",
                        ssl.getSession().getProtocol(), ssl.getSession().getCipherSuite());
            }
        } catch (Exception e) {
            log.error("DB diag: connectivity probe failed: {}", e.toString(), e);
        }
    }
}
