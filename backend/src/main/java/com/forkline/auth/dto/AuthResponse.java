package com.forkline.auth.dto;

import java.util.UUID;

public record AuthResponse(
    String token,
    UUID userId,
    String username,
    String email,
    String fullName,
    String role
) {}
