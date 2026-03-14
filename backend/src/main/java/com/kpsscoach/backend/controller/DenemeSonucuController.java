package com.kpsscoach.backend.controller;

import com.kpsscoach.backend.model.DenemeSonucu;
import com.kpsscoach.backend.repository.DenemeSonucuRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/deneme")
public class DenemeSonucuController {

    @Autowired
    private DenemeSonucuRepository repository;

    @GetMapping("/liste")
    public ResponseEntity<List<DenemeSonucu>> listele() {
        return ResponseEntity.ok(repository.findAllByOrderByTarihDateDesc());
    }

    @PostMapping("/ekle")
    public ResponseEntity<DenemeSonucu> ekle(@RequestBody DenemeSonucu sonuc) {
        sonuc.setTotal(sonuc.getTurkce() + sonuc.getMat() + sonuc.getTarih() + sonuc.getCog() + sonuc.getVat());
        DenemeSonucu saved = repository.save(sonuc);
        return ResponseEntity.ok(saved);
    }
}
