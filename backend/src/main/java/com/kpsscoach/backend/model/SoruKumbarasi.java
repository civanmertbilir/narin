package com.kpsscoach.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "soru_kumbarasi")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SoruKumbarasi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String text;

    private String difficulty;
    private String branch;
    private String source;

    @Column(columnDefinition = "CLOB")
    private String imageBase64;

    private String durum; // TODO or DONE

    private LocalDateTime olusturmaTarihi;

    @PrePersist
    public void prePersist() {
        if (olusturmaTarihi == null) olusturmaTarihi = LocalDateTime.now();
        if (durum == null) durum = "TODO";
    }
}
