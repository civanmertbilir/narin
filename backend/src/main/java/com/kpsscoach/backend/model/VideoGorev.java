package com.kpsscoach.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "video_gorev")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class VideoGorev {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String baslik;
    private String youtubeUrl;
    private String brans;

    private LocalDateTime atanmaTarihi;
    private boolean izlendi;
    private LocalDateTime izlenmeTarihi;

    @PrePersist
    public void prePersist() {
        if (atanmaTarihi == null) atanmaTarihi = LocalDateTime.now();
        izlendi = false;
    }
}
