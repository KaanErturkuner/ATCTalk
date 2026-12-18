# 09 — Modül: Phraseology (Kartlar)

Rota: `#/phraseology` · Aşama 3

## Amaç

ICAO standart ifadelerini ve readback kurallarını ezberlemek.

## İçerik (v1: 60 kart)

| Kategori                    | Örnek                                                                 | Hedef |
| --------------------------- | --------------------------------------------------------------------- | ----- |
| numbers                     | "niner", "tree", "fife"; FL, heading, frekans okuma                   | 10    |
| standard-words              | AFFIRM, NEGATIVE, WILCO, STANDBY, SAY AGAIN, CORRECTION               | 12    |
| readback                    | Okunması zorunlu talimatlar (Doc 4444)                                | 8     |
| emergency                   | MAYDAY, PAN PAN, squawk 7500/7600/7700                                | 8     |
| taxi / departure / approach | hold short, line up and wait, cleared ILS approach                    | 14    |
| faa-differences             | "position and hold" geçmişi, "line up and wait", "climb and maintain" | 8     |

## Akış

Leitner 5 kutu (1, 2, 4, 8, 16 gün). Kart önü: ifade veya durum; arkası: anlamı (TR/EN), örnek telsiz cümlesi, ICAO notu. "Bildim / Bilmedim".

## Kabul kriterleri

- Her kartın `sourceId`'si var ve fact-checker `reviewed` yaptı.
- Günlük tekrar sayısı ayarlanabilir (varsayılan 10).
