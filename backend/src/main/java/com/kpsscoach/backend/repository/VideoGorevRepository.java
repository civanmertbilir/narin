package com.kpsscoach.backend.repository;

import com.kpsscoach.backend.model.VideoGorev;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VideoGorevRepository extends JpaRepository<VideoGorev, Long> {
    List<VideoGorev> findAllByOrderByAtanmaTarihiDesc();
}
