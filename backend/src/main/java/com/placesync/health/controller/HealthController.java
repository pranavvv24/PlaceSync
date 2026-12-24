package com.placesync.health.controller;

import com.placesync.health.dto.HealthResponse;
import com.placesync.health.service.HealthService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {
    private final HealthService service;

    public HealthController(HealthService service) {
        this.service = service;
    }

    @GetMapping("/api/v1/health")
    public ResponseEntity<HealthResponse> health() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.check());
    }
}
