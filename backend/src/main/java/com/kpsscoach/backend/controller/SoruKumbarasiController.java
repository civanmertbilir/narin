package com.kpsscoach.backend.controller;

import com.kpsscoach.backend.model.SoruKumbarasi;
import com.kpsscoach.backend.repository.SoruKumbarasiRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/kumbara")
public class SoruKumbarasiController {

    @Autowired
    private SoruKumbarasiRepository repository;

    @GetMapping("/liste")
    public ResponseEntity<Map<String, List<SoruKumbarasi>>> listele() {
        Map<String, List<SoruKumbarasi>> result = new HashMap<>();
        result.put("todo", repository.findByDurumOrderByOlusturmaTarihiDesc("TODO"));
        result.put("done", repository.findByDurumOrderByOlusturmaTarihiDesc("DONE"));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/ekle")
    public ResponseEntity<SoruKumbarasi> ekle(@RequestBody SoruKumbarasi soru) {
        SoruKumbarasi saved = repository.save(soru);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/cozuldu")
    public ResponseEntity<SoruKumbarasi> cozuldu(@PathVariable Long id) {
        return repository.findById(id).map(soru -> {
            soru.setDurum("DONE");
            return ResponseEntity.ok(repository.save(soru));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/geri")
    public ResponseEntity<SoruKumbarasi> geri(@PathVariable Long id) {
        return repository.findById(id).map(soru -> {
            soru.setDurum("TODO");
            return ResponseEntity.ok(repository.save(soru));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> sil(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
