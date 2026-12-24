package com.placesync.health.service;

import com.placesync.health.dto.HealthResponse;
import java.time.Instant;
import org.springframework.stereotype.Service;

@Service
public class HealthService {
    public HealthResponse check() {
        return new HealthResponse("UP", "placesync-backend", Instant.now());
    }
}
