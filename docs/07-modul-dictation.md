# 07 — Modül: Dictation (Yazıya Dök)

Rota: `#/dictation` · Aşama 2

## Amaç

Duyduğunu eksiksiz yazabilmek; özellikle sayı ve çağrı adları.

## Akış

1. Kesit veya tek satır seçilir (satır modu: yalnızca `t0–t1` arası çalar).
2. Kaan yazar; sayıları rakamla veya kelimeyle yazabilir.
3. "Kontrol et": normalleştirilmiş kelime dizisi karşılaştırması (Levenshtein, kelime düzeyinde). Eksik kelime sarı, yanlış kırmızı, fazla gri.
4. Satır başına doğruluk yüzdesi ve kesit ortalaması.

## Kabul kriterleri

- `normalize.ts` Readback ile aynı fonksiyon (tek kaynak).
- "one two zero decimal five" ↔ "120.5" ↔ "one twenty point five" eşleşir (FAA tarzı grup okuma da kabul).
- Doğruluk = 1 − (kelime düzenleme mesafesi / doğru kelime sayısı), alt sınır 0.
