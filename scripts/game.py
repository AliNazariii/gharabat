#!/usr/bin/env python3
"""Check the independently edited question bank against the book's groups and keys."""

import json
import re
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "public" / "data"
# The chapter analyses give the answer in prose. Each character is one answer.
# A slash introduces a second answer credited by the author.
CHAPTER_KEYS = {
    "words": "1313124434231",
    "sentences": "24214243132214131313",
    "keywords": "14112113131113322414421131323131/3223222/432222323413131",
    "love": "23243412141424133212421244311321442121432113214112",
    "mystic": "12143332224323244232342113221441443142413413121443",
    "didactic": "43311423214121124313432413241341124412121413444214",
}


def chapter_key(sequence):
    return [set(map(int, re.findall(r"\d", item))) for item in re.findall(r"\d(?:/\d)?", sequence)]


def load(name):
    return json.loads((DATA / (name + ".json")).read_text(encoding="utf-8"))


def verify():
    book, game = load("book"), load("game")
    topics = {t["id"]: t for section in book["sections"] for t in section["topics"]}
    groups = {g["id"]: g for g in game["groups"]}
    expected_groups = set(CHAPTER_KEYS) | {f"pack-{i:02}" for i in range(1, 31)}
    assert len(groups) == len(game["groups"]) and set(groups) == expected_groups
    by_group = {key: [] for key in expected_groups}
    for q in game["questions"]:
        by_group[q["group"]].append(q)
    for key, group in groups.items():
        question_source = topics[group["questionTopic"]]["text"].splitlines()
        answer_source = topics[group["answerTopic"]]["text"].splitlines()
        if key in CHAPTER_KEYS:
            answers = chapter_key(CHAPTER_KEYS[key])
        else:
            pairs = re.findall(r"(\d+)\s*←\s*(\d+(?: و \d+)?)", answer_source[0])
            assert [int(number) for number, _ in pairs] == list(range(1, 10)), key
            answers = [set(map(int, re.findall(r"\d+", raw))) for _, raw in pairs]
        items = by_group[key]
        assert len(items) == len(answers), key
        for number, (q, expected) in enumerate(zip(items, answers), 1):
            ident = f"{key}-{number:02}"
            assert q["number"] == number and q["id"] == ident, ident
            assert q["stem"].strip() and q["analysis"].strip(), ident
            assert set(q["correct"]) == expected and expected <= {1, 2, 3, 4}, ident
            for field, source in (("question", question_source), ("answer", answer_source)):
                assert 1 <= q[field + "Line"] <= q[field + "EndLine"] <= len(source), ident
                if number < len(items):
                    assert q[field + "EndLine"] < items[number][field + "Line"], ident
            if q["playable"]:
                assert len(q["options"]) == len(set(q["options"])) == 4, ident
                assert all(isinstance(opt, str) and opt.strip() for opt in q["options"]), ident
            else:
                assert q["reason"].strip(), ident
    assert len(game["questions"]) == 505
    return sum(q["playable"] for q in game["questions"])


if __name__ == "__main__":
    print(f"505 numbered questions checked · {verify()} available for play")
