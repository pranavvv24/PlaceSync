package com.placesync;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@AutoConfigureMockMvc
class PlaceSyncApplicationTests {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate database;

    @Test
    void healthContract() throws Exception {
        mvc.perform(get("/api/v1/health")).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("placesync-backend"))
                .andExpect(jsonPath("$.timestamp").isString());
    }

    @Test
    void postgresResponds() {
        assertEquals(1, database.queryForObject("SELECT 1", Integer.class));
    }

    @Test
    void deniesUnknownRoutesAndForeignOrigins() throws Exception {
        mvc.perform(get("/api/v1/private")).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/health").header("Origin", "https://example.invalid"))
                .andExpect(status().isForbidden());
    }

}
