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

## Vercel Dağıtımı

Canlı yayında Java backend çalışmaz; `api/` altındaki serverless fonksiyonlar devreye girer.

| Uç nokta | Dosya | Karşılığı |
| --- | --- | --- |
| `POST /api/ai/chat` | `api/ai/chat.js` | Sanal Civan (OpenAI, başarısızsa Gemini) |
| `POST /api/koc/login` | `api/koc/login.js` | Koç paneli girişi (5 denemede 5 dk kilit) |

Vercel proje ayarlarından tanımlanacak ortam değişkenleri:

| Değişken | Zorunlu | Varsayılan |
| --- | --- | --- |
| `COACH_PASSWORD` | **Evet** | `1234` |
| `OPENAI_API_KEY` | Hayır | — |
| `GOOGLE_API_KEY` | Hayır | — |
| `OPENAI_MODEL` | Hayır | `gpt-4.1-mini` |
| `GOOGLE_MODEL` | Hayır | `gemini-2.5-flash` |
| `P3_EXAM_TARGET_DATE` | Hayır | `2026-07-14` |
| `P3_TIME_ZONE` | Hayır | `Europe/Istanbul` |

`COACH_PASSWORD` mutlaka ayarlanmalı: tanımlanmazsa koç paneli herkese açık olan
varsayılan `1234` şifresini kabul eder.

En az bir AI anahtarı (`OPENAI_API_KEY` veya `GOOGLE_API_KEY`) tanımlıysa Sanal Civan
gerçek cevap üretir; ikisi de yoksa hazır yedek cevaplara düşer.

### Canlı yayındaki bilinen sınırlar
- `GET /api/koc/ozet` için serverless karşılığı yoktur (veritabanı yok). İstek 404 döner,
  arayüz koç istatistiklerini `localStorage`'dan gösterir.
- Giriş denemesi kilidi fonksiyon örneğinin belleğinde tutulur; örnek yenilendiğinde sıfırlanır.

## Doğrulama Komutları

```powershell
java -version
.\backend\mvnw.cmd -v
```

## Notlar
- Koç girişi backend kapalıysa yerel yedek şifre ile devam edebilir.
- Sanal Civan önce OpenAI, başarısızsa Gemini ile dener; ikisi de yoksa fallback cevap verir. Bu sıra hem Java backend'de hem Vercel fonksiyonunda aynıdır.
- Ambiyans video/ses dosyaları artık yerel `assets` klasöründen yüklenir; dış kaynak kopmalarından etkilenmez.
