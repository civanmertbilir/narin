package com.kpsscoach.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class AiChatControllerTest {

    @Test
    void chatReturnsContextualFallbackWhenProviderKeysMissing() {
        AiChatController controller = new AiChatController(new ObjectMapper());

        ResponseEntity<Map<String, Object>> response = controller.chat(Map.of(
                "message", "nasıl ezberlemeliyim",
                "mood", "steady",
                "moodLabel", "Dengede",
                "history", List.of(Map.of("role", "user", "content", "tarihi unutuyorum")),
                "context", Map.of(
                        "currentNet", 72,
                        "totalFocusMinutes", 45,
                        "pendingTaskCount", 2,
                        "coachGoal", "Bugün tarih tekrarını bitir"
                )
        ));

        assertThat(response.getStatusCode().is2xxSuccessful()).isTrue();
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).containsEntry("ok", true);
        assertThat(response.getBody()).containsEntry("mode", "fallback");
        assertThat(String.valueOf(response.getBody().get("reply")))
                .contains("Sevgilim")
                .contains("Tarihte");
    }

    @Test
    void chatIgnoresInvalidHistoryShape() {
        AiChatController controller = new AiChatController(new ObjectMapper());

        ResponseEntity<Map<String, Object>> response = controller.chat(Map.of(
                "message", "bugün ne yapayım",
                "history", "yanlış-format"
        ));

        assertThat(response.getStatusCode().is2xxSuccessful()).isTrue();
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).containsEntry("ok", true);
        assertThat(String.valueOf(response.getBody().get("reply"))).isNotBlank();
    }

    @Test
    void chatGroundsCountdownQuestionsWithExactDates() {
        AiChatController controller = new AiChatController(new ObjectMapper());
        LocalDate today = LocalDate.of(2026, 3, 14);
        LocalDate examDate = LocalDate.of(2026, 7, 14);
        long expectedDays = ChronoUnit.DAYS.between(today, examDate);

        ResponseEntity<Map<String, Object>> response = controller.chat(Map.of(
                "message", "kpss kaç gün kaldı",
                "context", Map.of(
                        "todayIso", today.toString(),
                        "examDate", examDate.toString()
                )
        ));

        assertThat(response.getStatusCode().is2xxSuccessful()).isTrue();
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).containsEntry("ok", true);
        assertThat(response.getBody()).containsEntry("mode", "grounded");
        assertThat(String.valueOf(response.getBody().get("reply")))
                .contains("14 Mart 2026")
                .contains("14 Temmuz 2026")
                .contains(expectedDays + " gün");
    }
}
