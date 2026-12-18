# 16 — İçerik Hattı (sentetik ses)

## 1. Sentetik kesitler

| Adım | Kim | Ne |
|---|---|---|
| 1 Metin | content-writer | `content-work/synthetic/scripts.json`: kesit başına satırlar (ATC ve PILOT), `readbackItems`, `details`, notlar (TR/EN). Frazeoloji `data/sources.json` kaynağına bağlanır. |
| 2 Ses | PLT / SES | `npm run voice:generate`: ElevenLabs ile satır satır önceden üretir, ffmpeg ile birleştirir, `public/audio/<ICAO>/<id>.mp3` ve `data/clips.json` yazar. Ses seçimi `scripts/voice/voices.json` içinde bölgeye göre. |
| 3 Kontrol | fact-checker | Readback öğeleri ve frazeoloji kaynakla uyumlu mu. |
| 4 Onay | **Kaan** | Kesit kütüphanesinde dinler, transkripti onaylar → değişiklik dosyası → `approved`. |

Kurallar:

- Her kesit "Sentetik, eğitim amaçlı" olarak etiketlenir; gerçek kayıt gibi sunulmaz.
- Pist, frekans ve callsign değerleri örnektir; `notes` alanında belirtilir.
- Önbellek `content-work/synthetic/tts/` (git dışı) aynı satırı ikinci kez ücretlendirmez.
- Uygulama çalışırken dış istek yapılmaz; ses önceden üretilip repoda tutulur.

## 2. Senaryolar

content-writer onaylı kesitlerden zincir kurar; senaryo adımları kesit ve satır referansı kullanır, ek ses üretilmez.

## 3. Kartlar ve vakalar

researcher kaynak paketi → content-writer kendi cümleleriyle yazar → fact-checker → Kaan her 20 öğede 5 örnek onaylar.

## 4. Örnekleme

Kaan'a her 10 kesitte 3 örnek, her 20 kartta 5 örnek gösterilir (`templates/onay-istegi.md`).
