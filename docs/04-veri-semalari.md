# 04 — Veri Şemaları

Tüm şemalar `src/schemas/` altında Zod ile tanımlanır. `status`: `draft | reviewed | approved`. Üretim derlemesine yalnızca `approved` içerik girer (AK-08).

## 1. Havalimanı (`airports.json`)

```json
{
  "icao": "RJTT",
  "name": "Tokyo Haneda",
  "region": "east-asia",
  "phraseology": "icao",
  "liveatcVerified": false,
  "positions": ["DEL", "GND", "TWR", "APP", "DEP"]
}
```

`region`: `north-america | middle-east | east-asia | europe | turkiye | other`. `phraseology`: `icao | faa | uk-caa`.

## 2. Kesit (`clips.json`)

```json
{
  "id": "rjtt-2026-12-20-twr-0815",
  "airport": "RJTT",
  "position": "TWR",
  "phase": "takeoff",
  "recordedAt": "2026-12-20T08:15:00Z",
  "source": "LiveATC.net",
  "audio": "audio/RJTT/rjtt-2026-12-20-twr-0815.mp3",
  "durationSec": 74,
  "difficulty": 2,
  "transcriptStatus": "approved",
  "status": "approved",
  "lines": [
    {
      "id": "l1",
      "t0": 3.2,
      "t1": 8.9,
      "speaker": "ATC",
      "text": "Japan Air one two three, runway three four right, cleared for takeoff, wind three three zero at eight",
      "readbackItems": [
        { "type": "callsign", "value": "JAL123" },
        { "type": "runway", "value": "34R" },
        { "type": "clearance", "value": "cleared for takeoff" }
      ],
      "details": [{ "type": "wind", "value": "330/08" }]
    },
    {
      "id": "l2",
      "t0": 9.8,
      "t1": 13.1,
      "speaker": "PILOT",
      "text": "Cleared for takeoff runway three four right, Japan Air one two three"
    }
  ],
  "questions": [
    {
      "id": "q1",
      "kind": "short",
      "q": { "tr": "Hangi piste kalkış izni verildi?", "en": "Which runway?" },
      "answer": "34R"
    }
  ],
  "notes": { "tr": "…", "en": "…" },
  "tags": ["takeoff", "wind"]
}
```

- `readbackItems.type`: `callsign | runway | clearance | altitude | flightLevel | heading | speed | squawk | frequency | qnh | route | holdShort | taxiRoute | transitionLevel`.
- `details.type` (Catch the Details): yukarıdakiler + `atis | wind | traffic | visibility | otherCallsign`.
- `speaker`: `ATC | PILOT | OTHER`. Bölge `airports.json`'dan gelir.
- `source`: `LiveATC.net` (gerçek kayıt) veya `synthetic` (AK-13). Sentetik kesitte `synthetic: true`; ekranda "Sentetik, eğitim amaçlı" rozeti gösterilir.
- Doğrulama: her ATC satırında readback gereken talimat varsa `readbackItems` dolu olmalı; `t0 < t1 ≤ durationSec`.

## 3. Senaryo (`scenarios.json`)

```json
{
  "id": "ltfm-dep-01",
  "title": { "tr": "LTFM kalkış: Delivery'den Departure'a", "en": "LTFM departure" },
  "airport": "LTFM",
  "pilotCallsign": "THY1AB",
  "synthetic": true,
  "steps": [
    { "clip": "ltfm-…-del-0910", "line": "l3", "task": "readback" },
    { "clip": "ltfm-…-gnd-0914", "line": "l1", "task": "readback" },
    { "clip": "ltfm-…-twr-0921", "line": "l2", "task": "detail", "detail": "frequency" }
  ],
  "status": "approved"
}
```

`synthetic: true` = adımlar aynı uçağa ait değil, farklı kesitlerden kurulmuş zincir; ekranda belirtilir.

## 4. Vaka (`cases.json`)

`id, title{tr,en}, date, location, sourceId, summary{tr,en}, lines[] (speaker, text, time), breakdownLineId, questions[], lessons{tr[],en[]}, status`. Ses yok; `speechSynthesis` okur.

## 5. Kart (`phraseology.json`)

`id, category (numbers|standard-words|readback|emergency|taxi|departure|approach|faa-differences), phrase, meaning{tr,en}, example, icaoNote{tr,en}, sourceId, status`.

## 6. Kaynak (`sources.json`)

`id, title, publisher, url, accessed (YYYY-MM-DD), kind (regulation|manual|report|recording-site)`.

## 7. İlerleme (IndexedDB)

```ts
Attempt = { id, module, itemId, at: ISO, score?: number, items?: {type, ok}[], transcript?: string, manualOverride?: boolean }
CardState = { cardId, box: 1..5, due: YYYY-MM-DD }
Settings = { lang: 'tr'|'en', playbackRate, whisperModel, keepRecordings: boolean }
```
