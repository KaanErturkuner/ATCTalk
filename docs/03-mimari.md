# 03 — Mimari

## 1. Teknoloji

| Konu                           | Seçim                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------ |
| Uygulama                       | Vite + React + TypeScript (strict), hash yönlendirme (`#/frequency`)           |
| Şema                           | Zod; tipler şemalardan türetilir                                               |
| Test                           | Vitest (birim), Playwright (E2E)                                               |
| Ses çalma                      | HTML5 `<audio>` + Web Audio API (hız 0,75x/1x/1,25x, 5 sn geri, A-B döngü)     |
| Ses kaydı                      | `MediaRecorder` (sesli readback)                                               |
| Konuşma tanıma (tarayıcı)      | Whisper, `@huggingface/transformers` ile tarayıcıda, Web Worker içinde (AK-05) |
| Taslak transkript (bilgisayar) | `faster-whisper` (Python), Kaan'ın bilgisayarında                              |
| Kesme                          | `ffmpeg`                                                                       |
| İlerleme                       | IndexedDB (`idb` paketi), JSON dışa/içe aktarım                                |
| Konuşma sesi (Mayday Files)    | Web Speech API `speechSynthesis`                                               |
| Barındırma                     | Cloudflare Pages, özel GitHub reposundan otomatik yayın                        |
| Erişim                         | Cloudflare Access, yalnızca Kaan'ın e-postası, tek kullanımlık kod             |

Sunucu kodu, analitik, takip kodu, dış font yok. Tek dış istek: Whisper modelinin ilk indirmesi (AK-05).

## 2. Klasör yapısı

```
atc-talk/
├── CLAUDE.md
├── .claude/agents/
├── docs/
├── data/
│   ├── clips.json          kesitler
│   ├── scenarios.json      tam uçuş senaryoları
│   ├── cases.json          Mayday Files
│   ├── phraseology.json    kartlar
│   ├── airports.json       havalimanı, bölge, frazeoloji tipi
│   ├── callsigns.json      havayolu telsiz adları (Turkish, Speedbird…)
│   ├── sources.json        kaynaklar
│   └── ui/tr.json, en.json
├── public/audio/<ICAO>/<clip-id>.mp3
├── content-work/            (raw/ git dışında)
│   ├── raw/                 LiveATC'den indirilen 30 dk'lık dosyalar — .gitignore
│   ├── cutlists/            kesme listeleri (CSV)
│   ├── research/
│   └── tasks/
├── scripts/
│   ├── audio/cut.ts         cutlist → ffmpeg
│   ├── audio/transcribe.py  faster-whisper → taslak satırlar
│   ├── validate-content.ts
│   └── content-report.ts
├── src/
│   ├── schemas/  lib/  speech/  storage/  features/<modül>/  ui/
└── tests/
```

## 3. Ses biçimi

- Kesit: 20 sn – 3 dk, mono, 22,05 kHz, 32 kbps MP3, `loudnorm` ile normalleştirilmiş. ≈ 0,24 MB/dk.
- Cloudflare Pages dosya başına 25 MiB ve site başına 20.000 dosya sınırı; GitHub 100 MiB üstünü reddeder, repo 1 GB altında kalmalı. 1.000 kesit ≈ 500 MB'tan az.
- Ham dosyalar (`content-work/raw/`) asla commit edilmez.

## 4. Konuşma tanıma ve puanlama (`src/speech/`)

1. `MediaRecorder` ile kayıt → 16 kHz mono PCM'e çevir.
2. Web Worker'da Whisper (`*.en` modeli) → ham metin.
3. `normalize.ts`: küçük harf, noktalama sil, ICAO sayı kelimeleri → rakam (`niner`→9, `tree`→3, `fife`→5, `decimal`/`point`→`.`), `flight level one two zero`→`FL120`, `runway three six right`→`RWY36R`, havayolu çağrı adları (Turkish, Speedbird, Delta…) `data/callsigns.json` ile.
4. `readbackScore.ts`: talimatın `readbackItems` listesindeki her öğe normalleştirilmiş metinde var mı → öğe bazında ✓/✗, toplam puan, eksik öğeler. Sıra önemsiz.
5. Kaan puanı elle değiştirebilir; değiştirdiği kayıtlar puanlama testine örnek olur.

Whisper başarısız olursa (model indirilemedi, mikrofon izni yok) yazılı readback'e düşülür; ekran nedenini söyler.

## 5. İlerleme ve depolama

- IndexedDB veritabanı `atc-talk`, `schemaVersion` + göçler.
- Mağazalar: `cards` (Leitner kutuları), `attempts` (her deneme), `settings`, `recordings` (son 50 sesli readback, isteğe bağlı silinir).
- Yedek: tek JSON dosyası dışa aktar; içe aktarırken Zod ile doğrula, önizleme göster, geçersizse hiçbir şeye dokunma.

## 6. Erişim

Cloudflare Access, Pages projesinin tüm adreslerini korur (üretim + önizleme). Kurulum ve test `19-yayin-ve-erisim.md`'de. JavaScript ile şifre ekranı **yapılmaz**; koruma yalnızca Access'tir.

## 7. i18n

`data/ui/tr.json` ve `en.json`; eksik anahtar derlemeyi durdurur. Telsiz metni çevrilmez.
