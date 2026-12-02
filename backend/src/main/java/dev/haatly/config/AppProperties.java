package dev.haatly.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;
import java.util.List;

@ConfigurationProperties(prefix = "haatly")
public record AppProperties(Jwt jwt, Cors cors, Media media, Seed seed, Ai ai) {
    public record Jwt(String secret, Duration ttl) {
    }

    public record Cors(List<String> allowedOrigins) {
    }

    public record Media(String dir, String publicBaseUrl) {
    }

    public record Seed(boolean enabled) {
    }

    public record Ai(int embeddingDimensions, Duration probeTimeout) {
    }
}
