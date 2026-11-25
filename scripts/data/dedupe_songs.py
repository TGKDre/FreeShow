#!/usr/bin/env python3
"""Collapse the LoveWorld catalogue to one entry per song.

Two entries are the same song when either:
  - their lyric text is identical once case and punctuation are stripped, or
  - their lyric text overlaps by 70% or more (four word shingles, Jaccard).

Among duplicates the most updated entry wins:
  1. the newest era, from an explicit year in the metadata, else inferred from the Praise Night number
     (1 to 20 reads as 2024, 21 to 27 as 2025, 28 and up as 2026, which is what the catalogue's own
     co-occurrences show),
  2. then the more complete lyrics, by line count,
  3. then the longer text.

An entry whose bunching Andre has approved always beats a generated one, so his ear survives a rerun.

Writes:
  assets/data/song-dedup.json     keeper, dropped, reason and scores for every cluster
  assets/data/songs-unique.json   the kept songs, one row per song
  assets/data/bunched-duplicates/ dropped bunched files, moved not deleted

Usage:
    python3 scripts/data/dedupe_songs.py            # write and move
    python3 scripts/data/dedupe_songs.py --dry-run  # report only
"""

import collections
import itertools
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CATALOGUE = os.path.join(ROOT, "assets", "data", "loveworld-songs.json")
BUNCHED = os.path.join(ROOT, "assets", "data", "bunched")
APPROVED = os.path.join(ROOT, "assets", "data", "bunched-approved")
DUPLICATES = os.path.join(ROOT, "assets", "data", "bunched-duplicates")

SIMILARITY = 0.7
SHINGLE = 4
PRAISE_NIGHT_ERA = [(20, 2024), (27, 2025), (99, 2026)]


def lyric_lines(song):
    return [line for section in song.get("sections", []) for line in section.get("lines", [])]


def normalise(song):
    text = " ".join(lyric_lines(song)).lower()
    text = re.sub(r"[^a-z0-9' ]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def shingles(text):
    words = text.split()
    return {" ".join(words[i : i + SHINGLE]) for i in range(max(0, len(words) - SHINGLE + 1))}


def era(song):
    years = re.findall(r"\b(20\d{2})\b", song.get("meta", ""))
    if years:
        return max(int(y) for y in years)
    match = re.search(r"praise night (\d+)", song.get("meta", "").lower())
    if match:
        number = int(match.group(1))
        for ceiling, year in PRAISE_NIGHT_ERA:
            if number <= ceiling:
                return year
    return 0


def recency(song, record):
    return (era(song), len(lyric_lines(song)), len(record["text"]))


def main():
    dry = "--dry-run" in sys.argv
    catalogue = json.load(open(CATALOGUE))
    songs = [s for s in catalogue["songs"] if s.get("sections") and any(section.get("lines") for section in s["sections"])]

    records = []
    for song in songs:
        text = normalise(song)
        records.append({"song": song, "text": text, "sh": shingles(text)})

    parent = list(range(len(records)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    exact = collections.defaultdict(list)
    for i, record in enumerate(records):
        exact[record["text"]].append(i)
    for ids in exact.values():
        for other in ids[1:]:
            union(ids[0], other)

    index = collections.defaultdict(list)
    for i, record in enumerate(records):
        for shingle in record["sh"]:
            index[shingle].append(i)
    for ids in index.values():
        if not 2 <= len(ids) <= 30:
            continue
        for a, b in itertools.combinations(ids, 2):
            A, B = records[a]["sh"], records[b]["sh"]
            if A and B and len(A & B) / len(A | B) >= SIMILARITY:
                union(a, b)

    clusters = collections.defaultdict(list)
    for i in range(len(records)):
        clusters[find(i)].append(i)

    manifest = {"entries": len(songs), "clusters": 0, "kept": 0, "dropped": 0, "moved": [], "decisions": []}

    for ids in clusters.values():
        if len(ids) == 1:
            manifest["kept"] += 1
            continue

        manifest["clusters"] += 1

        def rank(i):
            song = records[i]["song"]
            approved = os.path.exists(os.path.join(APPROVED, f"{song['slug']}.json"))
            return (1 if approved else 0, *recency(song, records[i]))

        winner = max(ids, key=rank)
        winners = [i for i in ids if rank(i) == rank(winner)]
        keeper = sorted(winners, key=lambda i: records[i]["song"]["slug"])[0]

        dropped = [i for i in ids if i != keeper]
        manifest["kept"] += 1
        manifest["dropped"] += len(dropped)
        manifest["decisions"].append(
            {
                "keep": records[keeper]["song"]["slug"],
                "keepTitle": records[keeper]["song"]["title"],
                "keepMeta": records[keeper]["song"]["meta"],
                "keepEra": era(records[keeper]["song"]),
                "drop": [{"slug": records[i]["song"]["slug"], "title": records[i]["song"]["title"], "meta": records[i]["song"]["meta"], "era": era(records[i]["song"])} for i in dropped],
                "tie": len(winners) > 1,
            }
        )

        for i in dropped:
            slug = records[i]["song"]["slug"]
            source = os.path.join(BUNCHED, f"{slug}.json")
            if not dry and os.path.exists(source):
                os.makedirs(DUPLICATES, exist_ok=True)
                os.replace(source, os.path.join(DUPLICATES, f"{slug}.json"))
                manifest["moved"].append(slug)

    unique = [records[i]["song"] for i in (find(x) for x in range(len(records))) if i == find(i)]
    # keep one row per cluster: rebuild from decisions so the output is exact
    kept_slugs = {d["keep"] for d in manifest["decisions"]} | {
        records[i]["song"]["slug"] for i in range(len(records)) if len(clusters[find(i)]) == 1
    }

    manifest["totalUnique"] = len(kept_slugs)
    manifest["duplicateTitles"] = collections.Counter(records[i]["song"]["title"] for i in range(len(records)))
    manifest["duplicateTitles"] = {k: v for k, v in manifest["duplicateTitles"].items() if v > 1}

    if not dry:
        json.dump(manifest, open(os.path.join(ROOT, "assets", "data", "song-dedup.json"), "w"), indent=2, ensure_ascii=False)
        json.dump(
            [{"slug": s["slug"], "title": s["title"], "meta": s["meta"]} for s in songs if s["slug"] in kept_slugs],
            open(os.path.join(ROOT, "assets", "data", "songs-unique.json"), "w"),
            indent=2,
            ensure_ascii=False,
        )

    print(json.dumps({k: manifest[k] for k in ("entries", "clusters", "kept", "dropped", "totalUnique")}, indent=1))
    print("moved:", len(manifest["moved"]), "| ties broken by completeness:", sum(1 for d in manifest["decisions"] if d["tie"]))
    for decision in manifest["decisions"][:5]:
        print(f'  keep {decision["keepTitle"]} ({decision["keepMeta"][:34]})  drops {len(decision["drop"])}')


if __name__ == "__main__":
    main()
