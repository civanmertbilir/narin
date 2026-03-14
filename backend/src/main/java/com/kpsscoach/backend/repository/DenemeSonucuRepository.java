package com.kpsscoach.backend.repository;

import com.kpsscoach.backend.model.DenemeSonucu;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DenemeSonucuRepository extends JpaRepository<DenemeSonucu, Long> {
    List<DenemeSonucu> findAllByOrderByTarihDateDesc();
}
