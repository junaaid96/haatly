package dev.haatly.support;

import org.springframework.test.context.DynamicPropertyRegistry;
import org.testcontainers.DockerClientFactory;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

/**
 * Integration tests use a throw-away pgvector container when Docker is available,
 * otherwise the local Postgres from docker-compose / Homebrew (database {@code haatly_test}).
 */
public final class TestDatabase {
    private static PostgreSQLContainer container;

    private TestDatabase() {
    }

    public static synchronized void register(DynamicPropertyRegistry registry) {
        if (dockerAvailable()) {
            if (container == null) {
                container = new PostgreSQLContainer(DockerImageName.parse("pgvector/pgvector:pg18").asCompatibleSubstituteFor("postgres"));
                container.start();
            }
            registry.add("spring.datasource.url", container::getJdbcUrl);
            registry.add("spring.datasource.username", container::getUsername);
            registry.add("spring.datasource.password", container::getPassword);
        } else {
            registry.add("spring.datasource.url", () -> System.getenv().getOrDefault("TEST_DB_URL", "jdbc:postgresql://localhost:5433/haatly_test"));
            registry.add("spring.datasource.username", () -> System.getenv().getOrDefault("DB_USERNAME", "haatly"));
            registry.add("spring.datasource.password", () -> System.getenv().getOrDefault("DB_PASSWORD", "haatly"));
        }
    }

    private static boolean dockerAvailable() {
        try {
            return DockerClientFactory.instance().isDockerAvailable();
        } catch (Throwable e) {
            return false;
        }
    }
}
