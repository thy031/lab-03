Pattern L9 — Layered Boolean Operations & 28nm DRC Signoff Engine

An interactive, bilingual (EN / 中文) course portal for learning Layered Boolean Operations (AND, OR, XOR, AND-NOT) and 28nm DRC Signoff with gated video checkpoints, a sweep-line player, interactive challenges, a Python simulator, and an 8-question concept quiz.

Project Structure

pattern_l9/
├── lesson/
│   ├── boolean_drc.en.vtt      # English WebVTT subtitles
│   ├── boolean_drc.zh.vtt      # Chinese WebVTT subtitles
│   ├── index.html              # Lesson portal copy
│   └── serve.py                # Local HTTP server with Range (206) support
├── out/
│   ├── slides_audio/           # Per-slide generated audio clips
│   ├── audio_list.txt          # Concatenation manifest for ffmpeg/audio build
│   ├── captions.en.vtt         # Generated English captions
│   └── timings.json            # Slide & cue timing metadata
├── source/                     # Source assets/models
├── boolean_drc_script.txt      # Narration script for TTS
├── final.mp4                   # Rendered lesson video
├── index.html                  # Main interactive course portal
├── narration.wav               # Full combined narration audio
├── README.txt                  # Legacy text readme
└── tts.py                      # Text-to-speech generation script


Quick Start (Recommended)

Important: Do not use python -m http.server to serve the video. It lacks HTTP Range (206) support, which can cause programmatic video seeking (such as clicking Continue video after a checkpoint) to reset playback to 0:00.

Run the included Range-capable server instead:

python3 lesson/serve.py


Then open the local URL printed in your terminal (for example, http://localhost:8765/).

If lesson/serve.py serves from the lesson/ directory, copy or keep index.html, final.mp4, and the .vtt files accessible at the paths referenced in index.html:

Video candidates: boolean_drc_narrated.mp4, lesson/boolean_drc_narrated.mp4, final.mp4

Subtitle candidates: caption-boolean-en-zh.vtt, caption-en-zh.vtt, lesson/caption-en-zh.vtt, lesson/boolean_drc.en.vtt, lesson/boolean_drc.zh.vtt

Features

Bilingual UI & Captions (EN / 中文): Switch language globally or toggle video captions between EN + 中文, EN, 中文, and Off.

Sequential Video Checkpoints (Labs 1 → 4): Pass each interactive checkpoint in order to unlock playback past it. Passed checkpoints remain clickable to redo.

Interactive Sweep-Line Player & Quiz: Drag the vertical amber sweep line to inspect in_A, in_B, and active boolean outputs (AND-NOT, AND, OR, XOR), or switch to Quiz Mode to click/lasso regions.

28nm DRC Challenge Lab: Live SVG + area readout for Rules W1 (min width), S1 (min spacing), E1 (via enclosure), and M2 masking.

Python DRC Simulator: Run sweep-line and enclosure traces using your current lab parameters.

8-Question Concept Quiz: Shuffled unique question queue with clickable Q1–Q8 jump chips and bilingual explanations.

Regenerating Narration & Captions

To rebuild narration audio and timing metadata from boolean_drc_script.txt:

python3 tts.py


Generated audio segments, audio_list.txt, captions.en.vtt, and timings.json are written to out/.

Offline Usage (file://)

Opening index.html directly works offline for:

All 4 interactive checkpoint labs

Embedded 15-cue bilingual captions and transcript

Sweep-line player, DRC challenges, Python simulator, and 8-question concept quiz

For smooth video seeking and automatic external .vtt loading, always serve over HTTP with python3 lesson/serve.py.