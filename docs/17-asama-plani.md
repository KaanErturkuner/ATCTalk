# 17 — Aşama Planı (Aşama 0–8)

Sahibi: orkestratör. Her aşama sonunda Kaan onay verir; **onay gelmeden sonrakine geçilmez**.
Kısaltmalar: ORK orkestratör · ARŞ araştırmacı · SES ses mühendisi · YAZ içerik yazarı · DK doğruluk kontrolcüsü · PLT platform · FE frontend · TEST test.

## Genel bakış

| Aşama | Ad                                      | Ana çıktı                                                                     | Kaan'ın onayladığı                        |
| ----- | --------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------- |
| 0     | Kurulum ve erişim                       | İskelet, şemalar, CI, Cloudflare Pages + Access                               | Girişsiz tarayıcıda site ve MP3 açılmıyor |
| 1     | İçerik hattı + Clip Library             | Kesme/Whisper betikleri, oynatıcı, inceleme ekranı, havalimanı arşiv kontrolü | 10 kesit, en az 4 havalimanı              |
| 2     | Frequency, Dictation, Catch the Details | 3 modül, normalleştirme                                                       | 10 kesitle tam tur                        |
| 3     | Phraseology + yazılı Readback           | 60 kart, readback durdurma                                                    | Örnek kartlar, 10 readback                |
| 4     | Sesli readback puanlama                 | Whisper tarayıcıda, puanlama, 20 kayıtlık doğruluk testi                      | Doğruluk raporu (≥17/20)                  |
| 5     | Full Flight + Accent Sets               | 3 senaryo, bölge setleri                                                      | Bir senaryoyu baştan sona oynama          |
| 6     | Mayday Files                            | 5 vaka                                                                        | Vaka listesi ve her vaka                  |
| 7     | Logbook ve yedek                        | Pano, dışa/içe aktarım                                                        | Pano değerleri                            |
| 8     | Cila ve v1.0                            | Mobil test, erişilebilirlik, 60 kesit                                         | v1.0                                      |

## Aşama 0 — Kurulum ve erişim
Durum: **onaylandı (2026-12-18)**.

Önkoşul (Kaan): özel repo, Cloudflare hesabı, Pages'in GitHub uygulamasına repo erişimi.
Engelleyen kararlar: AK-01, AK-02, AK-03.

| Id    | Görev                                                            | Sahip | Bitti tanımı                                                                                    |
| ----- | ---------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------- |
| A0-01 | Açık kararları sor                                               | ORK   | `21` güncel                                                                                     |
| A0-02 | Vite + React + TS strict, ESLint, Prettier, Vitest, Playwright   | PLT   | `npm run build` ve `test` yeşil                                                                 |
| A0-03 | Klasör yapısı, `.gitignore` (`content-work/raw/`)                | PLT   | `03` §2 ile aynı                                                                                |
| A0-04 | Zod şemaları + `validate-content.ts` + `content-report.ts`       | PLT   | Bozuk fixture ile test başarısız                                                                |
| A0-05 | CI (`ci.yml`): lint, test, validate, build                       | PLT   | PR'da çalışıyor                                                                                 |
| A0-06 | Uygulama kabuğu: gezinme, boş modül sayfaları, TR/EN             | FE    | Tüm rotalar açılıyor                                                                            |
| A0-07 | Cloudflare Pages + Access kurulum talimatı (Kaan için adım adım) | PLT   | `19` §2 izlenebilir                                                                             |
| A0-08 | Erişim testi                                                     | TEST  | Gizli pencerede `/` ve `/audio/test.mp3` Access giriş sayfasına gidiyor; giriş sonrası açılıyor |

## Aşama 1 — İçerik hattı + Clip Library

Engelleyen: AK-02 (havalimanları), AK-07 (onay dosyası).

| Id    | Görev                                                                                                                                   | Sahip          |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| A1-01 | 10 havalimanı için LiveATC pozisyon/arşiv kontrol listesi (Kaan siteye bakar, ARŞ tabloyu hazırlar) → `airports.json` `liveatcVerified` | ARŞ + Kaan     |
| A1-02 | `scripts/audio/cut.ts`, `transcribe.py`, `npm run audio:*`                                                                              | SES + PLT      |
| A1-03 | Oynatıcı bileşeni (hız, geri, satır vurgulama, A-B)                                                                                     | FE             |
| A1-04 | Clip Library liste + detay + inceleme + değişiklik dosyası                                                                              | FE             |
| A1-05 | İlk 10 kesit (en az 4 havalimanı)                                                                                                       | SES + YAZ + DK |
| A1-06 | E2E: kesit aç, satıra tıkla, çal                                                                                                        | TEST           |

## Aşama 2 — Frequency, Dictation, Catch the Details

| Id    | Görev                                                                                 | Sahip    |
| ----- | ------------------------------------------------------------------------------------- | -------- |
| A2-01 | `normalize.ts` + birim testleri (ICAO ve FAA sayı okuma, FL, pist, frekans, callsign) | PLT      |
| A2-02 | Frequency ekranı                                                                      | FE       |
| A2-03 | Dictation ekranı + kelime farkı                                                       | FE + PLT |
| A2-04 | Catch the Details soru üreteci + ekran                                                | PLT + FE |
| A2-05 | 10 kesite soru ve `details`                                                           | YAZ + DK |
| A2-06 | E2E ve test raporu                                                                    | TEST     |

## Aşama 3 — Phraseology + yazılı Readback

| Id    | Görev                                                    | Sahip          |
| ----- | -------------------------------------------------------- | -------------- |
| A3-01 | Leitner + kart ekranı                                    | PLT + FE       |
| A3-02 | 60 kart                                                  | ARŞ → YAZ → DK |
| A3-03 | Readback durdurma + yazılı puanlama (`readbackScore.ts`) | PLT + FE       |
| A3-04 | Test raporu                                              | TEST           |

## Aşama 4 — Sesli readback puanlama

Engelleyen: AK-05 (model ve barındırma), AK-06 (telefon).

| Id    | Görev                                                                                | Sahip |
| ----- | ------------------------------------------------------------------------------------ | ----- |
| A4-01 | Whisper Web Worker, model yükleme ve önbellek, ilerleme çubuğu                       | PLT   |
| A4-02 | Kayıt → PCM 16 kHz → tanıma → normalleştirme → puan                                  | PLT   |
| A4-03 | Sesli mod ekranı, kayıt karşılaştırma, elle düzeltme                                 | FE    |
| A4-04 | Kaan 20 readback kaydı yapar (`tests/fixtures/readback/`, git dışı veya özel repoda) | Kaan  |
| A4-05 | Doğruluk testi ve rapor (otomatik vs Kaan)                                           | TEST  |
| A4-06 | iOS Safari ve Android Chrome testi                                                   | TEST  |

## Aşama 5 — Full Flight + Accent Sets

A5-01 senaryo motoru ve devam etme (PLT) · A5-02 senaryo ekranı (FE) · A5-03 3 senaryo (YAZ+DK) · A5-04 bölge setleri ve bölge doğruluğu (PLT+FE) · A5-05 test (TEST).

## Aşama 6 — Mayday Files

A6-01 aday vaka listesi (ARŞ) → Kaan seçer · A6-02 5 vaka (YAZ+DK) · A6-03 ekran + speechSynthesis (FE) · A6-04 test.

## Aşama 7 — Logbook ve yedek

A7-01 hesaplar (PLT) · A7-02 pano (FE) · A7-03 yedek dışa/içe aktarım (PLT+FE) · A7-04 test.

## Aşama 8 — Cila ve v1.0

Mobil düzen, erişilebilirlik (klavye, kontrast, ekran okuyucu etiketleri), performans (ilk açılış < 2 sn, model hariç), toplam 60 kesit, sürüm notu, v1.0 etiketi.
