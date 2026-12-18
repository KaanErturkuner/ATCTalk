# 13 — Modül: Accent Sets (Aksan Setleri)

Rota: `#/accents` · Aşama 5

## Amaç

Farklı bölgelerdeki ATC ve pilot konuşmalarına alışmak.

## Setler

Bölge havalimanından gelir (`airports.json` → `region`):

| Set           | Havalimanları          |
| ------------- | ---------------------- |
| North America | KATL, KDFW, KORD, KDEN |
| Middle East   | OMDB                   |
| East Asia     | RJTT, ZSPD, ZGGG       |
| Europe        | EGLL                   |
| Türkiye       | LTFM, LTFJ             |

Set, ATC biriminin konumuna göre adlandırılır; kişilerin kökenine dair etiket kullanılmaz.

## Akış

1. Set seç → o bölgeden kesitlerle karışık tur (Frequency + Dictation + Catch the Details soruları).
2. Tur sonunda bölge bazlı doğruluk.
3. Logbook'ta "en zorlandığın bölge" ve o bölge için önerilen tur.

## Kabul kriterleri

- Bir sette en az 5 onaylı kesit yoksa set "yakında" görünür.
- Bölge doğruluğu son 30 günün denemelerinden hesaplanır.
