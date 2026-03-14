package com.kpsscoach.backend.controller;

import com.kpsscoach.backend.model.VideoGorev;
import com.kpsscoach.backend.repository.VideoGorevRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/video-gorev")
public class VideoGorevController {

    @Autowired
    private VideoGorevRepository repository;

    @GetMapping("/liste")
    public ResponseEntity<List<VideoGorev>> listele() {
        return ResponseEntity.ok(repository.findAllByOrderByAtanmaTarihiDesc());
    }

    @PostMapping("/ekle")
    public ResponseEntity<VideoGorev> ekle(@RequestBody VideoGorev gorev) {
        VideoGorev saved = repository.save(gorev);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/izlendi")
    public ResponseEntity<VideoGorev> izlendi(@PathVariable Long id) {
        return repository.findById(id).map(gorev -> {
            gorev.setIzlendi(true);
            gorev.setIzlenmeTarihi(LocalDateTime.now());
            return ResponseEntity.ok(repository.save(gorev));
        }).orElse(ResponseEntity.notFound().build());
    }
}
