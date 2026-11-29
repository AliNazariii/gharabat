#!/usr/bin/env python3
"""Build the Persian topic library from the sectioned Markdown edition."""
import argparse
import json
import re
from pathlib import Path

PUBLIC = Path(__file__).resolve().parents[1] / "public"
SECTIONS = [
    ("front", "آغاز کتاب", "01-front-matter.md"),
    ("reading", "چگونه بیت‌ها را بخوانیم؟", "02-how-to-read/00-introduction.md"),
    ("words", "چگونه بیت‌ها را بخوانیم؟", "02-how-to-read/01-words.md"),
    ("sentences", "چگونه بیت‌ها را بخوانیم؟", "02-how-to-read/02-sentences.md"),
    ("keywords", "چگونه بیت‌ها را بخوانیم؟", "02-how-to-read/03-keywords.md"),
    ("meaning", "چگونه بیت‌ها را معنا کنیم؟", "03-how-to-interpret/00-introduction.md"),
    ("love", "چگونه بیت‌ها را معنا کنیم؟", "03-how-to-interpret/01-love-poetry.md"),
    ("mystic", "چگونه بیت‌ها را معنا کنیم؟", "03-how-to-interpret/02-mystic-poetry.md"),
    ("didactic", "چگونه بیت‌ها را معنا کنیم؟", "03-how-to-interpret/03-didactic-poetry.md"),
    ("questions", "سنجش و پاسخ", "04-assessments/01-questions.md"),
    ("answers", "سنجش و پاسخ", "04-assessments/02-answers.md"),
    ("appendix", "پیوست", "05-appendix-and-afterword.md"),
]
ANCHOR = re.compile(r'<a id="([\w-]+)"></a>')
DIVIDER = re.compile(r'^> \[[^\]]+\]\([^)]+\)$')
SECTION_LINK = re.compile(r'^\[.+?\]\([^)]*\.md(?:#[^()]*)?\)$')
NUMBERED = re.compile(r'^\d+\.\s+')
NUMBERED_TOPIC = re.compile(r'(words|sentences|keywords|love|mystic|didactic)-\d+')

# These passages carry a sentence across an editorial divider in this edition.
# The other dividers separate paragraphs, examples, exercises or endnotes.
CONTINUED_TEXT = (
    ("آستین کوتاه", "می‌پوشیدند"),
    ("اگر نادان", "جایگاه دانا"),
    ("از میان افرد", "تروتمند برگزین"),
)


def join_text(parts):
    text = parts[0]
    for part in parts[1:]:
        continuing = any(text.endswith(left) and part.startswith(right)
                         for left, right in CONTINUED_TEXT)
        text += (" " if continuing else "\n\n") + part
    return text


def parse_section(source, section_id, group):
    lines = source.read_text(encoding="utf-8").splitlines()
    section = {"id": section_id, "title": lines[0][2:], "group": group, "topics": []}
    topic_id = f"{section_id}-intro"
    title = section["title"]
    anchor = None
    heading_count = 0
    parts = []
    buffer = []

    def finish_part():
        text = "\n".join(buffer).strip()
        if text:
            parts.append(text)
        buffer.clear()

    def finish_topic():
        finish_part()
        if parts:
            section["topics"].append({"id": topic_id, "title": title, "text": join_text(parts)})
        parts.clear()

    for line in lines[1:]:
        line = line.rstrip()
        if DIVIDER.fullmatch(line):
            finish_part()
        elif match := ANCHOR.fullmatch(line):
            anchor = match[1]
        elif line.startswith("## ") and (anchor or section_id in {"front", "appendix"}):
            finish_topic()
            heading_count += 1
            suffix = anchor.removeprefix("topic-") if anchor else f"part-{heading_count}"
            topic_id = f"{section_id}-{suffix}"
            title = NUMBERED.sub("", line[3:])
            anchor = None
        elif not SECTION_LINK.fullmatch(line):
            buffer.append(line.replace("**", ""))
    finish_topic()
    return section


def contents_section(sections):
    groups = []
    for section in sections:
        titles = [topic["title"] for topic in section["topics"] if NUMBERED_TOPIC.fullmatch(topic["id"])]
        if titles:
            groups.append("\n".join([section["title"], *titles]))
    groups.extend(["تست‌های سنجشی", "پاسخ تست‌های سنجشی"])
    return {"id": "contents", "title": "فهرست کتاب", "group": "آغاز کتاب", "topics": [{
        "id": "contents-pages", "title": "فهرست مباحث", "text": "\n\n".join(groups)
    }]}


def appendix_references(section):
    grades = {"دهم": 10, "یازدهم": 11, "دوازدهم": 12}
    references = []
    for topic in section["topics"]:
        grade = next((grades[word] for word in topic["title"].split() if word in grades), None)
        if grade is None:
            continue
        lesson = None
        for line in topic["text"].splitlines():
            if line.startswith("### "):
                lesson = line[4:]
            elif line.startswith("|") and lesson:
                number, *cells = (cell.strip() for cell in line.strip("|").split("|"))
                if number and not number.isdecimal():
                    continue
                if len(cells) != 3:
                    raise ValueError(f"Expected three concept columns in {lesson}: {line}")
                ids = [f"{group}-{int(n):02}" for group, cell in
                       zip(("love", "mystic", "didactic"), cells)
                       for n in re.findall(r"\d+", cell)]
                references.append({"grade": grade, "lesson": lesson, "number": int(number) if number else None,
                                   "topicIds": ids})
            elif match := re.fullmatch(r"(.*?): مفهوم شمارهٔ (\d+) (عارفانه|تعلیمی)", line):
                group = "mystic" if match[3] == "عارفانه" else "didactic"
                references.append({"grade": grade, "lesson": match[1], "number": None,
                                   "topicIds": [f"{group}-{int(match[2]):02}"]})
    return references


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Folder containing the sectioned Markdown files")
    args = parser.parse_args()
    sections = [parse_section(args.source / path, sid, group) for sid, group, path in SECTIONS]
    sections.insert(1, contents_section(sections))
    topics = {topic["id"]: topic for section in sections for topic in section["topics"]}
    # Corrections retain the existing line addresses used by the map and the game.
    edits = json.loads(Path(__file__).with_name("book_edits.json").read_text(encoding="utf-8"))
    for tid, corrections in edits.items():
        lines = topics[tid]["text"].split("\n")
        for line, original, corrected in corrections:
            if lines[line - 1] not in (original, corrected):
                raise ValueError(f"Source passage changed: {tid}, line {line}")
            lines[line - 1] = corrected
        topics[tid]["text"] = "\n".join(lines)
    for sid, count in [("love", 51), ("mystic", 45), ("didactic", 58), ("words", 4),
                       ("sentences", 19), ("keywords", 29)]:
        assert all(f"{sid}-{n:02}" in topics for n in range(1, count + 1))
    for n in range(1, 31):
        assert {f"questions-pack-{n:02}", f"answers-pack-{n:02}"} <= topics.keys()
    references = appendix_references(sections[-1])
    assert all(tid in topics for ref in references for tid in ref["topicIds"])
    data_dir = PUBLIC / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    (data_dir / "book.json").write_text(
        json.dumps({"sections": sections, "references": references}, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8")
    print(f"{len(sections)} sections · {len(topics)} entries")


if __name__ == "__main__":
    main()
