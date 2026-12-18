#!/usr/bin/env python3
"""Ham kayıt için zaman damgalı taslak transkript (faster-whisper).

Kullanım: python3 scripts/audio/transcribe.py --raw content-work/raw/RJTT/<dosya>.mp3
Çıktı:    content-work/research/transcripts/<dosya>.json  (status: draft)

Taslak kullanılmaz; Kaan onaylamadan `transcriptStatus: approved` olmaz.
"""

import argparse
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
PROMPT = (
    "ATC radio. Runway, cleared for takeoff, readback, flight level, squawk, QNH, "
    "heading, altitude, hold short, contact, wind, taxi, Turkish, Speedbird, Delta, JAL."
)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True, help="Ham ses dosyası (content-work/raw/<ICAO>/...)")
    ap.add_argument("--model", default="medium.en", help="faster-whisper modeli")
    ap.add_argument("--device", default="cpu")
    args = ap.parse_args()

    raw = pathlib.Path(args.raw)
    if not raw.exists():
        print(f"Ham dosya yok: {raw}", file=sys.stderr)
        return 1

    from faster_whisper import WhisperModel  # import burada: betik yardımı için gerekmez

    model = WhisperModel(args.model, device=args.device, compute_type="int8")
    segments, _info = model.transcribe(
        str(raw),
        language="en",
        initial_prompt=PROMPT,
        vad_filter=True,
    )
    rows = [
        {"t0": round(s.start, 2), "t1": round(s.end, 2), "text": s.text.strip()}
        for s in segments
        if s.text.strip()
    ]

    out_dir = ROOT / "content-work" / "research" / "transcripts"
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"{raw.stem}.json"
    out.write_text(
        json.dumps(
            {"source": raw.name, "model": args.model, "status": "draft", "segments": rows},
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Taslak yazıldı: {out.relative_to(ROOT)} ({len(rows)} segment)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
