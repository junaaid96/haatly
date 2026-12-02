package dev.haatly.support;

import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;

/** Recreates the schema for every test run so the demo seed starts from a known state. */
@TestConfiguration(proxyBeanMethods = false)
public class CleanMigrateConfig {
    @Bean
    FlywayMigrationStrategy cleanMigrate() {
        return flyway -> {
            flyway.clean();
            flyway.migrate();
        };
    }
}
