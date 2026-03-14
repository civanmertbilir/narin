package com.kpsscoach.backend.controller;

import com.kpsscoach.backend.model.KocAyarlari;
import com.kpsscoach.backend.model.DenemeSonucu;
import com.kpsscoach.backend.model.SoruKumbarasi;
import com.kpsscoach.backend.model.VideoGorev;
import com.kpsscoach.backend.repository.KocAyarlariRepository;
import com.kpsscoach.backend.repository.DenemeSonucuRepository;
import com.kpsscoach.backend.repository.SoruKumbarasiRepository;
import com.kpsscoach.backend.repository.VideoGorevRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/koc")
public class KocController {

    @Value("${coach.password:1234}")
    private String coachPassword;
    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCK_MINUTES = 5;
    private final Map<String, Integer> failedAttempts = new ConcurrentHashMap<>();
    private final Map<String, LocalDateTime> blockedUntil = new ConcurrentHashMap<>();

    @Autowired
    private KocAyarlariRepository kocRepo;
    @Autowired
    private DenemeSonucuRepository denemeRepo;
    @Autowired
    private SoruKumbarasiRepository kumbaraRepo;
    @Autowired
    private VideoGorevRepository videoRepo;

    @GetMapping("/hedef")
    public ResponseEntity<Map<String, String>> hedefGetir() {
        Map<String, String> result = new HashMap<>();
        List<KocAyarlari> ayarlar = kocRepo.findAll();
        if (!ayarlar.isEmpty()) {
            result.put("hedef", ayarlar.get(ayarlar.size() - 1).getGunlukHedef());
        } else {
            result.put("hedef", "Bugün Türkçe'den 2 dilbilgisi denemesi bitirilecek! Sakın aksatma.");
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body, HttpServletRequest request) {
        String incoming = body.getOrDefault("password", "");
        String clientKey = request.getRemoteAddr();
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> result = new HashMap<>();

        LocalDateTime blockedTime = blockedUntil.get(clientKey);
        if (blockedTime != null && blockedTime.isAfter(now)) {
            result.put("ok", false);
            result.put("reason", "blocked");
            result.put("blockedUntil", blockedTime.toString());
            return ResponseEntity.ok(result);
        }

        boolean success = coachPassword.equals(incoming);
        if (success) {
            failedAttempts.remove(clientKey);
            blockedUntil.remove(clientKey);
            result.put("ok", true);
            return ResponseEntity.ok(result);
        }

        int nextFailCount = failedAttempts.getOrDefault(clientKey, 0) + 1;
        failedAttempts.put(clientKey, nextFailCount);
        if (nextFailCount >= MAX_FAILED_ATTEMPTS) {
            LocalDateTime lockUntil = now.plusMinutes(LOCK_MINUTES);
            blockedUntil.put(clientKey, lockUntil);
            failedAttempts.remove(clientKey);
            result.put("ok", false);
            result.put("reason", "blocked");
            result.put("blockedUntil", lockUntil.toString());
            return ResponseEntity.ok(result);
        }

        result.put("ok", false);
        result.put("reason", "invalid_password");
        return ResponseEntity.ok(result);
    }

    @PutMapping("/hedef")
    public ResponseEntity<Map<String, String>> hedefGuncelle(@RequestBody Map<String, String> body) {
        KocAyarlari ayar = new KocAyarlari();
        ayar.setGunlukHedef(body.get("hedef"));
        ayar.setGuncellenmeTarihi(LocalDateTime.now());
        kocRepo.save(ayar);
        Map<String, String> result = new HashMap<>();
        result.put("status", "ok");
        result.put("hedef", body.get("hedef"));
        return ResponseEntity.ok(result);
    }

    @GetMapping("/ozet")
    public ResponseEntity<Map<String, Object>> ozet() {
        Map<String, Object> result = new HashMap<>();
        List<DenemeSonucu> denemeler = denemeRepo.findAllByOrderByTarihDateDesc();
        List<SoruKumbarasi> sorular = kumbaraRepo.findAllByOrderByOlusturmaTarihiDesc();
        List<VideoGorev> videolar = videoRepo.findAllByOrderByAtanmaTarihiDesc();

        result.put("denemeler", denemeler);
        result.put("sorular", sorular);
        result.put("videolar", videolar);
        result.put("toplamDeneme", denemeler.size());
        result.put("toplamSoru", sorular.size());
        result.put("cozulenSoru", sorular.stream().filter(s -> "DONE".equals(s.getDurum())).count());
        result.put("izlenenVideo", videolar.stream().filter(VideoGorev::isIzlendi).count());

        if (!denemeler.isEmpty()) {
            double avg = denemeler.stream().mapToDouble(DenemeSonucu::getTotal).average().orElse(0);
            double max = denemeler.stream().mapToDouble(DenemeSonucu::getTotal).max().orElse(0);
            double min = denemeler.stream().mapToDouble(DenemeSonucu::getTotal).min().orElse(0);
            result.put("ortalamaNet", Math.round(avg * 10.0) / 10.0);
            result.put("enYuksekNet", Math.round(max * 10.0) / 10.0);
            result.put("enDusukNet", Math.round(min * 10.0) / 10.0);
        }

        return ResponseEntity.ok(result);
    }
}
