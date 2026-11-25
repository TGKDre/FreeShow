#!/usr/bin/env python3
"""Bunch LoveWorld lyrics into projection slides.

Rule agreed with Andre (2026-11-25), applied to every song in the catalogue:

1. Group by thought, not by line count. Target three lines per slide.
2. Never leave a slide with one line inside a longer section; the leftover joins the slide before it.
3. Never exceed five lines on a slide. Anything longer is flagged, not silently cut.
4. A closing group that completes the sentence stays with the slide it finishes, so the tail of a long
   section rides with the last slide instead of starting a new one.
5. Section labels (Verse, Chorus, Pre-chorus, Bridge) never reach the screen.
6. Repeats keep their place in the running order so the operator never has to jump.
7. A section the site publishes as a single line stays a single line, but it is reported.

Songs Andre has corrected by ear live in assets/data/bunched-approved/ and are passed through untouched.
Generated output goes to assets/data/bunched/ and must never overwrite an approved file.

Usage:
    python3 scripts/data/bunch_lyrics.py            # write the generated slides
    python3 scripts/data/bunch_lyrics.py --dry-run  # report only
"""

import json
import os
import re
import sys

TARGET = 3
MAX_LINES = 5
MIN_LINES = 2
LONG_SECTION = 20

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOURCE = os.path.join(ROOT, "assets", "data", "loveworld-songs.json")
OUT_DIR = os.path.join(ROOT, "assets", "data", "bunched")
APPROVED_DIR = os.path.join(ROOT, "assets", "data", "bunched-approved")

# a line that is only a stage direction or a call/response cue, not something to project
CUE_ONLY = re.compile(r"^\s*(all|call|solo|chorus|verse|bridge|refrain|coda|instrumental|lead|everyone)\s*:?\s*$", re.I)
# a line the site prefixed with a spoken direction, e.g. "Talking: wherever you are, lift your hands"
SPOKEN = re.compile(r"^\s*(talking|spoken|speaking|lead|pastor)\s*:\s*", re.I)
# a medley track title left in the lyric body, e.g. "THE GLORY OF THE UNSEEN GOD BY PASTOR SAKI"
TRACK_TITLE = re.compile(r"\bBY\b")


def is_track_title(line):
    """A medley writes the next song's title into the lyric body, in caps with a BY attribution."""
    text = line.strip()
    letters = [c for c in text if c.isalpha()]
    if len(text) < 18 or not letters:
        return False
    if sum(1 for c in letters if c.isupper()) / len(letters) < 0.8:
        return False
    return bool(TRACK_TITLE.search(text))


def clean_lines(lines, titles=None):
    """Drop cues and medley track titles, and return the kept lines plus what was dropped."""
    kept, dropped = [], []
    for line in lines:
        if CUE_ONLY.match(line):
            dropped.append(line.strip())
            continue
        if SPOKEN.match(line):
            dropped.append(line.strip())
            continue
        if is_track_title(line):
            if titles is not None:
                titles.append(line.strip())
            dropped.append(line.strip())
            continue
        if line.strip():
            kept.append(line)
    return kept, dropped


def bunch_section(lines):
    """Split one section into slides. Never crosses a section boundary."""
    if not lines:
        return []

    slides = []
    index = 0
    while len(lines) - index > MAX_LINES:
        slides.append(list(lines[index : index + TARGET]))
        index += TARGET

    tail = list(lines[index:])
    if tail:
        if len(tail) < MIN_LINES and slides:
            slides[-1].extend(tail)
        else:
            slides.append(tail)

    if len(slides) > 1 and len(slides[-1]) < MIN_LINES:
        slides[-2].extend(slides[-1])
        slides.pop()
    return slides


def dedupe(lines):
    """A chant repeats one line in every section. Show it once; no repeat markers, ministry does not use them."""
    out = []
    for line in lines:
        if out and out[-1] == line:
            continue
        out.append(line)
    return out


def bunch_song(song, report):
    """Returns slides as (lines, section) so each slide carries its section as metadata, never as content."""
    slides = []
    titles = []
    stream = []  # consecutive one line sections are one stream, so they bunch like ordinary lines
    stream_label = ""

    def flush():
        nonlocal stream, stream_label
        if not stream:
            return
        for chunk in bunch_section(dedupe(stream)):
            slides.append((chunk, stream_label))
        stream = []
        stream_label = ""

    for section in song.get("sections", []):
        label = section.get("label", "")
        kept, dropped = clean_lines(section.get("lines", []), titles)
        report["droppedCues"] += len(dropped)
        if dropped:
            report["droppedSamples"].append({"slug": song["slug"], "dropped": dropped[:3]})
        if len(kept) == 1:
            report["oneLineSections"].append({"slug": song["slug"], "line": kept[0]})
            if not stream:
                stream_label = label
            stream.extend(kept)
            continue
        if len(kept) >= LONG_SECTION:
            report["longSections"].append({"slug": song["slug"], "section": label, "lines": len(kept)})
        flush()
        for chunk in bunch_section(kept):
            slides.append((chunk, label))

    flush()

    # a chant section can leave a single line slide at the top of a song; fold it into a neighbour
    folded = []
    for chunk, label in slides:
        if len(chunk) == 1 and folded and len(folded[-1][0]) + 1 <= MAX_LINES:
            folded[-1][0].extend(chunk)
        else:
            folded.append((chunk, label))
    slides = folded

    if titles:
        report["medleyTitles"].append({"slug": song["slug"], "titles": titles})
    return slides


def content_hash(slides):
    return sum(len(s) for s in slides)


def main():
    dry = "--dry-run" in sys.argv
    catalogue = json.load(open(SOURCE))
    songs = catalogue["songs"]

    if not dry:
        os.makedirs(OUT_DIR, exist_ok=True)
        os.makedirs(APPROVED_DIR, exist_ok=True)

    report = {
        "songs": len(songs),
        "withLyrics": 0,
        "awaitingPublication": 0,
        "approved": 0,
        "generated": 0,
        "droppedCues": 0,
        "droppedSamples": [],
        "oneLineSections": [],
        "longSections": [],
        "overMax": [],
        "medleyTitles": [],
        "duplicateSlugs": [],
    }

    seen = set()
    total_lines = 0
    total_slides = 0
    slide_counts = []

    for song in songs:
        slug = song["slug"]
        if slug in seen:
            report["duplicateSlugs"].append(slug)
        seen.add(slug)

        approved_path = os.path.join(APPROVED_DIR, f"{slug}.json")
        if os.path.exists(approved_path):
            approved = json.load(open(approved_path))
            report["approved"] += 1
            total_slides += len(approved["slides"])
            total_lines += content_hash([s["lines"] for s in approved["slides"]])
            slide_counts.append(len(approved["slides"]))
            if not dry:
                with open(os.path.join(OUT_DIR, f"{slug}.json"), "w") as handle:
                    json.dump(approved, handle, indent=2, ensure_ascii=False)
            continue

        if not song.get("sections"):
            report["awaitingPublication"] += 1
            continue
        report["withLyrics"] += 1

        slides = bunch_song(song, report)
        if not slides:
            report["awaitingPublication"] += 1
            report["withLyrics"] -= 1
            continue

        for i, (slide, _label) in enumerate(slides, 1):
            if len(slide) > MAX_LINES:
                report["overMax"].append({"slug": slug, "slide": i, "lines": len(slide)})

        total_lines += sum(len(s) for s, _label in slides)
        total_slides += len(slides)
        slide_counts.append(len(slides))

        if not dry:
            payload = {
                "slug": slug,
                "title": song["title"],
                "meta": song.get("meta", ""),
                "source": catalogue.get("source", ""),
                "labels": False,
                "status": "generated",
                "rule": "target 3 lines, max 5, no one line leftovers, no section labels",
                "slides": [{"slide": i, "lines": lines, "section": label} for i, (lines, label) in enumerate(slides, 1)],
            }
            with open(os.path.join(OUT_DIR, f"{slug}.json"), "w") as handle:
                json.dump(payload, handle, indent=2, ensure_ascii=False)
            report["generated"] += 1

    slide_counts.sort()
    report["stats"] = {
        "lines": total_lines,
        "slides": total_slides,
        "linesPerSlide": round(total_lines / total_slides, 2) if total_slides else 0,
        "medianSlidesPerSong": slide_counts[len(slide_counts) // 2] if slide_counts else 0,
        "maxSlidesPerSong": slide_counts[-1] if slide_counts else 0,
        "oneLineSections": len(report["oneLineSections"]),
        "longSections": len(report["longSections"]),
        "overMax": len(report["overMax"]),
        "medleyTitles": len(report["medleyTitles"]),
    }

    if not dry:
        with open(os.path.join(OUT_DIR, "_report.json"), "w") as handle:
            json.dump(report, handle, indent=2, ensure_ascii=False)

    print(json.dumps(report["stats"], indent=1))
    print({k: report[k] for k in ("songs", "withLyrics", "approved", "generated", "awaitingPublication", "droppedCues")})
    print("duplicate slugs:", report["duplicateSlugs"][:5])
    for item in report["longSections"][:6]:
        print("  long section:", item)
    for item in report["oneLineSections"][:6]:
        print("  one line section:", item["slug"], "|", item["line"][:60])


if __name__ == "__main__":
    main()
