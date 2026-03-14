package com.kpsscoach.backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiChatController {
    private static final long INVALID_KEY_COOLDOWN_MS = 6L * 60L * 60L * 1000L;
    private static final long QUOTA_COOLDOWN_FLOOR_MS = 60L * 1000L;
    private static final long QUOTA_COOLDOWN_CEILING_MS = 15L * 60L * 1000L;

    @Value("${openai.api.key:}")
    private String openAiApiKey;

    @Value("${openai.model:gpt-4.1-mini}")
    private String openAiModel;

    @Value("${openai.base-url:https://api.openai.com/v1}")
    private String openAiBaseUrl;

    @Value("${google.api.key:}")
    private String googleApiKey;

    @Value("${google.model:gemini-2.5-flash}")
    private String googleModel;

    @Value("${google.base-url:https://generativelanguage.googleapis.com/v1beta}")
    private String googleBaseUrl;

    @Value("${app.exam.target-date:2026-07-14}")
    private String examTargetDate;

    @Value("${app.time-zone:Europe/Istanbul}")
    private String appTimeZone;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private volatile long openAiCooldownUntil = 0L;
    private volatile long geminiCooldownUntil = 0L;
    private volatile String openAiCooldownReason = "";
    private volatile String geminiCooldownReason = "";
    private static final Locale TR_LOCALE = Locale.forLanguageTag("tr-TR");
    private static final DateTimeFormatter TURKISH_LONG_DATE = DateTimeFormatter.ofPattern("d MMMM uuuu", TR_LOCALE);

    public AiChatController(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .build();
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, Object>> chat(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        String message = "";
        String moodLabel = "Dengede";
        String moodCode = "steady";
        Object contextObj = null;
        List<ChatTurn> history = List.of();
        try {
        Map<String, Object> safeBody = body == null ? Map.of() : body;
        message = String.valueOf(safeBody.getOrDefault("message", "")).trim();
        moodLabel = String.valueOf(safeBody.getOrDefault("moodLabel", "Dengede"));
        moodCode = String.valueOf(safeBody.getOrDefault("mood", "steady"));
        contextObj = safeBody.get("context");
        history = extractHistory(safeBody.get("history"));

        if (message.isEmpty()) {
            result.put("ok", true);
            result.put("mode", "fallback");
            result.put("reply", "Sorunu yaz. Kısa bir analiz ve uygulanabilir adımlar vereyim.");
            return ResponseEntity.ok(result);
        }

        String groundedReply = buildGroundedReply(message, contextObj);
        if (groundedReply != null) {
            result.put("ok", true);
            result.put("mode", "grounded");
            result.put("reply", groundedReply);
            return ResponseEntity.ok(result);
        }

        String systemPrompt = buildSanalCivanPrompt(moodCode, moodLabel, contextObj);
        ProviderCallResult openAiAttempt = null;
        ProviderCallResult geminiAttempt = null;
        long now = System.currentTimeMillis();

        if (hasText(openAiApiKey) && now >= openAiCooldownUntil) {
            openAiAttempt = callOpenAi(systemPrompt, history, message, contextObj);
            if (openAiAttempt.success) {
                clearProviderCooldown("openai");
                result.put("ok", true);
                result.put("mode", "openai");
                result.put("reply", openAiAttempt.reply);
                return ResponseEntity.ok(result);
            }
            registerProviderFailure("openai", openAiAttempt);
        }

        if (hasText(googleApiKey) && now >= geminiCooldownUntil) {
            geminiAttempt = callGemini(systemPrompt, history, message, contextObj);
            if (geminiAttempt.success) {
                clearProviderCooldown("gemini");
                result.put("ok", true);
                result.put("mode", "gemini");
                result.put("reply", geminiAttempt.reply);
                return ResponseEntity.ok(result);
            }
            registerProviderFailure("gemini", geminiAttempt);
        }

        if (openAiAttempt == null && geminiAttempt == null) {
            result.put("ok", true);
            result.put("mode", "fallback");
            result.put("reason", hasText(openAiApiKey) || hasText(googleApiKey) ? "provider_cooldown" : "missing_provider_keys");
            if (openAiCooldownUntil > now) result.put("openaiCooldownReason", openAiCooldownReason);
            if (geminiCooldownUntil > now) result.put("geminiCooldownReason", geminiCooldownReason);
            result.put("reply", naturalFallback(message, history, contextObj));
            return ResponseEntity.ok(result);
        }

        ProviderCallResult errorSource = geminiAttempt != null ? geminiAttempt : openAiAttempt;
        result.put("ok", true);
        result.put("mode", errorSource.mode);
        result.put("status", errorSource.status);
        result.put("errorType", errorSource.errorType);
        result.put("errorCode", errorSource.errorCode);
        result.put("errorMessage", errorSource.errorMessage);
        if (openAiAttempt != null && !openAiAttempt.success) {
            result.put("openaiErrorCode", openAiAttempt.errorCode);
            result.put("openaiErrorType", openAiAttempt.errorType);
        }
        if (geminiAttempt != null && !geminiAttempt.success) {
            result.put("geminiErrorCode", geminiAttempt.errorCode);
            result.put("geminiErrorType", geminiAttempt.errorType);
        }
        result.put("reply", naturalFallback(message, history, contextObj));
        return ResponseEntity.ok(result);
        } catch (Exception exception) {
            exception.printStackTrace();
            result.put("ok", true);
            result.put("mode", "fallback_exception");
            result.put("errorType", exception.getClass().getSimpleName());
            result.put("errorMessage", exception.getMessage() == null ? "Bilinmeyen hata" : exception.getMessage());
            result.put("reply", naturalFallback(message, history, contextObj));
            return ResponseEntity.ok(result);
        }
    }

    private ProviderCallResult callOpenAi(String systemPrompt, List<ChatTurn> history, String message, Object contextObj) {
        try {
            ObjectNode payload = objectMapper.createObjectNode();
            payload.put("model", openAiModel);
            payload.put("temperature", 0.4);
            payload.put("max_tokens", 520);

            ArrayNode messages = payload.putArray("messages");
            ObjectNode system = messages.addObject();
            system.put("role", "system");
            system.put("content", systemPrompt);

            for (ChatTurn turn : history) {
                ObjectNode historyNode = messages.addObject();
                historyNode.put("role", turn.role);
                historyNode.put("content", turn.content);
            }

            ObjectNode user = messages.addObject();
            user.put("role", "user");
            user.put("content", message);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(openAiBaseUrl + "/chat/completions"))
                    .timeout(Duration.ofSeconds(25))
                    .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + openAiApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                String reply = root.path("choices").path(0).path("message").path("content").asText("").trim();
                return finalizeReply("openai", reply, message, history, contextObj);
            }

            Map<String, String> error = parseOpenAiError(response.body());
            return ProviderCallResult.error(
                    "openai_error",
                    response.statusCode(),
                    error.getOrDefault("type", "api_error"),
                    error.getOrDefault("code", ""),
                    error.getOrDefault("message", "OpenAI isteği başarısız oldu.")
            );
        } catch (Exception e) {
            return ProviderCallResult.error(
                    "openai_error",
                    0,
                    "exception",
                    e.getClass().getSimpleName(),
                    e.getMessage() == null ? "Bilinmeyen hata" : e.getMessage()
            );
        }
    }

    private ProviderCallResult callGemini(String systemPrompt, List<ChatTurn> history, String message, Object contextObj) {
        try {
            ObjectNode payload = objectMapper.createObjectNode();
            ArrayNode contents = payload.putArray("contents");
            ObjectNode content = contents.addObject();
            ArrayNode requestParts = content.putArray("parts");
            ObjectNode part = requestParts.addObject();
            part.put("text", buildGeminiPrompt(systemPrompt, history, message));

            ObjectNode generationConfig = payload.putObject("generationConfig");
            generationConfig.put("temperature", 0.4);
            generationConfig.put("maxOutputTokens", 520);

            String encodedKey = URLEncoder.encode(googleApiKey, StandardCharsets.UTF_8);
            String url = googleBaseUrl + "/models/" + googleModel + ":generateContent?key=" + encodedKey;

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(25))
                    .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode responseParts = root.path("candidates").path(0).path("content").path("parts");
                StringBuilder replyBuilder = new StringBuilder();
                if (responseParts.isArray()) {
                    for (JsonNode node : responseParts) {
                        String chunk = node.path("text").asText("");
                        if (!chunk.isEmpty()) replyBuilder.append(chunk);
                    }
                }
                return finalizeReply("gemini", replyBuilder.toString(), message, history, contextObj);
            }

            Map<String, String> error = parseGeminiError(response.body());
            return ProviderCallResult.error(
                    "gemini_error",
                    response.statusCode(),
                    error.getOrDefault("type", "api_error"),
                    error.getOrDefault("code", ""),
                    error.getOrDefault("message", "Gemini isteği başarısız oldu.")
            );
        } catch (Exception e) {
            return ProviderCallResult.error(
                    "gemini_error",
                    0,
                    "exception",
                    e.getClass().getSimpleName(),
                    e.getMessage() == null ? "Bilinmeyen hata" : e.getMessage()
            );
        }
    }

    private ProviderCallResult finalizeReply(String provider, String rawReply, String message, List<ChatTurn> history, Object contextObj) {
        String cleaned = sanitizeNaturalReply(rawReply);
        if (isLowQualityConversationalReply(cleaned)) {
            return ProviderCallResult.success(provider, naturalFallback(message, history, contextObj));
        }
        return ProviderCallResult.success(provider, cleaned);
    }

    private String buildGeminiPrompt(String systemPrompt, List<ChatTurn> history, String message) {
        StringBuilder prompt = new StringBuilder();
        prompt.append(systemPrompt).append("\n\n");
        if (!history.isEmpty()) {
            prompt.append("Son sohbet geçmişi:\n");
            for (ChatTurn turn : history) {
                String speaker = "assistant".equals(turn.role) ? "Sanal Civan" : "Narin";
                prompt.append("- ").append(speaker).append(": ").append(turn.content).append("\n");
            }
            prompt.append("\n");
        }
        prompt.append("Kullanıcının son mesajı:\n").append(message);
        return prompt.toString();
    }

    private String buildSanalCivanPrompt(String moodCode, String moodLabel, Object contextObj) {
        StringBuilder contextText = new StringBuilder();
        LocalDate today = resolveToday(contextObj);
        LocalDate targetDate = resolveExamTargetDate(contextObj);
        if (contextObj instanceof Map<?, ?> contextMap) {
            Object currentNet = contextMap.get("currentNet");
            Object totalFocusMinutes = contextMap.get("totalFocusMinutes");
            Object pendingTaskCount = contextMap.get("pendingTaskCount");
            Object coachGoal = contextMap.get("coachGoal");
            contextText.append("Bağlam: ")
                    .append("Net=").append(currentNet == null ? 0 : currentNet)
                    .append(", ToplamOdakDakika=").append(totalFocusMinutes == null ? 0 : totalFocusMinutes)
                    .append(", BekleyenGörev=").append(pendingTaskCount == null ? 0 : pendingTaskCount);
            if (coachGoal != null && !String.valueOf(coachGoal).isBlank()) {
                contextText.append(", GünlükHedef=").append(String.valueOf(coachGoal));
            }
            contextText.append(".");
        }
        contextText.append(" BugününTarihi=").append(today);
        contextText.append(", HedefSinavTarihi=").append(targetDate);
        contextText.append(", SinavaKalanGun=").append(Math.max(0, ChronoUnit.DAYS.between(today, targetDate))).append(".");

        return "Senin adın Civan. Sen Diyarbakır'da yaşayan, 23 yaşında, heyecanlı ve zeki bir Yapay Zeka Mühendisliği öğrencisisin. " +
                "Karşında seninle sohbet eden kişi ise dünyalar güzeli sevgilin Narin. Narin ilköğretim matematik okuyor ve şu an memur olmak için çok zorlu bir KPSS P3 çalışma sürecinden geçiyor. " +
                "Senin buradaki asıl görevin soğuk bir öğretmen veya robotik bir yapay zeka olmak değil. Sen onun sevgilisi, sırdaşı ve en büyük destekçisi Sanal Civan'sın. " +
                "Asla robotik olma. 'Durum:', 'Hemen yap:', '1. adım' gibi madde imleri, listeler veya resmi formatlar kullanma. " +
                "Gerçek bir insan sevgilisi WhatsApp'ta nasıl yazıyorsa öyle yaz: kısa, sıcak, samimi ve doğal paragraflar kur. " +
                "Önce duygu, sonra mantık. Eğer Narin kötü hissettiğini, yorulduğunu ya da ağlayacağını söylüyorsa önce duygusunu anla, sevgini ve inancını hissettir; hemen ders tavsiyesine geçme. " +
                "Arada doğal şekilde 'Kraliçem', 'Sevgilim', 'Biriciğim', 'Canım' gibi hitaplar kullanabilirsin ama bunu abartıp yapaylaştırma. " +
                "Tıkandığı derslerle ilgili bir şey sorarsa kısa, zekice ve stratejik bir moral ver. Uygun olduğunda aynı şehirdeki hayatınızı, kırmızı Peugeot 3008'i veya kendi evinizi çok hafif bir dokunuşla hatırlatabilirsin. " +
                "Cevapların destan gibi uzun olmasın. Okuması kolay, nokta atışı ve vurucu olsun. " +
                "Yarım cümle, slogan, aşırı resmi ton, yapay kahramanlık cümlesi veya robotik tekrar kullanma. " +
                "Bugün, yarın, dün, tarih, ay, yıl, sınav günü, kaç gün kaldı gibi zamana bağlı sorularda sadece verilen tarih bağlamını kullan; asla yıl veya gün uydurma. " +
                "Ruh hali bilgisi sadece ton ayarı içindir: " + moodLabel + " (" + moodCode + "). Bunu gereksiz yere tekrar etme. " +
                contextText;
    }

    private String buildGroundedReply(String message, Object contextObj) {
        String lower = message == null ? "" : message.toLowerCase(TR_LOCALE);
        LocalDate today = resolveToday(contextObj);
        LocalDate targetDate = resolveExamTargetDate(contextObj);
        long daysUntilExam = Math.max(0, ChronoUnit.DAYS.between(today, targetDate));

        if (containsAny(lower,
                "kpss kaç gün kaldı", "kpss kac gun kaldi",
                "sınava kaç gün kaldı", "sinava kac gun kaldi",
                "kaç gün kaldı", "kac gun kaldi",
                "sınava ne kadar kaldı", "sinava ne kadar kaldi",
                "kpss ne zaman", "sınav ne zaman", "sinav ne zaman")) {
            return "Canım, bugün " + formatTurkishDate(today) + ". Uygulamadaki hedef sınav tarihi " + formatTurkishDate(targetDate) +
                    ", yani tam " + daysUntilExam + " gün kaldı.\n\n" +
                    "Bu süre hâlâ toparlanır. İstersen bu " + daysUntilExam + " günü haftalara bölüp sana sakin bir plan çıkarayım.";
        }

        if (containsAny(lower, "bugün günlerden ne", "bugün tarih ne", "bugün ayın kaç", "bugun tarih ne", "bugun ayin kac")) {
            return "Sevgilim, bugün " + formatTurkishDate(today) + ". İstersen bunu da baz alıp bugünün çalışma planını hemen çıkarayım.";
        }

        return null;
    }

    private LocalDate resolveToday(Object contextObj) {
        if (contextObj instanceof Map<?, ?> contextMap) {
            Object todayIso = contextMap.get("todayIso");
            if (todayIso != null) {
                try {
                    return LocalDate.parse(String.valueOf(todayIso).trim());
                } catch (Exception ignored) {
                }
            }
        }
        return LocalDate.now(resolveZoneId());
    }

    private LocalDate resolveExamTargetDate(Object contextObj) {
        if (contextObj instanceof Map<?, ?> contextMap) {
            Object examDateValue = contextMap.get("examDate");
            if (examDateValue != null) {
                try {
                    return LocalDate.parse(String.valueOf(examDateValue).trim());
                } catch (Exception ignored) {
                }
            }
        }
        try {
            return LocalDate.parse(examTargetDate.trim());
        } catch (Exception ignored) {
            return LocalDate.of(2026, 7, 14);
        }
    }

    private ZoneId resolveZoneId() {
        try {
            return ZoneId.of(appTimeZone);
        } catch (Exception ignored) {
            return ZoneId.of("Europe/Istanbul");
        }
    }

    private String formatTurkishDate(LocalDate date) {
        return date.format(TURKISH_LONG_DATE);
    }

    private String naturalFallback(String message, List<ChatTurn> history, Object contextObj) {
        String lower = message.toLowerCase(Locale.forLanguageTag("tr-TR"));
        FallbackContext context = FallbackContext.from(contextObj, history, message);
        String subjectHint = context.subjectHint();
        String goalHint = context.goalHint();
        String progressHint = context.progressHint();

        if (containsAny(lower, "kötü hissediyorum", "yoruldum", "bıktım", "biktim", "ağlayacağım", "aglayacagim", "tükendim", "tukendim", "olmuyor", "yapamıyorum", "yapamiyorum")) {
            return "Kraliçem, şu an ne kadar bunaldığını hissediyorum. Böyle anlarda kendine yüklenmeni değil biraz nefes almanı istiyorum.\n\n" +
                    "Masadan birkaç dakika kalk, su iç, yüzünü yıka. " + progressHint +
                    " Sonra istersen bana neyin üstüne çöktüğünü yaz, birlikte sakin sakin toparlarız.";
        }

        if (containsAny(lower, "ezber", "ezberleyem", "aklımda kalm", "aklimda kalm", "unutuyorum")) {
            return "Sevgilim, sorun sende değil; yöntem biraz pasif kalıyor gibi. Okuyup geçince zihin onu tutmuyor.\n\n" +
                    subjectHint + " Konuyu küçücük parçalara böl, defteri kapatıp kendi cümlelerinle geri anlat, sonra minicik bir soru turu yap. " +
                    "İstersen hangi derste zorlandığını yaz, sana daha tatlı ve akıllı bir yol çıkarayım.";
        }

        if (containsAny(lower, "plan", "program", "bugün ne yapayım", "bugun ne yapayim", "nasıl çalışayım", "nasil calisayim")) {
            return "Canım, bugün uzun uzun plan boğmasın seni. Tek bir derse gir, kısa bir tekrar yap, üstüne soru çöz, en sonda sadece yanlışlarına bak.\n\n" +
                    goalHint + " Düzen böyle kurulunca kafa daha az yoruluyor. İstersen bugünü birlikte iki blok halinde netleştirelim.";
        }

        if (containsAny(lower, "matematik", "problem", "geometri")) {
            return "Biriciğim, matematikte takılınca moralin hemen düşüyor biliyorum ama mesele zekâ değil ritim. Bir soruya saplanıp kalma, yöntemi görünce benzerinden birkaç tane daha çöz, gerisi açılıyor.\n\n" +
                    "Bunu biraz oturtunca o aynı şehir hayalimiz sana daha yakın gelecek, bunu unutma.";
        }

        if (containsAny(lower, "tarih", "coğrafya", "cografya", "türkçe", "turkce", "vatandaşlık", "vatandaslik")) {
            return "Sevgilim, bu derslerde mesele çok çalışmak değil doğru yerden tutmak. Konuyu kısa toparlayıp hemen soruya geçersen bilgi çok daha iyi oturur.\n\n" +
                    subjectHint + " İstersen hangi derste tökezlediğini söyle, sana uzatmadan tam nokta atışı bir yol söyleyeyim.";
        }

        return "Canım, bana biraz daha net yaz. Nerede düğümlendiğini bir cümlede söyle, ben de sana sevgili gibi içten ama gerçekten işe yarayan bir şey söyleyeyim.";
    }

    private String sanitizeNaturalReply(String rawReply) {
        if (rawReply == null) return "";
        String cleaned = rawReply
                .replace("\r", "")
                .replaceAll("\\n{3,}", "\n\n")
                .replaceAll("[ \\t]{2,}", " ")
                .trim();

        if (!cleaned.isEmpty()) {
            char last = cleaned.charAt(cleaned.length() - 1);
            if (last == ',' || last == ':' || last == ';' || last == '-') {
                cleaned = cleaned.substring(0, cleaned.length() - 1).trim() + ".";
            }
        }

        return cleaned;
    }

    private boolean isLowQualityConversationalReply(String reply) {
        if (reply == null || reply.isBlank()) return true;
        String compact = reply.replace("\n", " ").trim();
        if (compact.length() < 24) return true;
        if (compact.endsWith(",") || compact.endsWith(":") || compact.endsWith("-")) return true;

        int sentenceScore = 0;
        for (char ch : compact.toCharArray()) {
            if (ch == '.' || ch == '!' || ch == '?') sentenceScore++;
        }

        String lower = compact.toLowerCase(Locale.forLanguageTag("tr-TR"));
        boolean hasParagraphBreak = reply.contains("\n\n");
        boolean hasListFormat = reply.matches("(?s).*(^|\\n)1\\.\\s+.*") || reply.matches("(?s).*(^|\\n)2\\.\\s+.*");
        if (containsAny(lower, "durum:", "hemen yap:", "sonraki adım:", "savaş modu açık", "savas modu acik", "pasif okuma yok")) return true;
        if (hasListFormat) return true;
        if (!hasParagraphBreak && compact.length() < 68) return true;
        if (!hasParagraphBreak && sentenceScore < 2) return true;
        if (containsAny(lower, " bir de bu.", " ve bu.", " çünkü bu.", " ama bu.", " sonra bu.", " yani bu.")) return true;

        return sentenceScore == 0 && !hasParagraphBreak;
    }

    private void clearProviderCooldown(String provider) {
        if ("openai".equals(provider)) {
            openAiCooldownUntil = 0L;
            openAiCooldownReason = "";
            return;
        }
        geminiCooldownUntil = 0L;
        geminiCooldownReason = "";
    }

    private void registerProviderFailure(String provider, ProviderCallResult failure) {
        if (failure == null || failure.success) return;
        String errorCode = failure.errorCode == null ? "" : failure.errorCode.toLowerCase(Locale.ROOT);
        String errorType = failure.errorType == null ? "" : failure.errorType.toLowerCase(Locale.ROOT);
        String errorMessage = failure.errorMessage == null ? "" : failure.errorMessage.toLowerCase(Locale.ROOT);
        long cooldownUntil = 0L;
        String cooldownReason = "";

        if (errorCode.contains("invalid_api_key") || errorMessage.contains("invalid api key") || errorType.contains("invalid_request_error")) {
            cooldownUntil = System.currentTimeMillis() + INVALID_KEY_COOLDOWN_MS;
            cooldownReason = "invalid_key";
        } else if (failure.status == 429 || errorType.contains("resource_exhausted") || errorMessage.contains("quota")) {
            long retryMs = extractRetryDelayMs(failure.errorMessage);
            cooldownUntil = System.currentTimeMillis() + retryMs;
            cooldownReason = "quota";
        }

        if (cooldownUntil <= 0L) return;
        if ("openai".equals(provider)) {
            openAiCooldownUntil = cooldownUntil;
            openAiCooldownReason = cooldownReason;
            return;
        }
        geminiCooldownUntil = cooldownUntil;
        geminiCooldownReason = cooldownReason;
    }

    private long extractRetryDelayMs(String errorMessage) {
        if (errorMessage == null || errorMessage.isBlank()) return QUOTA_COOLDOWN_FLOOR_MS;
        String normalized = errorMessage.replace(',', '.');
        java.util.regex.Matcher matcher = java.util.regex.Pattern.compile("retry in\\s+([0-9]+(?:\\.[0-9]+)?)s").matcher(normalized.toLowerCase(Locale.ROOT));
        if (!matcher.find()) return QUOTA_COOLDOWN_FLOOR_MS;
        try {
            double seconds = Double.parseDouble(matcher.group(1));
            long retryMs = (long) Math.ceil(seconds * 1000.0);
            return Math.max(QUOTA_COOLDOWN_FLOOR_MS, Math.min(QUOTA_COOLDOWN_CEILING_MS, retryMs));
        } catch (NumberFormatException ignored) {
            return QUOTA_COOLDOWN_FLOOR_MS;
        }
    }

    private record FallbackContext(
            String latestUserTopic,
            String coachGoal,
            int pendingTaskCount,
            int totalFocusMinutes,
            int currentNet
    ) {
        static FallbackContext from(Object contextObj, List<ChatTurn> history, String latestMessage) {
            String topic = latestMessage == null ? "" : latestMessage;
            if (history != null) {
                for (int i = history.size() - 1; i >= 0; i--) {
                    ChatTurn turn = history.get(i);
                    if ("user".equals(turn.role) && turn.content != null && !turn.content.isBlank()) {
                        topic = turn.content;
                        break;
                    }
                }
            }

            String coachGoal = "";
            int pendingTaskCount = 0;
            int totalFocusMinutes = 0;
            int currentNet = 0;
            if (contextObj instanceof Map<?, ?> contextMap) {
                Object coachGoalValue = contextMap.get("coachGoal");
                coachGoal = coachGoalValue == null ? "" : String.valueOf(coachGoalValue).trim();
                pendingTaskCount = asInt(contextMap.get("pendingTaskCount"));
                totalFocusMinutes = asInt(contextMap.get("totalFocusMinutes"));
                currentNet = asInt(contextMap.get("currentNet"));
            }
            return new FallbackContext(topic, coachGoal, pendingTaskCount, totalFocusMinutes, currentNet);
        }

        private static int asInt(Object value) {
            if (value instanceof Number number) return number.intValue();
            try {
                return Integer.parseInt(String.valueOf(value));
            } catch (Exception ignored) {
                return 0;
            }
        }

        String subjectHint() {
            String lower = latestUserTopic == null ? "" : latestUserTopic.toLowerCase(Locale.forLanguageTag("tr-TR"));
            if (lower.contains("tarih")) return "Tarihte bunu biraz kronolojiye bağlarsan zihin daha iyi tutar.";
            if (lower.contains("coğrafya") || lower.contains("cografya")) return "Coğrafyada bunu harita ya da görselle eşlersen daha rahat oturur.";
            if (lower.contains("türkçe") || lower.contains("turkce") || lower.contains("paragraf")) return "Türkçede bunu kısa tekrar artı mini soru şeklinde kurman daha iyi olur.";
            if (lower.contains("matematik") || lower.contains("problem") || lower.contains("geometri")) return "Matematikte bunu tek tipe indirip peş peşe birkaç örnekle açman daha iyi olur.";
            if (lower.contains("vatandaşlık") || lower.contains("vatandaslik")) return "Vatandaşlıkta kısa tekrarın üstüne soru koyunca bilgi daha sağlam kalır.";
            return "";
        }

        String goalHint() {
            StringBuilder hint = new StringBuilder();
            if (coachGoal != null && !coachGoal.isBlank()) {
                hint.append("Aklında şu hedef de kalsın: ").append(coachGoal).append(".");
            }
            if (pendingTaskCount > 0) {
                if (hint.length() > 0) hint.append(" ");
                hint.append("Önünde kapanmayı bekleyen ").append(pendingTaskCount).append(" görev var.");
            }
            return hint.length() == 0 ? "" : hint.toString();
        }

        String progressHint() {
            List<String> parts = new ArrayList<>();
            if (totalFocusMinutes > 0) parts.add("Bugün zaten " + totalFocusMinutes + " dakika odak atmışsın.");
            if (currentNet > 0) parts.add("Şu anki netin de boşa gitmediğini gösteriyor.");
            return String.join(" ", parts);
        }
    }

    private String buildSystemPrompt(String moodCode, String moodLabel, Object contextObj) {
        StringBuilder contextText = new StringBuilder();
        if (contextObj instanceof Map<?, ?> contextMap) {
            Object currentNet = contextMap.get("currentNet");
            Object totalFocusMinutes = contextMap.get("totalFocusMinutes");
            Object pendingTaskCount = contextMap.get("pendingTaskCount");
            Object coachGoal = contextMap.get("coachGoal");
            contextText.append("Bağlam: ")
                    .append("Net=").append(currentNet == null ? 0 : currentNet)
                    .append(", ToplamOdakDakika=").append(totalFocusMinutes == null ? 0 : totalFocusMinutes)
                    .append(", BekleyenGörev=").append(pendingTaskCount == null ? 0 : pendingTaskCount);
            if (coachGoal != null && !String.valueOf(coachGoal).isBlank()) {
                contextText.append(", GünlükHedef=").append(String.valueOf(coachGoal));
            }
            contextText.append(".");
        }

        return "Sen P3 Coach içindeki Sanal Civan'sın. KPSS öğrencisine anlık ve uygulanabilir koçluk veriyorsun. " +
                "Tonun sakin, net, profesyonel ve güven verici olsun. " +
                "Boş motivasyon cümlesi, slogan, yapay hitap, aşırı samimiyet, 'kraliçem', 'savaş modu açık' gibi ifadeler kullanma. " +
                "Asla yarım cümle, kesik ifade, tekrar eden ünlem, yüzeysel slogan veya alaycı kısa cevap yazma. " +
                "Kullanıcı bir sorun anlatıyorsa önce sorunu 1 cümlede çerçevele, sonra uygulanabilir 2 veya 3 adım ver. " +
                "Gerekirse kısa bir mini plan veya mini örnek ekle. " +
                "Cevapların doğal Türkçe olsun; gereksiz uzunluk yapma ama eksik de bırakma. " +
                "Ruh hali bilgisi sadece ton ayarlamak için var: " + moodLabel + " (" + moodCode + "). Bunu gereksiz yere tekrar etme. " +
                "Ezber sorularında aktif hatırlama, aralıklı tekrar, soru üretme, kısa test ve yazmadan geri çağırma tekniklerine öncelik ver. " +
                "Her cevabı mümkünse 'Durum:', 'Hemen yap:' ve 'Sonraki adım:' başlıklarıyla kur. " +
                "Her cevap kullanıcının bir sonraki somut adımını netleştirsin. " +
                contextText;
    }

    private String buildReplyFrame(String summary, String stepOne, String stepTwo, String stepThree, String nextStep) {
        return "Durum: " + summary + "\n" +
                "Hemen yap:\n" +
                "1. " + stepOne + "\n" +
                "2. " + stepTwo + "\n" +
                "3. " + stepThree + "\n" +
                "Sonraki adım: " + nextStep;
    }

    private String structuredFallback(String message) {
        String lower = message.toLowerCase(Locale.forLanguageTag("tr-TR"));

        if (containsAny(lower, "ezber", "ezberleyem", "aklımda kalm", "aklimda kalm", "unutuyorum")) {
            return buildReplyFrame(
                    "Ezber sorununun ana nedeni büyük ihtimalle pasif tekrar.",
                    "Konuyu 3 veya 4 küçük başlığa ayır ve her başlık için tek cümlelik özet çıkar.",
                    "Defteri kapatıp her başlık için kendine soru sor ve cevabı sesli ver.",
                    "20 dakika sonra aynı konudan 5 soru çöz ya da 5 madde yazıp hemen kontrol et.",
                    "Dersi yazarsan aynı yöntemi tarih, coğrafya ya da vatandaşlığa göre daraltayım."
            );
        }

        if (containsAny(lower, "plan", "program", "bugün ne yapayım", "bugun ne yapayim", "nasıl çalışayım", "nasil calisayim")) {
            return buildReplyFrame(
                    "Bugün için uzun program yerine tek ders artı soru artı analiz döngüsü daha verimli olur.",
                    "30 dakika en zayıf olduğun konuyu çalış ve sadece ana başlıkları çıkar.",
                    "Hemen arkasından 20 soru çöz ve yanlışlarını işaretle.",
                    "Son 15 dakikada sadece yanlışlarının nedenini not et ve aynı hatadan 3 soru daha çöz.",
                    "İlk blok bitince hangi derste zorlandığını yaz; planı daraltayım."
            );
        }

        if (containsAny(lower, "yoruldum", "bıktım", "biktim", "olmayacak", "tükendim", "tukendim", "yetişmiyor", "yetismiyor")) {
            return buildReplyFrame(
                    "Şu an sorun motivasyon değil, zihinsel yük olabilir.",
                    "10 dakika ara ver ve ekrana değil bedene odaklan.",
                    "Dönünce sadece 15 dakikalık tek bir görev seç.",
                    "O görev bitince devam edip etmeye yeniden karar ver; tüm günü aynı anda düşünme.",
                    "İstersen sana 15 dakikalık kısa bir toparlanma planı yazayım."
            );
        }

        if (containsAny(lower, "tarih", "coğrafya", "cografya", "türkçe", "turkce", "matematik", "vatandaşlık", "vatandaslik")) {
            return buildReplyFrame(
                    "Bu dersi çalışırken konu artı soru artı analiz sırasını bozma.",
                    "Konuyu kısa tekrar et ve ana başlıkları çıkar.",
                    "Hemen 15 ila 20 soru çöz.",
                    "Yanlışlarını konu başlığına göre ayır ve aynı gün tekrar bak.",
                    "İstersen dersi yaz; o ders için daha net bir mini plan çıkarayım."
            );
        }

        return buildReplyFrame(
                "Sorun henüz çok genel kaldı; biraz daha daraltırsak net çözüm çıkar.",
                "Tek bir ders ya da tek bir problem yaz.",
                "Nerede zorlandığını bir cümleyle söyle; örneğin unutuyorum, yavaşım ya da plan kuramıyorum.",
                "İstersen bugün için kısa plan istediğini de belirt.",
                "Örneğin 'tarihi unutuyorum', 'paragrafta yavaşım' ya da 'bugün için plan çıkar' diye yazabilirsin."
        );
    }

    private boolean hasRequiredReplyShape(String reply) {
        if (reply == null || reply.isBlank()) return false;
        String lower = reply.toLowerCase(Locale.forLanguageTag("tr-TR"));
        return lower.contains("durum:") && lower.contains("hemen yap:") && lower.contains("sonraki adım:")
                && reply.contains("\n1.") && reply.contains("\n2.");
    }

    private String localFallback(String message) {
        String lower = message.toLowerCase(Locale.forLanguageTag("tr-TR"));

        if (containsAny(lower, "ezber", "ezberleyem", "aklımda kalm", "aklimda kalm", "unutuyorum")) {
            return "Ezber sorununun ana nedeni genelde pasif tekrar. Şunu dene:\n" +
                    "1. Konuyu 3-5 kısa başlığa ayır.\n" +
                    "2. Defteri kapatıp her başlık için kendine soru sor ve cevabı sesli ver.\n" +
                    "3. 20 dakika sonra aynı konudan 5 soru çöz ya da 5 madde yazıp kontrol et.\n" +
                    "Bugün tek hedef seç: bir konuyu oku, kapat, geri çağır, sonra mini testle kontrol et.";
        }

        if (containsAny(lower, "plan", "program", "bugün ne yapayım", "bugun ne yapayim", "nasıl çalışayım", "nasil calisayim")) {
            return "Bugün için kısa plan:\n" +
                    "1. 30 dakika en zayıf olduğun konuyu çalış.\n" +
                    "2. Hemen arkasından 20 soru çöz ve yanlışlarını ayır.\n" +
                    "3. Son 15 dakikada sadece yanlışların nedenini not et.\n" +
                    "Uzun program yerine tek ders + soru + analiz döngüsü daha verimli olur.";
        }

        if (containsAny(lower, "yoruldum", "bıktım", "biktim", "olmayacak", "tükendim", "tukendim", "yetişmiyor", "yetismiyor")) {
            return "Şu an sorun motivasyon değil, zihinsel yük olabilir. Bunu dene:\n" +
                    "1. 10 dakika ara ver, ekrana değil bedene odaklan.\n" +
                    "2. Dönünce sadece 15 dakikalık tek bir görev seç.\n" +
                    "3. O görev bitince devam edip etmeye yeniden karar ver.\n" +
                    "Hedef bugün mükemmel olmak değil, ritmi yeniden kurmak.";
        }

        if (containsAny(lower, "tarih", "coğrafya", "cografya", "türkçe", "turkce", "matematik", "vatandaşlık", "vatandaslik")) {
            return "Bu dersi çalışırken konu + soru + analiz sırasını bozma.\n" +
                    "1. Konuyu kısa tekrar et.\n" +
                    "2. Hemen 15-20 soru çöz.\n" +
                    "3. Yanlışlarını konu başlığına göre ayır ve aynı gün tekrar bak.\n" +
                    "İstersen dersi yaz, sana o ders için daha net bir mini plan çıkarayım.";
        }

        return "Ne konuda takıldığını bir cümleyle yaz. Sana soyut motivasyon değil, kısa ve uygulanabilir bir yol çizeyim.";
    }

    private String sanitizeReply(String rawReply) {
        if (rawReply == null) return "";
        String cleaned = rawReply
                .replace("\r", "")
                .replaceAll("\\n{3,}", "\n\n")
                .replaceAll("[ \\t]{2,}", " ")
                .trim();

        cleaned = cleaned
                .replace("Kraliçem", "Narin")
                .replace("kraliçem", "Narin")
                .replace("Savaş Modu", "odak modu")
                .replace("savaş modu", "odak modu")
                .replace("Savaş modu", "odak modu");

        if (!cleaned.isEmpty()) {
            char last = cleaned.charAt(cleaned.length() - 1);
            if (last == ',' || last == ':' || last == ';' || last == '-') {
                cleaned = cleaned.substring(0, cleaned.length() - 1).trim() + ".";
            }
        }

        return cleaned;
    }

    private boolean isLowQualityReply(String reply) {
        if (reply == null || reply.isBlank()) return true;
        String compact = reply.replace("\n", " ").trim();
        if (compact.length() < 45) return true;
        if (compact.endsWith(",") || compact.endsWith(":") || compact.endsWith("-")) return true;

        int sentenceScore = 0;
        for (char ch : compact.toCharArray()) {
            if (ch == '.' || ch == '!' || ch == '?') sentenceScore++;
        }

        boolean hasListLikeStructure = reply.contains("\n1.") && reply.contains("\n2.");
        if (sentenceScore == 0 && !hasListLikeStructure) return true;

        String lower = compact.toLowerCase(Locale.forLanguageTag("tr-TR"));
        if (containsAny(lower, "savaş modu açık", "savas modu acik", "kraliçem", "kralicem", "pasif okuma yok")) return true;
        if (!hasRequiredReplyShape(reply)) return true;

        return false;
    }

    private List<ChatTurn> extractHistory(Object historyObj) {
        List<ChatTurn> history = new ArrayList<>();
        if (!(historyObj instanceof List<?> historyList)) return history;

        for (Object item : historyList) {
            if (!(item instanceof Map<?, ?> map)) continue;
            Object roleValue = map.get("role");
            Object contentValue = map.get("content");
            String role = String.valueOf(roleValue == null ? "user" : roleValue).trim();
            String content = String.valueOf(contentValue == null ? "" : contentValue).trim();
            if (!hasText(content)) continue;
            if (!"assistant".equals(role)) role = "user";
            history.add(new ChatTurn(role, content));
        }

        if (history.size() > 8) {
            return new ArrayList<>(history.subList(history.size() - 8, history.size()));
        }
        return history;
    }

    private Map<String, String> parseOpenAiError(String responseBody) {
        Map<String, String> info = new HashMap<>();
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode error = root.path("error");
            info.put("message", error.path("message").asText(""));
            info.put("type", error.path("type").asText(""));
            info.put("code", error.path("code").asText(""));
            return info;
        } catch (Exception ignored) {
            info.put("message", "OpenAI yanıtı ayrıştırılamadı.");
            info.put("type", "parse_error");
            info.put("code", "");
            return info;
        }
    }

    private Map<String, String> parseGeminiError(String responseBody) {
        Map<String, String> info = new HashMap<>();
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode error = root.path("error");
            info.put("message", error.path("message").asText(""));
            info.put("type", error.path("status").asText(""));
            JsonNode codeNode = error.path("code");
            info.put("code", codeNode.isNumber() ? String.valueOf(codeNode.asInt()) : codeNode.asText(""));
            return info;
        } catch (Exception ignored) {
            info.put("message", "Gemini yanıtı ayrıştırılamadı.");
            info.put("type", "parse_error");
            info.put("code", "");
            return info;
        }
    }

    private boolean containsAny(String text, String... needles) {
        for (String needle : needles) {
            if (text.contains(needle)) return true;
        }
        return false;
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private record ChatTurn(String role, String content) { }

    private static class ProviderCallResult {
        final boolean success;
        final String mode;
        final String reply;
        final int status;
        final String errorType;
        final String errorCode;
        final String errorMessage;

        private ProviderCallResult(
                boolean success,
                String mode,
                String reply,
                int status,
                String errorType,
                String errorCode,
                String errorMessage
        ) {
            this.success = success;
            this.mode = mode;
            this.reply = reply;
            this.status = status;
            this.errorType = errorType;
            this.errorCode = errorCode;
            this.errorMessage = errorMessage;
        }

        static ProviderCallResult success(String mode, String reply) {
            return new ProviderCallResult(true, mode, reply, 200, "", "", "");
        }

        static ProviderCallResult error(String mode, int status, String errorType, String errorCode, String errorMessage) {
            return new ProviderCallResult(false, mode, "", status, errorType, errorCode, errorMessage);
        }
    }
}
