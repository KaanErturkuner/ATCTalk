# 08 — Modül: Readback (yazılı ve sesli puanlama)

Rota: `#/readback` · Aşama 3 (yazılı) ve Aşama 4 (sesli puanlama)

## Amaç

ATC talimatını duyup zorunlu öğeleri doğru ve eksiksiz geri okumak.

## Akış

1. Kesit, `readbackItems` dolu bir ATC satırının sonunda otomatik durur.
2. Kaan seçer: **Yazılı** (metin alanı) veya **Sesli** (● kaydet, en fazla 20 sn).
3. Sesli modda: kayıt → Whisper (tarayıcıda) → normalleştirme → öğe karşılaştırma.
4. Sonuç ekranı:
   - Öğe listesi: callsign ✓, runway ✓, altitude ✗ (beklenen: FL120).
   - Puan: doğru öğe / toplam öğe; tümü doğruysa "Geçti".
   - Whisper'ın duyduğu metin (Kaan yanlış tanındıysa görsün).
   - Kaan'ın kaydı ve gerçek pilotun readback'i arka arkaya dinlenebilir.
   - "Puanı düzelt": Kaan öğeleri elle işaretler; `manualOverride: true` kaydedilir.
5. Standart dışı kelime uyarısı: "okay", "roger that", "yes" gibi ifadeler varsa not düşülür (puanı düşürmez, uyarır).

## Sesli puanlama kuralları

- Öğe eşleşmesi normalleştirilmiş metinde arama ile yapılır (`03` §4).
- Callsign: tam veya kısaltılmış biçim kabul (`THY1AB` ↔ `1AB` ATC kısalttıysa).
- Sayısal öğeler tam eşleşmeli (FL120 ≠ FL210).
- Whisper güveni düşükse veya metin boşsa: "Anlaşılamadı, tekrar dene" (puan verilmez).
- İlk kullanımda model indirilir; ilerleme çubuğu ve boyut gösterilir.

## Kabul kriterleri

- 20 test kaydında (Kaan'ın sesi, `tests/fixtures/readback/`) otomatik geçti/kaldı sonucu Kaan'ın elle sonucuyla en az 17'sinde aynı.
- Kayıt ve tanıma tamamen tarayıcıda; ses hiçbir sunucuya gönderilmez.
- Mikrofon izni reddedilirse yazılı moda düşer ve nedenini söyler.
- iOS Safari ve Android Chrome'da çalışır (AK-06: model boyutu telefonda sorun olursa daha küçük model).
