package com.kpsscoach.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "koc_ayarlari")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class KocAyarlari {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String gunlukHedef;

    private LocalDateTime guncellenmeTarihi;
}
