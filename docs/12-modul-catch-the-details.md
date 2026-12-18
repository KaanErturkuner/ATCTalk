# 12 — Modül: Catch the Details (Gizli Bilgi Testi)

Rota: `#/details` · Aşama 2

## Amaç

Kokpitte asıl iş yaparken bile telsizdeki sayıları kaçırmamak.

## Akış

1. Kesit **ne sorulacağı söylenmeden** çalar, en fazla 1 kez (ayar: 2).
2. Ardından 3–5 soru, kesitin `details` ve `readbackItems` alanlarından otomatik üretilir: ATIS harfi, QNH, squawk, rüzgâr, frekans, başka trafiğin callsign'ı, verilen irtifa.
3. Her soru için 15 sn süre (ayar).
4. Sonuç: doğru/yanlış, ilgili satırdan tek tık çalma.

## Zorluk

- Kolay: yavaş telsiz, 1 uçak.
- Orta: 2–3 uçak.
- Zor: yoğun frekans, ayrıntı başka uçağa ait (ör. "Delta 45'e verilen irtifa?").

## Kabul kriterleri

- Sorular `details` boş olmayan kesitlerden üretilir; sorulacak 3 ayrıntı yoksa kesit bu modülde listelenmez.
- Aynı kesit 7 gün içinde tekrar sorulmaz (mümkünse).
