# 18 — Kalite ve Test

## Otomatik

- `npm run validate`: şema, yinelenen id, kırık referans (senaryo → kesit/satır, kart → kaynak), boş TR/EN, `approved` içerikte `draft` transkript, ses dosyası var mı ve ≤ 25 MiB, `t0 < t1 ≤ durationSec`.
- Birim: `normalize`, `readbackScore`, `dictationDiff`, `detailQuestions`, `leitner`, `scenarioProgress`, yedek göçleri.
- E2E (Playwright): her modülün mutlu yolu; ses için kısa sessiz fixture MP3.

## Puanlama doğruluk testi (Aşama 4)

- 20 kayıt: 10 doğru readback, 10 hatalı (eksik öğe, yanlış sayı).
- Kaan her kayda elle geçti/kaldı verir.
- Hedef: en az 17/20 uyum. Uyumsuzlukların listesi ve nedeni raporda.

## Elle kontrol (her aşama)

- Telefon: iOS Safari, Android Chrome. Bilgisayar: Chrome, Safari.
- Erişim: gizli pencerede site ve bir MP3 adresi Access'e yönleniyor.

## Aşama test raporu

`docs/test-reports/stage-N.md`: ne test edildi, sonuç, açık hatalar, "Hazır / Hazır değil".
