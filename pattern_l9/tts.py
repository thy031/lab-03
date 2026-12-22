#!/usr/bin/env python3
"""
Per-line / per-slide TTS synced to a VIDEO timeline.

Supports THREE transcript formats (auto-detected):
  1. Timestamped script (e.g. boolean_drc_script.txt):
     Places leading silence from 0.00s to the first timestamp, then starts EVERY line at its
     exact [M:SS.xx] (or [H:MM:SS.xx]) timestamp. Speech is sped up (never slowed, capped at
     --max-tempo) if it would run into the next line's gap, and prints a per-line timing table
     flagging any line that is too long or clipped.
  2. Markdown slide headers:  ## Slide 1 — Title
  3. Plain paragraphs separated by blank lines.

Budgets for slide/paragraph mode (first match wins):
  1. --budget budget.json       e.g. [6,8,3,3,4,4,4,6,5,5,5.4]
  2. --timeline timeline.js     reads SL=[{s:0,e:6,...},...] and uses e-s per scene
  3. none -> slide length = speech + PAD_SECONDS

In timestamped mode, --total-duration (or `const DUR=...` from --timeline) optionally caps/fits
the final line to the exact video length.

Examples:
  python3 tts.py
  python3 tts.py --transcript boolean_drc_script.txt --out out_wire_jogs
  python3 tts.py --transcript boolean_drc_script.txt --total-duration 101.5 --gap 0.25 --out out_wire_jogs
  
Dependencies:
  pip install edge-tts ; ffmpeg/ffprobe on PATH.
  (TTS_MOCK=1 uses ffmpeg flite instead, for offline tests.)
"""
import argparse
import asyncio
import json
import math
import os
import re
import subprocess
from pathlib import Path

TRANSCRIPT_PATH = Path("boolean_drc_script.txt")
FALLBACK_TRANSCRIPT_PATHS = (Path("boolean_drc_script.txt"), Path("transcript.txt"))
DEFAULT_OUT_DIR = Path("out")
DEFAULT_VOICE = os.getenv("TTS_VOICE", "en-US-AvaMultilingualNeural")
DEFAULT_RATE = "+4%"
DEFAULT_PITCH = "+2Hz"
SAMPLE_RATE = 24000
PAD_SECONDS = 0.6      # trailing silence when no budget/end time is given
LEAD = 0.30            # slide mode: silence before speech inside each slide
TAIL = 0.40            # slide mode: minimum silence after speech
DEFAULT_GAP = 0.25     # timestamped mode: minimum gap before the next line starts
DEFAULT_MAX_TEMPO = 1.35
FPS = 30

TS_LINE_RE = re.compile(r"^\s*\[(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)\]\s*(.+?)\s*$")
SLIDE_HDR_RE = re.compile(r"^##\s+Slide\s+(\d+)\s+[—-]\s+(.+)$", flags=re.MULTILINE)

SLIDE_TITLES = [
    "Layered boolean",
    "The idea",
    "M1 containment",
    "M2 exclusion",
    "AND-NOT rule",
    "AND rule",
    "Golden result",
    "Browser lab track",
    "Implement track",
    "Pitfalls",
    "Your turn",
]


def strip_non_spoken(raw: str) -> str:
    text = re.sub(r"<!--.*?-->", " ", raw, flags=re.DOTALL)
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", text)
    text = re.sub(r"^\*\*[^*]+:\*\*.*$", " ", text, flags=re.MULTILINE)
    text = text.replace("`", "").replace("**", "")
    return re.sub(r"\s+", " ", text).strip()


def clean_speech_text(raw: str, lang: str = "en") -> str:
    text = strip_non_spoken(raw)
    if lang.lower().startswith("en"):
        text = text.replace("≈", " is approximately ").replace("≤", " is less than or equal to ")
        text = text.replace("→", " to ").replace("·", ", ")
    text = text.replace("_", " ")
    return re.sub(r"\s+", " ", text).strip()


def resolve_transcript_path(path: Path) -> Path:
    if path.exists():
        return path
    if path == TRANSCRIPT_PATH:
        for cand in FALLBACK_TRANSCRIPT_PATHS:
            if cand.exists():
                return cand
    checked = [str(path)] + ([str(p) for p in FALLBACK_TRANSCRIPT_PATHS] if path == TRANSCRIPT_PATH else [])
    raise FileNotFoundError(f"Transcript not found. Checked: {', '.join(checked)}")


def parse_timestamp_sec(hours: str | None, minutes: str, seconds: str) -> float:
    h = int(hours) if hours is not None else 0
    return h * 3600 + int(minutes) * 60 + float(seconds)


def parse_transcript(path: Path, lang: str = "en") -> tuple[str, list[dict]]:
    """Return (mode, items), where mode is 'timestamped' or 'slides'."""
    path = resolve_transcript_path(path)
    content = path.read_text(encoding="utf-8").replace("\r\n", "\n")

    # 1. Timestamped lines: [M:SS.xx] or [H:MM:SS.xx]
    ts_items = []
    for line in content.splitlines():
        m = TS_LINE_RE.match(line)
        if not m:
            continue
        start_sec = parse_timestamp_sec(m.group(1), m.group(2), m.group(3))
        raw_body = m.group(4)
        spoken = clean_speech_text(raw_body, lang=lang)
        if not spoken:
            continue
        idx = len(ts_items) + 1
        if ts_items and start_sec <= ts_items[-1]["target_start"]:
            raise ValueError(
                f"Timestamp must strictly increase: line {idx} ({fmt_mmss(start_sec)}) "
                f"<= line {idx - 1} ({fmt_mmss(ts_items[-1]['target_start'])})"
            )
        ts_items.append({
            "slide": idx,
            "title": f"Line {idx}",
            "target_start": start_sec,
            "text": spoken,
            "caption_text": strip_non_spoken(raw_body),
        })
    if ts_items:
        return "timestamped", ts_items

    # 2. Markdown slide headers
    parts = SLIDE_HDR_RE.split(content)
    slides = []
    if len(parts) > 1:
        for i in range(1, len(parts), 3):
            raw_body = parts[i + 2]
            spoken = clean_speech_text(raw_body, lang=lang)
            if spoken:
                slides.append({
                    "slide": int(parts[i]),
                    "title": parts[i + 1].strip(),
                    "text": spoken,
                    "caption_text": strip_non_spoken(raw_body),
                })
        return "slides", slides

    # 3. Plain paragraphs separated by blank lines
    paras = [p for p in re.split(r"\n\s*\n", content) if clean_speech_text(p, lang=lang)]
    for idx, raw_body in enumerate(paras, start=1):
        title = SLIDE_TITLES[idx - 1] if idx <= len(SLIDE_TITLES) else f"Slide {idx}"
        slides.append({
            "slide": idx,
            "title": title,
            "text": clean_speech_text(raw_body, lang=lang),
            "caption_text": strip_non_spoken(raw_body),
        })
    return "slides", slides


def load_timeline_dur(timeline_path: str) -> float | None:
    t = Path(timeline_path).read_text(encoding="utf-8")
    m_dur = re.search(r"const\s+DUR\s*=\s*([\d.]+)", t)
    return float(m_dur.group(1)) if m_dur else None


def load_budgets(args) -> list[float] | None:
    if args.budget:
        return [float(x) for x in json.loads(Path(args.budget).read_text(encoding="utf-8"))]
    if args.timeline:
        t = Path(args.timeline).read_text(encoding="utf-8")
        dur = load_timeline_dur(args.timeline)
        pairs = re.findall(r"\{s:([\d.]+),e:([\w.]+)", t)
        if not pairs:
            raise ValueError(f"No scene timings found in timeline file: {args.timeline}")
        budgets = []
        for s, e in pairs:
            if e == "DUR":
                if dur is None:
                    raise ValueError(
                        f"Timeline references DUR but 'const DUR=' was not found in {args.timeline}"
                    )
                end_val = dur
            else:
                end_val = float(e)
            budgets.append(end_val - float(s))
        return budgets
    return None


def get_duration(p: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(p),
        ],
        text=True,
    ).strip()
    return float(out)


def atempo_chain(tempo: float) -> str:
    """Build valid ffmpeg atempo filter(s) for any tempo >= 0.5."""
    parts = []
    rem = tempo
    while rem > 2.0:
        parts.append("atempo=2.0")
        rem /= 2.0
    parts.append(f"atempo={rem:.4f}")
    return ",".join(parts)


async def synth_slide(text: str, mp3_path: Path, voice: str, rate: str, pitch: str) -> None:
    if os.getenv("TTS_MOCK"):  # offline test voice
        txt_path = mp3_path.with_suffix(".txt")
        txt_path.write_text(text, encoding="utf-8")
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y", "-f", "lavfi",
                "-i", f"flite=textfile={txt_path}:voice=slt",
                "-ar", str(SAMPLE_RATE), "-ac", "1", "-c:a", "libmp3lame", str(mp3_path),
            ],
            check=True,
        )
        return
    import edge_tts
    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(str(mp3_path))


def make_silence_wav(out_wav: Path, duration: float) -> None:
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-f", "lavfi",
            "-i", f"anullsrc=r={SAMPLE_RATE}:cl=mono",
            "-t", f"{duration:.3f}",
            "-c:a", "pcm_s16le", "-ar", str(SAMPLE_RATE), "-ac", "1",
            str(out_wav),
        ],
        check=True,
    )


def fit_slot(
    raw_mp3: Path,
    out_wav: Path,
    target: float,
    lead: float,
    tail: float,
    max_tempo: float,
) -> dict:
    """
    Fit `raw_mp3` inside a `target`-second WAV starting at `lead` seconds.
    Never slows speech (<1.0x). Caps speed-up at `max_tempo` and warns on overrun/clipping.
    """
    speech = get_duration(raw_mp3)
    room = max(0.3, target - lead - tail)
    needed_tempo = speech / room
    over_max_tempo = needed_tempo > max_tempo
    tempo = max(1.0, min(needed_tempo, max_tempo))
    effective_speech = speech / tempo
    raw_end = lead + effective_speech
    clipped_by = max(0.0, raw_end - target)

    af = f"{atempo_chain(tempo)},aresample={SAMPLE_RATE}"
    if lead > 0:
        delay_ms = round(lead * 1000)
        af += f",adelay={delay_ms}|{delay_ms}"
    af += ",apad"

    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-i", str(raw_mp3),
            "-af", af,
            "-t", f"{target:.3f}",
            "-c:a", "pcm_s16le", "-ar", str(SAMPLE_RATE), "-ac", "1",
            str(out_wav),
        ],
        check=True,
    )
    return {
        "raw_duration": speech,
        "speech_end_in_slot": min(target, raw_end),
        "tempo": tempo,
        "over_max_tempo": over_max_tempo,
        "clipped_by": clipped_by,
        "room": room,
    }


def render_natural_wav(raw_mp3: Path, out_wav: Path, pad_seconds: float) -> None:
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-i", str(raw_mp3),
            "-af", f"aresample={SAMPLE_RATE},apad=pad_dur={pad_seconds:.3f}",
            "-c:a", "pcm_s16le", "-ar", str(SAMPLE_RATE), "-ac", "1",
            str(out_wav),
        ],
        check=True,
    )


def fmt_mmss(x: float) -> str:
    m = int(x // 60)
    s = x - m * 60
    return f"{m}:{s:05.2f}"


def ts_vtt(x: float) -> str:
    h = int(x // 3600)
    m = int((x % 3600) // 60)
    s = x - h * 3600 - m * 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"


def write_vtt(timings: list[dict], path: Path) -> None:
    """One cue per sentence; each item's speech window is shared out by sentence length."""
    out = ["WEBVTT", ""]
    n = 0
    for t in timings:
        cue_text = t.get("caption_text", t["text"])
        sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+|(?<=[。！？])", cue_text) if s.strip()]
        if not sents:
            continue
        a = t.get("speech_start", t["start"])
        b = max(a, t["speech_end"])
        tot = sum(len(s) for s in sents) or 1
        cur = a
        for s in sents:
            d = (b - a) * len(s) / tot
            n += 1
            out += [str(n), f"{ts_vtt(cur)} --> {ts_vtt(cur + d)}", s, ""]
            cur += d
    path.write_text("\n".join(out), encoding="utf-8")


def print_timing_report(timings: list[dict], mode: str, leading_silence: float = 0.0) -> None:
    print()
    if mode == "timestamped" and leading_silence > 0:
        print(f"Leading silence: 0:00.00 -> {fmt_mmss(leading_silence)} ({leading_silence:.3f}s)")
    hdr = f"{'#':>2}  {'Start':>7}  {'SlotEnd':>7}  {'Raw':>6}  {'Tempo':>6}  {'SpEnd':>7}  {'Gap':>6}  Status"
    print(hdr)
    print("-" * len(hdr))
    for r in timings:
        tempo = r.get("tempo", 1.0)
        gap = r.get("gap_after", max(0.0, r["end"] - r["speech_end"]))
        if r.get("clipped_by", 0.0) > 0.005:
            status = f"CLIPPED -{r['clipped_by']:.2f}s (shorten line or widen window)"
        elif r.get("over_max_tempo"):
            status = "OVER MAX TEMPO"
        elif tempo > 1.005:
            status = f"SPED UP {tempo:.2f}x"
        else:
            status = "OK"
        print(
            f"{r['slide']:>2}  {fmt_mmss(r['speech_start']):>7}  {fmt_mmss(r['end']):>7}  "
            f"{r.get('raw_duration', 0.0):>5.2f}s  {tempo:>5.2f}x  {fmt_mmss(r['speech_end']):>7}  "
            f"{gap:>5.2f}s  {status}"
        )
    print()


async def main() -> None:
    ap = argparse.ArgumentParser(description="Per-line/per-slide TTS synced to a video timeline")
    ap.add_argument("--budget", help="JSON file containing per-slide durations (slide/paragraph mode)")
    ap.add_argument("--timeline", help="timeline.js file containing SL=[{s:...,e:...},...] and/or const DUR=...")
    ap.add_argument(
        "--transcript",
        default=str(TRANSCRIPT_PATH),
        help="Transcript path (default: %(default)s, falling back to boolean_drc_script.txt / transcript.txt)",
    )
    ap.add_argument(
        "--total-duration",
        type=float,
        help="Target total video duration in seconds (timestamped mode: fits the final line)",
    )
    ap.add_argument(
        "--gap",
        type=float,
        default=DEFAULT_GAP,
        help="Minimum silence between timestamped lines in seconds (default: %(default)s)",
    )
    ap.add_argument("--out", default=str(DEFAULT_OUT_DIR), help="Output directory (default: %(default)s)")
    ap.add_argument("--lang", default="en", help="Language code for captions filename & cleanup (default: %(default)s)")
    ap.add_argument("--voice", default=DEFAULT_VOICE, help="edge-tts voice (default: %(default)s)")
    ap.add_argument("--rate", default=DEFAULT_RATE, help="Speech rate (default: %(default)s)")
    ap.add_argument("--pitch", default=DEFAULT_PITCH, help="Speech pitch (default: %(default)s)")
    ap.add_argument("--max-tempo", type=float, default=DEFAULT_MAX_TEMPO, help="Maximum speed-up factor (default: %(default)s)")
    args = ap.parse_args()

    out_dir = Path(args.out)
    audio_dir = out_dir / "slides_audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    mode, items = parse_transcript(Path(args.transcript), lang=args.lang)
    if not items:
        raise RuntimeError("No spoken lines or slides found")

    timings: list[dict] = []
    concat_files: list[Path] = []
    cursor = 0.0
    warn = 0
    leading_silence = 0.0

    if mode == "timestamped":
        if args.budget:
            print("NOTE: Timestamped script detected; using [M:SS.xx] line starts instead of --budget.")
        total_dur = args.total_duration
        if total_dur is None and args.timeline:
            total_dur = load_timeline_dur(args.timeline)
            if total_dur is not None:
                print(f"NOTE: Using const DUR={total_dur:.3f}s from {args.timeline} for the final line.")
        if total_dur is not None and total_dur <= items[-1]["target_start"]:
            raise SystemExit(
                f"--total-duration ({total_dur:.2f}s) must be greater than the last line start "
                f"({items[-1]['target_start']:.2f}s)"
            )

        leading_silence = items[0]["target_start"]
        if leading_silence > 0.0:
            lead_wav = audio_dir / "silence_lead.wav"
            make_silence_wav(lead_wav, leading_silence)
            lead_actual = get_duration(lead_wav)
            concat_files.append(lead_wav.resolve())
            cursor += lead_actual

        for k, item in enumerate(items):
            idx = item["slide"]
            raw_mp3 = audio_dir / f"slide_{idx:02d}_raw.mp3"
            wav = audio_dir / f"slide_{idx:02d}.wav"
            await synth_slide(item["text"], raw_mp3, args.voice, args.rate, args.pitch)
            raw_dur = get_duration(raw_mp3)

            has_next = k + 1 < len(items)
            target_window = (
                items[k + 1]["target_start"] - item["target_start"]
                if has_next
                else (total_dur - item["target_start"] if total_dur is not None else None)
            )
            slot_start = cursor
            rec = {
                "slide": idx,
                "title": item["title"],
                "text": item["text"],
                "caption_text": item["caption_text"],
                "target_start": round(item["target_start"], 3),
                "start": round(slot_start, 3),
                "speech_start": round(slot_start, 3),
                "raw_duration": round(raw_dur, 3),
            }
            if target_window is not None:
                gap = args.gap if has_next else max(args.gap, 0.0)
                info = fit_slot(raw_mp3, wav, target_window, lead=0.0, tail=gap, max_tempo=args.max_tempo)
                slot_dur = get_duration(wav)
                sp_end = slot_start + info["speech_end_in_slot"]
                if info["clipped_by"] > 0.005:
                    warn += 1
                    print(
                        f"WARNING line {idx} [{fmt_mmss(item['target_start'])}]: audio clipped by "
                        f"{info['clipped_by']:.2f}s even at {args.max_tempo:.2f}x - shorten the text or adjust timing"
                    )
                elif info["over_max_tempo"]:
                    warn += 1
                    print(
                        f"WARNING line {idx} [{fmt_mmss(item['target_start'])}]: needs >{args.max_tempo:.2f}x "
                        f"to leave {gap:.2f}s gap in a {target_window:.2f}s window"
                    )
                rec.update({
                    "speech_end": round(sp_end, 3),
                    "tempo": round(info["tempo"], 3),
                    "budget": round(target_window, 3),
                    "gap_after": round(max(0.0, (slot_start + slot_dur) - sp_end), 3),
                    "over_max_tempo": info["over_max_tempo"],
                    "clipped_by": round(info["clipped_by"], 3),
                })
            else:
                render_natural_wav(raw_mp3, wav, PAD_SECONDS)
                slot_dur = get_duration(wav)
                sp_end = slot_start + raw_dur
                rec.update({
                    "speech_end": round(sp_end, 3),
                    "tempo": 1.0,
                    "gap_after": round(max(0.0, slot_dur - raw_dur), 3),
                    "over_max_tempo": False,
                    "clipped_by": 0.0,
                })
            rec.update({"end": round(slot_start + slot_dur, 3), "duration": round(slot_dur, 3)})
            timings.append(rec)
            cursor += slot_dur
            concat_files.append(wav.resolve())

    else:
        budgets = load_budgets(args)
        if budgets and len(budgets) != len(items):
            raise SystemExit(
                f"{len(items)} slides in the transcript but {len(budgets)} time budgets - they must match one to one"
            )
        for k, item in enumerate(items):
            idx = item["slide"]
            raw_mp3 = audio_dir / f"slide_{idx:02d}_raw.mp3"
            wav = audio_dir / f"slide_{idx:02d}.wav"
            await synth_slide(item["text"], raw_mp3, args.voice, args.rate, args.pitch)
            raw_dur = get_duration(raw_mp3)
            rec = {
                "slide": idx,
                "title": item["title"],
                "text": item["text"],
                "caption_text": item["caption_text"],
                "start": round(cursor, 3),
                "raw_duration": round(raw_dur, 3),
            }
            if budgets:
                info = fit_slot(raw_mp3, wav, budgets[k], lead=LEAD, tail=TAIL, max_tempo=args.max_tempo)
                slot_dur = get_duration(wav)
                sp_start = cursor + LEAD
                sp_end = cursor + info["speech_end_in_slot"]
                if info["clipped_by"] > 0.005:
                    warn += 1
                    print(
                        f"WARNING slide {idx}: audio clipped by {info['clipped_by']:.2f}s even at "
                        f"{args.max_tempo:.2f}x for a {budgets[k]:.1f}s scene - shorten the text"
                    )
                elif info["over_max_tempo"]:
                    warn += 1
                    print(
                        f"WARNING slide {idx}: needs >{args.max_tempo:.2f}x for a {budgets[k]:.1f}s scene - shorten the text"
                    )
                rec.update({
                    "speech_start": round(sp_start, 3),
                    "speech_end": round(sp_end, 3),
                    "tempo": round(info["tempo"], 3),
                    "budget": budgets[k],
                    "gap_after": round(max(0.0, (cursor + slot_dur) - sp_end), 3),
                    "over_max_tempo": info["over_max_tempo"],
                    "clipped_by": round(info["clipped_by"], 3),
                })
            else:
                render_natural_wav(raw_mp3, wav, PAD_SECONDS)
                slot_dur = get_duration(wav)
                rec.update({
                    "speech_start": round(cursor, 3),
                    "speech_end": round(cursor + raw_dur, 3),
                    "tempo": 1.0,
                    "gap_after": round(max(0.0, slot_dur - raw_dur), 3),
                    "over_max_tempo": False,
                    "clipped_by": 0.0,
                })
            rec.update({"end": round(cursor + slot_dur, 3), "duration": round(slot_dur, 3)})
            timings.append(rec)
            cursor += slot_dur
            concat_files.append(wav.resolve())

    lst = out_dir / "audio_list.txt"
    lst.write_text(
        "\n".join("file '" + str(p).replace("'", "'\\''") + "'" for p in concat_files) + "\n",
        encoding="utf-8",
    )
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0",
            "-i", str(lst), "-c", "copy", str(out_dir / "narration.wav"),
        ],
        check=True,
    )
    total = round(cursor, 3)
    timings_payload = {
        "mode": mode,
        "leading_silence": round(leading_silence, 3),
        "fps": FPS,
        "total_duration": total,
        "total_frames": math.ceil(total * FPS),
        "warnings": warn,
        "slides": timings,
    }
    (out_dir / "timings.json").write_text(
        json.dumps(timings_payload, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    vtt_path = out_dir / f"captions.{args.lang}.vtt"
    write_vtt(timings, vtt_path)
    print_timing_report(timings, mode, leading_silence)
    print(
        f"Mode: {mode} | Generated {len(items)} items | Duration: {total:.3f}s "
        f"| Frames: {math.ceil(total * FPS)} | Captions: {vtt_path} | warnings: {warn}"
    )


if __name__ == "__main__":
    asyncio.run(main())