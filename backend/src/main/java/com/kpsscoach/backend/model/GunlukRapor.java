package com.kpsscoach.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;

/**
 * Bu sınıfın veritabanında bir "Tablo"ya karşılık geldiğini Spring Boot'a söyler.
 * Kısacası Spring, bu sınıfı görünce veritabanında "gunluk_rapor" adında bir tablo oluşturacaktır.
 * 
 * @Entity: JPA Entity anotasyonu
 * @Table: Veritabanındaki tablonun adını özel olarak belirlememizi sağlar.
 * @Data: Lombok kütüphanesinin en güçlü özelliğidir. Tümü için Getter ve Setter yazar.
 * @NoArgsConstructor: Parametresiz (boş) bir kurucu metod (Constructor) oluşturur.
 * @AllArgsConstructor: Tüm değişkenleri içeren dolu bir kurucu metod oluşturur.
 */
@Entity
@Table(name = "gunluk_rapor")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GunlukRapor {

    /**
     * @Id: Bu değişkenin veritabanı tablomuzdaki "Birincil Anahtar" (Primary Key) olduğunu belirtir.
     * @GeneratedValue: Bu ID değerinin veritabanı tarafından otomatik olarak üretilmesini sağlar.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Raporun atıldığı tarihi tutar.
    private LocalDate tarih;

    // Narin'in seçtiği güncel ruh halini tutar (Örn: "Mutlu 😀", "Stresli 😫").
    private String ruhHali;

    // Narin'in gününün nasıl geçtiğini anlattığı iç dökme mesajıdır.
    private String mesaj;

    // Civan'ın sisteme girip Narin'in mesajına vereceği cevaptır.
    // Başlangıçta Narin günlüğü atarken bu alan null (boş) kalacaktır.
    private String kocCevabi;
}
