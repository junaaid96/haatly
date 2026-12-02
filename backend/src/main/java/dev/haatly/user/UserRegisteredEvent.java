package dev.haatly.user;

/** Published after a customer account is created (consumed by loyalty for the welcome bonus). */
public record UserRegisteredEvent(Long userId) {
}
