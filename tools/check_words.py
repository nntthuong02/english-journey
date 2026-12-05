"""Validate CT01 vocabulary and print a compact coverage summary.

Run from any directory with: py -I tools/check_words.py
"""

import json
import re
import sys
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
VALID_POS = {
    "noun", "verb", "adjective", "phrase", "number", "pronoun",
    "preposition", "determiner", "conjunction", "interjection", "question",
}
VALID_KINDS = {"object", "scene", "none"}
REQUIRED = {
    "id", "word", "topic", "pack", "pos", "ipa", "syllables",
    "phonicsFocus", "vi", "example", "image", "audio",
    "confusables", "level",
}


def load_json(relative):
    with (ROOT / relative).open(encoding="utf-8") as stream:
        return json.load(stream)


def fail(message, errors):
    errors.append(message)


def check():
    errors = []
    topics = load_json("data/topics.json")
    words = load_json("data/words.json")
    if not isinstance(topics, list) or len(topics) != 24:
        fail("topics.json must contain 24 topics", errors)
    if not isinstance(words, list) or len(words) != 500:
        fail("words.json must contain 500 words", errors)
    topic_ids = {topic.get("id") for topic in topics if isinstance(topic, dict)}
    if len(topic_ids) != len(topics):
        fail("duplicate topic ID", errors)
    ids = [word.get("id") for word in words if isinstance(word, dict)]
    if len(ids) != len(words) or len(set(ids)) != len(ids):
        fail("missing or duplicate word ID", errors)
    known_ids = set(ids)
    for index, word in enumerate(words, 1):
        if not isinstance(word, dict):
            fail(f"word {index}: expected object", errors)
            continue
        missing = REQUIRED - word.keys()
        if missing:
            fail(f"word {index}: missing {', '.join(sorted(missing))}", errors)
            continue
        wid = word["id"]
        expected_id = re.sub(r"[^a-z0-9]+", "_", word["word"].lower().replace("'", "")).strip("_")
        if wid != expected_id:
            fail(f"{wid}: ID should be {expected_id}", errors)
        if word["topic"] not in topic_ids:
            fail(f"{wid}: unknown topic {word['topic']}", errors)
        if word["pack"] != "core" or word["pos"] not in VALID_POS or word["level"] not in (1, 2, 3):
            fail(f"{wid}: invalid pack, pos or level", errors)
        if not isinstance(word["ipa"], str) or not word["ipa"].startswith("/") or not word["ipa"].endswith("/"):
            fail(f"{wid}: invalid IPA field", errors)
        if not isinstance(word["syllables"], list) or not word["syllables"]:
            fail(f"{wid}: missing syllables", errors)
        if not isinstance(word["phonicsFocus"], list) or not 1 <= len(word["phonicsFocus"]) <= 2:
            fail(f"{wid}: invalid phonicsFocus", errors)
        if not isinstance(word["vi"], str) or not word["vi"].strip():
            fail(f"{wid}: missing Vietnamese meaning", errors)
        example = word["example"]
        if not isinstance(example, dict) or not {"id", "en", "vi"} <= example.keys():
            fail(f"{wid}: incomplete example", errors)
        else:
            if example["id"] != f"s_{wid}_1":
                fail(f"{wid}: incorrect example ID", errors)
            if len(example["en"].split()) > 7 or not example["en"].strip():
                fail(f"{wid}: example exceeds seven words or is empty", errors)
            if not example["vi"].strip():
                fail(f"{wid}: missing example translation", errors)
        image = word["image"]
        if not isinstance(image, dict) or not {"kind", "hint", "file"} <= image.keys():
            fail(f"{wid}: incomplete image", errors)
        else:
            if image["kind"] not in VALID_KINDS or image["file"] != wid:
                fail(f"{wid}: invalid image kind or file", errors)
            if not 8 <= len(image["hint"].split()) <= 20:
                fail(f"{wid}: image hint must have 8–20 words", errors)
        audio = word["audio"]
        if not isinstance(audio, dict) or audio.get("normal") != f"audio/words/{wid}.mp3" or audio.get("slow") != f"audio/words/{wid}_slow.mp3":
            fail(f"{wid}: invalid audio paths", errors)
        confusables = word["confusables"]
        if not isinstance(confusables, list) or not 1 <= len(confusables) <= 3 or len(set(confusables)) != len(confusables):
            fail(f"{wid}: invalid confusables", errors)
        else:
            for other in confusables:
                if other not in known_ids or other == wid:
                    fail(f"{wid}: invalid confusable {other}", errors)

    # Compare the actual word sequence with the source of truth, not just totals.
    curriculum = (ROOT / "docs/02_CURRICULUM.md").read_text(encoding="utf-8")
    expected = []
    for match in re.finditer(r"^\| T(\d\d) \| [^|]+ \| (\d+) \| [^|]+ \| ([^|]+) \|$", curriculum, re.MULTILINE):
        topic = "t" + match.group(1)
        entries = [item.strip() for item in match.group(3).split(",")]
        if len(entries) != int(match.group(2)):
            fail(f"{topic}: curriculum count differs from listed words", errors)
        expected.extend((topic, entry) for entry in entries)
    actual = [(word.get("topic"), word.get("word")) for word in words if isinstance(word, dict)]
    if actual != expected:
        mismatch = next((i for i, pair in enumerate(zip(actual, expected), 1) if pair[0] != pair[1]), None)
        fail(f"word sequence differs from curriculum at item {mismatch or 'end'}", errors)

    if errors:
        for error in errors:
            print("ERROR:", error)
        return 1
    counts = Counter(word["topic"] for word in words)
    kinds = Counter(word["image"]["kind"] for word in words)
    print(f"PASS: {len(topics)} topics, {len(words)} words, {len(ids)} unique word IDs")
    for topic in topics:
        print(f"{topic['id']}: {counts[topic['id']]}")
    print("image.kind: " + ", ".join(f"{kind}={kinds[kind]}" for kind in ("object", "scene", "none")))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(check())
    except (OSError, ValueError, TypeError) as error:
        print(f"ERROR: {error}")
        sys.exit(1)
