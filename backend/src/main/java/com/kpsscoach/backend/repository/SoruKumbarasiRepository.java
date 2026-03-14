package com.kpsscoach.backend.repository;

import com.kpsscoach.backend.model.SoruKumbarasi;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SoruKumbarasiRepository extends JpaRepository<SoruKumbarasi, Long> {
    List<SoruKumbarasi> findByDurumOrderByOlusturmaTarihiDesc(String durum);
    List<SoruKumbarasi> findAllByOrderByOlusturmaTarihiDesc();
}
