"""Build the exploration index from the library, its keyed questions and checked couplets."""
import hashlib
from difflib import SequenceMatcher
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

from discover_readings import READINGS, DISPUTES, RESTORED_ANALYSIS, EMBEDDED_OPTIONS, PAUSE, READING_TEXT, COMPARISONS

DATA = Path(__file__).resolve().parents[1] / "public" / "data"
CONCEPT = re.compile(r"(love|mystic|didactic)-\d+$")
DIGITS = "۰۱۲۳۴۵۶۷۸۹"
TO_FA = str.maketrans("0123456789", DIGITS)
LETTERS = re.compile(r"[آ-غف-ی]")
MARKS = str.maketrans({"ك": "ک", "ي": "ی", "ى": "ی", "ۀ": "ه", "ة": "ه", "أ": "ا", "إ": "ا"})
SEPARATOR = re.compile(r"\s*[/|]\s*")
PREFIX = re.compile(r"^(?:[\s«(]+)?(?:[۰-۹0-9]+[).:\s-]+|(?:الف|ب|ج|د)[).]\s*)")
PROSE = re.compile(r"معنای (?:بیت|مصراع|واژه|عبارت)|مفهوم (?:بیت|عبارت|محوری)|سوال|سوّال|گزینه|مصراع (?:نخست|اول|دوم)|کدام (?:بیت|عبارت|گزینه)|تمرین:|یعنی|به معنای|مثال:|(?<!\w)(?:پس|پاسخ|نکته|سوال)\s*:")
POETS = sorted(("شیخ محمود شبستری|محمود شبستری|خواجوی کرمانی|وحشی بافقی|اوحدی مراغه‌ای|سلمان ساوجی|"
    "ابوسعید ابوالخیر|صائب تبریزی|رهی معیری|کلیم کاشانی|محتشم کاشانی|فیض کاشانی|حزین لاهیجی|"
    "امیرخسرو دهلوی|فرخی سیستانی|سهراب سپهری|قیصر امین‌پور|فریدون توللی|احمد شاملو|نیما یوشیج|"
    "پروین اعتصامی|اقبال لاهوری|فرخی یزدی|میرزاده عشقی|خاقانی شروانی|شهریار|سعدی|حافظ|مولانا|مولوی|"
    "فردوسی|نظامی|ناصرخسرو|عطار|سنایی|انوری|خیام|سایه|جامی|خاقانی|بهار|عراقی|رودکی|صائب|اوحدی|وحشی|"
    "سمدی|حافط|حافظط|مولان|حانظ|معدی|حافظد|سعدای|سهدی|سدی|حانظط|سیدی|سندی|حالظ|مولاتا|سعدو|"
    "سبدی|حابظ|حاففد|سافظ|حانط|حااظط|حالظط|سمعدی|فربوسی|سمدو|نطامی|حااط|بوستان|گلستان|سمی|صانب تبریزی|"
    "وحشی باققی|وحشی بانقی|رهی ممیری|انب تبریزی|ناس رخسرو|سمه‌ی|حزین لامیجی").split("|"), key=len, reverse=True)
POET_AT_END = re.compile(r"\s+(?:" + "|".join(map(re.escape, POETS)) + r")\s*$")
# Names are removed only from teaching passages that print attributions.
# A poet's pen name can be the last word of the verse itself in a question.
SCHOOL_TAG = re.compile(r"[\s(]+(?:ا?فارس[یي]?\s*(?:[دبی][^ ]{1,9})|آزمون سراسری|ریاضی\s*[-–]|تجربی\s*[-–]|هنر\s*[-–]).*$")
QUOTE_END = ' «»“”\'"\t'
ROLE = {"questions": "در پرسش‌های سنجشی", "answers": "در پاسخ تحلیلی",
        "words": "در آموزش واژه‌ها", "sentences": "در آموزش جمله‌ها", "keywords": "در آموزش واژهٔ کلیدی"}


def normalized(text):
    text = unicodedata.normalize("NFKC", text).translate(MARKS)
    return "".join(ch for ch in text if LETTERS.fullmatch(ch) and unicodedata.category(ch).startswith("L"))


def number(value):
    return str(value).translate(TO_FA)


def split_verse(line, credited=False):
    fused = re.search(r"\s{2,}(?=[۱1]\))",line)
    if fused:
        line = line[fused.end():]
    raw = line
    # A stem sometimes quotes an entire couplet and continues with a question.
    # Only the quotation is verse. The original complete line remains its evidence.
    quoted = [m[1] for m in re.finditer(r"«([^«»]+)»",line) if re.search(r"[/|]",m[1])]
    if not quoted and "»" in line and line.find("»") > max(line.find("/"),line.find("|")):
        # The opening quotation mark is occasionally absent. Drop the enclosing
        # test wording only when a closing quote is followed by the question.
        cut,rest = line.split("»",1)
        if re.search(r"بیت|معنا|مصراع|تناسب|مفهوم|کدام|گزینه",rest):
            line = re.sub(r"^(?:[۰-۹]\s*)?(?:در\s+)?بیت\s+","",cut.strip())
    if len(quoted) == 1:
        line = quoted[0]
    elif re.search(r"(?:در\s*بیت|مفهوم|[اب]یات|بیت)\s*«",line):
        return None
    if not re.search(r"[/|]",line) and re.match(r"^\s*[۰-۹1-4][).(\s]",raw) and line.count(" ! ") == 1:
        line = line.replace(" ! "," / ")
    if len(line) > 230 or line.count("/") + line.count("|") != 1 or PROSE.search(line):
        return None
    if re.search(r"در بیت (?:اول|دوم|سوم|چهارم|نخست)|-\+|<-|->|[=<>{}]|حذف به قرینه|قرین[هة] (?:لفظی|معنایی)|فراهم کرده است|ضمایر پیوسته|-- گزین|به عنوان زکات به من",line):
        return None
    a, b = SEPARATOR.split(line)
    a = PREFIX.sub("", a).strip(QUOTE_END)
    b = SCHOOL_TAG.sub("", b).strip(QUOTE_END)
    b = re.sub(r"\s+\([^()]*\)?$","",b).rstrip()
    a = re.sub(r"^(?:الف|ب|ج|د)\s*[-ـ]\s*","",a)
    a = re.sub(r"^[\[)\s:]+","",a)
    if credited:
        b = POET_AT_END.sub("", b)
    a, b = a.strip(QUOTE_END), b.strip(QUOTE_END)
    if (len(normalized(a)) < 9 or len(normalized(b)) < 9 or max(len(a), len(b)) > 104
            or len(a.split()) < 3 or len(b.split()) < 3 or re.search(r"[:←→=\\]|\d{2}", a + b)):
        return None
    return a, b


def role(topic_id, section):
    if topic_id.endswith("-answers") or section == "answers":
        return "در پاسخ تحلیلی"
    if topic_id.endswith("-practice") or section == "questions":
        return "در پرسش کتاب"
    if CONCEPT.fullmatch(topic_id):
        return "در این مبحث"
    return ROLE.get(section, "در متن کتاب")


def stable_id(a, b):
    return "b-" + hashlib.sha256((normalized(a) + "/" + normalized(b)).encode()).hexdigest()[:14]


class Index:
    def __init__(self, book, checked):
        self.topics = {t["id"]: t for s in book["sections"] for t in s["topics"]}
        self.section = {t["id"]: s["id"] for s in book["sections"] for t in s["topics"]}
        self.nodes = {i: {"id": i, "label": t["title"], "type": "topic", "topicId": i}
                      for i, t in self.topics.items()}
        self.edges, self.occurrences, self.at_line = [], defaultdict(list), {}
        self.by_first, self.by_second = defaultdict(list), defaultdict(list)
        self.by_fragment = defaultdict(set)
        self.edge_ids = set()
        self.disputed = {f"{g}-{n:02}" for g,n,*_ in DISPUTES}
        for v in checked:
            self.register(v["a"], v["b"], v["id"], v.get("poet"))
        self.index_text()
        # The proofread collection also contains verses whose line breaks in the
        # library differ from the printed layout. Only anchor a match to actual text.
        for v in checked:
            if any(o["topicId"] == v["topicId"] for o in self.occurrences[v["id"]]):
                continue
            lines = self.topics[v["topicId"]]["text"].splitlines()
            a, b = normalized(v["a"]), normalized(v["b"])
            for i, ln in enumerate(lines, 1):
                span = "\n".join(lines[i-1:i+1])
                if a[:12] in normalized(ln) and b[:12] in normalized(span):
                    self.add_occurrence(v["id"], v["topicId"], i, span)
                    break
        self.appendix(book["references"])

    def register(self, a, b, node_id=None, poet=None):
        nid = node_id or stable_id(a, b)
        node = {"id": nid, "type": "verse", "label": a, "a": a, "b": b}
        if poet:
            node["poet"] = poet
        self.nodes[nid] = node
        self.by_first[normalized(a)].append(nid)
        self.by_second[normalized(b)].append(nid)
        for key in self.fragments(normalized(a),normalized(b)):
            self.by_fragment[key].add(nid)
        return nid

    @staticmethod
    def fragments(a,b):
        return (a[:7], a[-7:], b[:7], b[4:11])

    def match(self, a, b):
        x, y = normalized(a), normalized(b)
        def corresponding(first, second):
            # An exact hemistich plus agreement through the entire shorter
            # hemistich allows for a printed credit or a footnote at its end.
            smaller, larger = sorted((first, second), key=len)
            return smaller == larger or len(smaller) >= 14 and len(larger)-len(smaller) <= 20 and larger.startswith(smaller)
        for nid in self.by_first.get(x, []):
            if corresponding(normalized(self.nodes[nid]["b"]), y):
                return nid
        for nid in self.by_second.get(y, []):
            if corresponding(normalized(self.nodes[nid]["a"]), x):
                return nid
        # Identify different transcriptions of the same two lines. The match
        # must agree in both halves independently. Preserve every original
        # wording in its occurrence. Never use this to infer semantic affinity.
        candidates = set().union(*(self.by_fragment.get(key, set()) for key in self.fragments(x,y)))
        matches = []
        for nid in sorted(candidates):
            aa,bb = (normalized(self.nodes[nid][k]) for k in ("a","b"))
            if min(len(x),len(y),len(aa),len(bb)) < 12:
                continue
            first = SequenceMatcher(None,x,aa,autojunk=False).ratio()
            if first < .88:
                continue
            second = SequenceMatcher(None,y,bb,autojunk=False).ratio()
            if corresponding(bb,y):
                second = max(second,.94)
            if second >= .89 and first * second >= .85:
                matches.append(nid)
        return matches[0] if len(matches)==1 else None

    def edge(self, source, target, kind, label, topic_id, quote, line):
        key = source, target, kind, topic_id, line
        if key not in self.edge_ids and source != target:
            self.edge_ids.add(key)
            self.edges.append({"from": source, "to": target, "kind": kind, "label": label,
                               "topicId": topic_id, "quote": quote, "line": line})

    def add_occurrence(self, nid, tid, line, quote):
        if (tid, line) in self.at_line:
            return
        self.at_line[tid, line] = nid
        label = role(tid, self.section[tid])
        self.occurrences[nid].append({"topicId": tid, "role": label, "quote": quote, "line": line})
        self.edge(tid, nid, "occurrence", label + " آمده است", tid, quote, line)

    def index_text(self):
        for tid, t in self.topics.items():
            for i, ln in enumerate(t["text"].splitlines(), 1):
                pair = split_verse(ln, self.section[tid] not in {"questions","answers"} and "-practice" not in tid)
                if pair:
                    nid = self.match(*pair) or self.register(*pair)
                    self.add_occurrence(nid, tid, i, ln)

    def appendix(self, references):
        anchors = {}
        for part in range(1,5):
            tid = "appendix-part-" + str(part)
            grade = min(12, part+9)
            for i, ln in enumerate(self.topics[tid]["text"].splitlines(), 1):
                if ln.startswith("### "):
                    lesson = ln[4:]
                elif m := re.match(r"^\| (\d+) \|", ln):
                    anchors[grade, lesson, int(m[1])] = tid, ln, i
                elif ln.startswith("|  |"):
                    anchors[grade, lesson, None] = tid, ln, i
                elif ": مفهوم شماره" in ln:
                    anchors[grade, ln.split(":")[0], None] = tid, ln, i
        for row in references:
            if not row["topicIds"]:
                continue
            grade, lesson, num = row["grade"], row["lesson"], row["number"]
            tid, quote, i = anchors[grade, lesson, num]
            nid = f"ref-{grade}-{i}-{tid[-1]}"
            label = f"فارسی {number(grade)}، {lesson}" + ("، بیت " + number(num) if num else "")
            self.nodes[nid] = {"id": nid, "label": label, "type": "reference", "topicId": tid}
            for target in row["topicIds"]:
                self.edge(nid, target, "appendix", "تطبیق در پیوست کتاب", tid, quote, i)

    def contextual_relations(self):
        q, a = "questions-pack-28", "answers-pack-28"
        phrase = "phrase-harekat"
        self.nodes[phrase] = {"id": phrase, "label": "از تو حرکت از خدا برکت", "type": "phrase", "topicId": q}
        source_lines = self.topics[q]["text"].splitlines()
        self.edge(q,phrase,"occurrence","در صورت سؤال ۲",q,source_lines[6],7)
        analysis = self.topics[a]["text"].splitlines()
        for i, kind, label in [(10,"contrast","تقابل در پاسخ کتاب"), (11,"affinity","تناسب در پاسخ کتاب")]:
            nid = self.at_line[q,i]
            first, second = split_verse(source_lines[i-1])
            self.nodes[nid].update(a=first,b=second,label=first)
            self.edge(phrase, nid, kind, label, a, analysis[5], 6)
        self.edge(self.at_line[q,24], self.at_line[q,25], "affinity", "مفهوم مشترک در پاسخ کتاب",
                  a, "\n".join(analysis[33:37]), 34)
        return phrase

    def link_game(self, game):
        groups = {g["id"]: g for g in game["groups"]}
        references = re.compile(r"مفهوم\s+([۰-۹0-9]{1,2})(?:\s+ادب[یبی]ات\s+(عاشقانه|عارفانه|عرفانی|تعلیمی))?")
        families = {"عاشقانه":"love", "عارفانه":"mystic", "عرفانی":"mystic", "تعلیمی":"didactic"}
        ordinal = {"اول":1, "نخست":1, "دوم":2, "سوم":3, "چهارم":4, "جهارم":4}
        def pick(text, node_ids):
            pair = split_verse(text)
            if not pair:
                return None
            nid = self.match(*pair)
            return nid if nid in node_ids else None

        for q in game["questions"]:
            g = groups[q["group"]]
            aid, tid = g["answerTopic"], g["questionTopic"]
            qstart, qend = q.get("questionLine"), q.get("questionEndLine")
            if not qstart or not qend:
                continue
            located = {line:self.at_line[tid,line] for line in range(qstart,qend+1) if (tid,line) in self.at_line}
            endpoints = [pick(o,set(located.values())) for o in q["options"]]
            for line,nid in located.items():
                for o in self.occurrences[nid]:
                    if o["topicId"] == tid and o["line"] == line:
                        o["role"] = "در سؤال "+number(q["number"])
                        if endpoints.count(nid)==1:
                            o["role"] += "، گزینهٔ "+number(endpoints.index(nid)+1)
                            o["context"] = q["stem"]
            if not q.get("analysis") or not q.get("answerLine") or not q.get("answerEndLine"):
                continue
            alines = self.topics[aid]["text"].splitlines()
            lo, hi = q["answerLine"], q["answerEndLine"]
            if hi > len(alines):
                continue
            block = "\n".join(alines[lo-1:hi])
            for line_no in range(lo,hi+1):
                ln = alines[line_no-1]
                for ref in references.finditer(ln):
                    family = families.get(ref[2],tid.split("-")[0])
                    concept = f"{family}-{int(ref[1]):02}"
                    if not CONCEPT.fullmatch(concept) or concept not in self.nodes:
                        continue
                    label = "ارجاعِ پاسخ سؤال "+number(q["number"])+" به مفهوم "+number(int(ref[1]))
                    self.edge(aid,concept,"reference",label,aid,ln,line_no)
                    # An explicit numbered line description identifies an option,
                    # independent of whether its reading is right for this test.
                    if (m:= re.match(r"^(?:[۰-۹]+\s+)?(?:معنای|مفهوم|مغهوم|مشهوم) (?:بیت|ببت|گزین[هۀة]) (اول|نخست|دوم|سوم|چهارم|جهارم)\s*[:،]",ln)):
                        nid = endpoints[ordinal[m[1]]-1]
                        if nid:
                            self.edge(nid,concept,"reference",label,aid,ln,line_no)
            if not q["playable"] or len(q["correct"]) != 1 or q["id"] in self.disputed:
                continue
            key, stem, analysis = q["correct"][0], q["stem"], q["analysis"]
            if not 1 <= key <= len(endpoints):
                continue
            quoted = [m[1] for m in re.finditer(r"«([^»]+)»",stem) if re.search(r"[/|]",m[1])]
            stimulus = pick(quoted[0], set(located.values())) if len(quoted)==1 else None
            for first,second,kind in COMPARISONS.get(q["id"], []):
                texts = [stimulus, *endpoints]
                if texts[first] and texts[second]:
                    title = "تقابل" if kind=="contrast" else "تناسب"
                    self.edge(texts[first],texts[second],kind,title+" در پاسخ سؤال "+number(q["number"]),aid,block,lo)
            # A shared theme explicitly assigned to the other three alternatives
            # is stronger evidence than their appearance in the same exercise.
            shared = re.search(r"مفهوم مشترک سه بیت|مفهوم سه (?:گزینه|بیت).{0,6}دیگر|مفهوم رایج بیت.های دیگر",analysis)
            odd = re.search(r"ندارد|نیست|متفاوت|تفاوت|فاقد|به.جز|استثنا|دورتر|دور است",stem)
            if shared and odd:
                others = [nid for j,nid in enumerate(endpoints,1) if j != key and nid]
                for j, left in enumerate(others):
                    for right in others[j+1:]:
                        self.edge(left,right,"affinity","مفهوم مشترک در پاسخ سؤال "+number(q["number"]),aid,block,lo)
            right = endpoints[key-1]
            if not right or odd or re.search(r"مخالف|تضاد|تقابل|نمی|نادرست|کدام ابیات",stem):
                continue
            if not re.search(r"تناسب|قرابت|هم.?مفهوم|هم.?مضمون|ارتباط مفهومی",stem):
                continue
            if not re.search(r"در هر دو بیت|تناسب دارند|تناسب دارد|هم.?راستاست|مفهوم.{0,15}(?:مشترک|یکسان)|(?:هر دو|دوم|اول|نخست|سوم|چهارم).{0,12}(?:بیت|گزینه)",analysis):
                continue
            # A two-verse comparison needs exactly one quoted stimulus; pair it
            # with the option named by the written positive question and key.
            left = stimulus
            if left:
                self.edge(left,right,"affinity","تناسب در سؤال "+number(q["number"])+" و پاسخ آن",aid,block,lo)


def span(lines, bounds):
    first, last = (bounds, bounds) if isinstance(bounds,int) else bounds
    return " ".join(ln.strip() for ln in lines[first-1:last] if ln.strip())


def readings(index):
    result = []
    for tid,topic in index.topics.items():
        lines = topic["text"].splitlines()
        used = set()
        def add(at, reading, conclusion, alternate=None):
            original = span(lines, at)
            nid = index.at_line.get((tid, at))
            node = index.nodes.get(nid, {})
            verse = node["a"] + " / " + node["b"] if nid else original
            if (tid,at) in READING_TEXT:
                verse, restored, conclusion = READING_TEXT[tid,at]
                reading = restored or reading
            states = [{"label":"متن کتاب","text":verse},{"label":"خوانش کتاب","text":reading}]
            if alternate:
                first, second, focus1, focus2 = alternate
                states = [{"label":"خوانش اول","text":first,"focus":focus1},{"label":"خوانش دوم","text":second,"focus":focus2}]
            entry = {"id":f"{tid}-{at}","topicId":tid,"line":at,"prompt":verse,"title":verse.split(" / ")[0],
                     "states":states,"explanation":conclusion}
            result.append(entry)
            used.add(at)
        for at, changed, explained in READINGS.get(tid, []):
            add(at, span(lines,changed) if changed else topic["title"],span(lines,explained),PAUSE.get((tid,at)))
        # An immediately following, explicitly labelled gloss belongs to this
        # couplet. Numbered footnotes may instead refer to earlier examples.
        for i,ln in enumerate(lines[:-1],1):
            if i in used or (tid,i) not in index.at_line or "-practice" in tid or index.section[tid] in {"questions","answers"}:
                continue
            j = i
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j == len(lines):
                continue
            if re.match(r"^(?:معنای|معنی|معنا و مفهوم|مفهوم) (?:بیت|ببت|مصراع(?: اول| دوم)?)\s*[:：]",lines[j]):
                end = j + 1
                while end < len(lines) and end - j < 7:
                    prev, nxt = lines[end-1].strip(), lines[end].strip()
                    if not nxt or prev.endswith((".","!","؟",")","»")) or re.match(r"^[\d(«]|^معنای|^حالا|^تمرین",nxt) or (tid,end+1) in index.at_line:
                        break
                    end += 1
                text = span(lines,(j+1,end))
                add(i, text, "")
    priority = ["words-03-8","sentences-02-8","words-03-113","words-03-35","words-01-6"]
    result.sort(key=lambda u:priority.index(u["id"]) if u["id"] in priority else len(priority))
    return result


def disputes(index,game):
    questions = {q["id"]:q for q in game["questions"]}
    result = []
    for group,n,title,stem,choices,answer in DISPUTES:
        qid,aid = (("questions-"+group,"answers-"+group) if group.startswith("pack") else
                   (group+"-practice", group+"-practice-answers"))
        qlines = index.topics[qid]["text"].splitlines()
        alines = index.topics[aid]["text"].splitlines()
        prompt = PREFIX.sub("", span(qlines,stem))
        options = EMBEDDED_OPTIONS.get((group,n)) or [PREFIX.sub("",qlines[k-1]) for k in choices]
        entry_id = f"{group}-{n:02}"
        q = questions[entry_id]
        if len(q["options"]) == 4 and all(q["options"]):
            prompt, options = q["stem"], q["options"]
        analysis = RESTORED_ANALYSIS.get((group,n)) or re.sub(r"^[۰-۹0-9]+\.\s*\[.*?\]\s*(?:و [*۸8]\s*)?", "", span(alines,answer))
        if group=="pack-29" and n==2:
            analysis = "در کلید چاپی، ۲ و ۱ کنار هم آمده‌اند. نویسنده در توضیح، گزینه‌های دوم و سوم را بررسی می‌کند.\n\n"+analysis
        if group=="pack-28" and n in (3,4):
            analysis = "کلید چاپی ۱ و ۴ را نشان می‌دهد. نویسنده از پاسخ ۱ دفاع می‌کند و به انتخاب ۴ در کلید اولیهٔ سازمان سنجش می‌پردازد.\n\n"+analysis
        result.append({"id":f"{group}-{n:02}","title":title,"questionTopicId":qid,"answerTopicId":aid,"number":n,
                       "line":stem if isinstance(stem,int) else stem[0],"answerLine":answer if isinstance(answer,int) else answer[0],
                       "prompt":prompt,"options":options,"analysis":analysis})
    return result


def build():
    book, checked = [json.loads((DATA/f"{name}.json").read_text()) for name in ("book","verses")]
    index = Index(book, checked)
    # Only the checked collection explicitly assigns each verse to its concept.
    # All remaining appearances retain a neutral role under the source heading.
    for v in checked:
        for o in index.occurrences[v["id"]]:
            if o["topicId"] == v["topicId"]:
                index.edge(v["id"],v["topicId"],"affinity","شاهدِ مفهوم در کتاب",v["topicId"],o["quote"],o["line"])
                break
    featured_phrase = index.contextual_relations()
    game = json.loads((DATA/"game.json").read_text())
    index.link_game(game)
    lives = []
    for nid,occs in index.occurrences.items():
        if len({o["topicId"] for o in occs}) >= 2:
            lives.append({"id":nid,"occurrences":occs})
    recurring = index.at_line["mystic-05",12]
    index.nodes[recurring].pop("poet",None)
    contexts = {
        "keywords-10":("سعدی","«بر، پیش، نزد و نزدیک» به معنای «از نظر» یا «در نگاه» هم به‌کار می‌روند."),
        "mystic-05":("شیخ محمود شبستری","تمام پدیده‌ها آینه‌هایی هستند که گوشه‌ای از هستی خدا در آن‌ها جلوه می‌کند.")
    }
    for occasion in index.occurrences[recurring]:
        if occasion["topicId"] in contexts:
            occasion["poet"], occasion["context"] = contexts[occasion["topicId"]]
    lives.sort(key=lambda l:(l["id"] != recurring,-len({o["topicId"] for o in l["occurrences"]}),l["id"]))
    featured = [featured_phrase,recurring,"mystic-05","love-09","didactic-26"]
    orphan = set(n["id"] for n in index.nodes.values() if n["type"]=="verse") - set(index.occurrences)
    for nid in orphan:
        del index.nodes[nid]
    unfold, cases = readings(index), disputes(index,game)
    stats = {"topics":len(index.topics),"concepts":sum(bool(CONCEPT.fullmatch(i)) for i in index.topics),
             "verses":sum(n["type"]=="verse" for n in index.nodes.values()),"occurrences":len(index.at_line),
             "recurringVerses":len(lives),"references":sum(e["kind"]=="appendix" for e in index.edges),
             "readings":len(unfold),"cases":len(cases)}
    return dict(nodes=list(index.nodes.values()),edges=index.edges,lives=lives,unfold=unfold,cases=cases,featured=featured,stats=stats)


if __name__ == "__main__":
    result = build()
    (DATA/"discover.json").write_text(json.dumps(result,ensure_ascii=False,separators=(",",":"))+"\n")
    print(result["stats"])
