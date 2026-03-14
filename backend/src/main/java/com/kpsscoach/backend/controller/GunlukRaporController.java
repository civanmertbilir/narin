package com.kpsscoach.backend.controller;

import com.kpsscoach.backend.model.GunlukRapor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/**
 * İnternet dünyasından, örneğin tarayıcıdan (Frontend) veya mobil uygulamadan gelen istekleri dinleyen "Kapıcı"dır.
 * Controller sayesinde /api/gunluk adresinden gelen istekleri karşılayacağız.
 * 
 * @RestController: Bu sınıfı bir kontrolcü yapar.
 * @RequestMapping: Bu kapının veya adres satırının tam olarak hangi yolla başladığını belirler.
 * @CrossOrigin: Şimdilik sorun yaşamamak için "CORS" denilen güvenlik duvarını tüm (*) isteklere açar.
 */
@RestController
@RequestMapping("/api/gunluk")
@CrossOrigin("*")
public class GunlukRaporController {

    // Gerçek bir senaryoda bu bilgileri veritabanından getiren bir "Service" ve "Repository" olur.
    // Şimdilik Narin'in gönderdiği günlükleri sadece RAM'de listelemek adına geçici bir liste oluşturuyoruz.
    // (Gerçek hayatta buraya @Autowired GunlukRaporRepository gelecek ve listeye veritabanı karar verecek.)
    private List<GunlukRapor> raporVeritabani = new ArrayList<>();

    /**
     * Ön yüzden veri "GELEN" (Gönderilen, Postalanan) veya kaydedilen isteklerde kullanılır.
     * Yolumuz "/api/gunluk/kaydet" olarak tamamlanır.
     * 
     * @PostMapping: Ön yüzden veri "GELEN" (Gönderilen, Postalanan) veya kaydedilen isteklerde kullanılır.
     * @RequestBody: Narin'in arayüzden gönderdiği JSON formatındaki mesajları veya emojileri okuyup objeye çeviren kanca.
     */
    @PostMapping("/kaydet")
    // ResponseEntity: İşlem başarılı mı başarısız mı (Örn: 200 OK, 404 Hata) dönebilmemizi sağlayan zengin Spring objesi.
    public ResponseEntity<String> yeniRaporKaydet(@RequestBody GunlukRapor yeniRapor) {
        
        // Yeni gelen günlüğe sistem tarafından otomatik -şimdilik- (örnek amaçlı) ID verelim
        yeniRapor.setId((long) (raporVeritabani.size() + 1));
        
        // Civan'ın cevabı Narin ilk attığında boştur.
        yeniRapor.setKocCevabi(null);

        // Narin'in raporunu geçici veri tabanımıza ekliyoruz.
        raporVeritabani.add(yeniRapor);

        // Arayüze "Tamamdır, başarılı bir şekilde aldım." (200 OK durumu) döner ve içindeki stringi yazar.
        return ResponseEntity.ok("Günlüğün başarıyla Civan'a iletildi Narin, hadi çalışmaya devam!");
    }

    /**
     * Civan panele girdiğinde günlüğün "LİSTELENMESİNİ, GÖRÜNTÜLENMESİNİ, GETİRİLMESİNİ" sağlayan metottur.
     * Yolumuz "/api/gunluk/liste" olarak tamamlanır.
     * 
     * @GetMapping: Veri getirme metodu.
     */
    @GetMapping("/liste")
    // Bu sefer başarılı bir dize text (String) yerine, listeyi <List<GunlukRapor>> geriye fırlatıyoruz.
    public ResponseEntity<List<GunlukRapor>> gunlukRaporlariListele() {

        // Sistem Civan'a, tüm Narin'in attığı günlük veri tabanını yansıtır.
        return ResponseEntity.ok(raporVeritabani);
    }
}
