# 16 — İçerik Hattı

## 1. Kesitler

| Adım                | Kim                             | Ne                                                                                                                                                                                                                |
| ------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 İndir             | **Kaan**                        | LiveATC [arşiv sayfasından](https://www.liveatc.net/archive.php) seçilen havalimanı/pozisyon/saat için 30 dk'lık MP3'ü indirir, `content-work/raw/<ICAO>/` içine koyar. Arşiv 7 gün tutulur; haftada bir yapılır. |
| 2 Aday bul          | audio-engineer                  | `scripts/audio/transcribe.py --raw` ile ham dosyanın tamamına hızlı taslak transkript (zaman damgalı). Konuşma yoğun 20 sn–3 dk bölümleri listeler.                                                               |
| 3 Kesme listesi     | audio-engineer + content-writer | `content-work/cutlists/<dosya>.csv`: `raw,airport,position,recordedAt,clipId,start,end,phase,difficulty,note` (süreler saniye; not alanında tırnak kullanılmaz)                                                                                                                                            |
| 4 Kes               | audio-engineer                  | `npm run audio:cut -- <cutlist>` → `public/audio/<ICAO>/<id>.mp3` (mono 22,05 kHz 32 kbps, loudnorm)                                                                                                              |
| 5 Taslak transkript | audio-engineer                  | `faster-whisper` (`medium.en` veya `large-v3`, `initial_prompt` havacılık kelimeleri) → `lines[]` taslağı, `transcriptStatus: draft`                                                                              |
| 6 Düzenle           | content-writer                  | Konuşmacı (ATC/PILOT), satır bölme, `readbackItems`, `details`, sorular, notlar (TR/EN) → `reviewed`                                                                                                              |
| 7 Kontrol           | fact-checker                    | Readback öğeleri ve frazeoloji notları kaynakla uyumlu mu                                                                                                                                                         |
| 8 Onay              | **Kaan**                        | Clip Library'de dinler, transkripti düzeltir/onaylar → değişiklik dosyası → `approved`                                                                                                                            |

Kurallar:

- Whisper callsign ve sayılarda hata yapar; Kaan onayı olmadan transkript kullanılmaz.
- Duyulmayan kısım `[unreadable]` yazılır; tahmin yazılmaz.
- Ham dosyalar repoya girmez.

## 1a. Sentetik kesitler (AK-13)

- Metin: `content-work/synthetic/scripts.json` (kesit başına 6 satır; ATC ve PILOT). Frazeoloji `data/sources.json` kaynağına bağlanır; pist, frekans ve callsign değerleri örnektir.
- Ses: `npm run voice:generate` ElevenLabs ile önceden üretir; ses seçimi `scripts/voice/voices.json` içinde bölgeye göre yapılır. Önbellek `content-work/synthetic/tts/` (git dışı) aynı satırı ikinci kez ücretlendirmez.
- Uygulama çalışırken dış istek yapılmaz.

## 2. Senaryolar

content-writer onaylı kesitlerden zincir kurar; aynı callsign'ı birden fazla pozisyonda bulursa `synthetic: false`.

## 3. Kartlar ve vakalar

researcher kaynak paketi → content-writer kendi cümleleriyle yazar → fact-checker → Kaan her 20 öğede 5 örnek onaylar.

## 4. Örnekleme

Kaan'a her 10 kesitte 3 örnek, her 20 kartta 5 örnek gösterilir (`templates/onay-istegi.md`).
