# P3 Coach (Frontend + Backend)

KPSS P3 hazırlığı için odak, görev, analiz, koç paneli ve Sanal Civan içeren web uygulaması.

## Önemli Gereksinimler
- Java 17+
- Maven (veya projedeki `mvnw.cmd`)
- Python 3 (frontend için basit HTTP sunucusu)

## Hızlı Başlatma

İlk kez bu makinede çalıştırıyorsan:

```powershell
.\setup-env.ps1
```

### 1) Tek komutla (önerilen)
Kök klasörde:

```powershell
.\run-dev.ps1
```

Bu komut:
- Backend'i yeni bir PowerShell penceresinde başlatır.
- Frontend'i mevcut terminalde `http://localhost:4173` üzerinde açar.

### 2) Ayrı ayrı başlatma

Frontend:

```powershell
.\run-frontend.ps1
```

Backend:

```powershell
.\backend\run-backend.ps1
```

## Backend Yapılandırma
Dosya: `backend/src/main/resources/application.properties`

- `coach.password`: Koç paneli şifresi
- `openai.api.key`: OpenAI API anahtarı
- `openai.model`: Varsayılan model (`gpt-4.1-mini`)
- `google.api.key`: Google Gemini API anahtarı
- `google.model`: Varsayılan model (`gemini-2.5-flash`)

`OPENAI_API_KEY` ortam değişkeni tanımlamak için:

```powershell
setx OPENAI_API_KEY "senin_api_anahtarin"
```

`GOOGLE_API_KEY` ortam değişkeni tanımlamak için:

```powershell
setx GOOGLE_API_KEY "senin_google_api_anahtarin"
```

Yeni terminal açtıktan sonra backend'i tekrar başlat.

## Doğrulama Komutları

```powershell
java -version
.\backend\mvnw.cmd -v
```

## Notlar
- Koç girişi backend kapalıysa yerel yedek şifre ile devam edebilir.
- Sanal Civan backend açıkken önce OpenAI, başarısızsa Gemini ile dener; ikisi de yoksa fallback cevap verir.
- Ambiyans video/ses dosyaları artık yerel `assets` klasöründen yüklenir; dış kaynak kopmalarından etkilenmez.
