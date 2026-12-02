package dev.haatly.banner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class BannerDtos {
    private BannerDtos() {
    }

    public record BannerDto(Long id, String title, String subtitle, String ctaLabel, String ctaLink, String accent,
                            String emoji, boolean active, int sortOrder) {
    }

    /** Links must be internal app paths to prevent open redirects from the CMS. */
    public record BannerRequest(@NotBlank @Size(max = 120) String title,
                                @Size(max = 240) String subtitle,
                                @NotBlank @Size(max = 40) String ctaLabel,
                                @NotBlank @Size(max = 200) @Pattern(regexp = "^/(?!/).*", message = "must be an internal path starting with /") String ctaLink,
                                @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "must be a hex colour like #ea580c") String accent,
                                @Size(max = 16) String emoji,
                                boolean active,
                                int sortOrder) {
    }
}
