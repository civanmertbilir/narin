package com.kpsscoach.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "deneme_sonucu")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DenemeSonucu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private double turkce;
    private double mat;
    private double tarih;
    private double cog;
    private double vat;
    private double total;

    private LocalDate tarihDate;

    @PrePersist
    public void prePersist() {
        if (tarihDate == null) tarihDate = LocalDate.now();
        total = turkce + mat + tarih + cog + vat;
    }
}
