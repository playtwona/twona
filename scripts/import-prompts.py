"""Turn the compact prompt draft into content/prompts.json. Usage: import-prompts.py DRAFT.txt

@ id | category A | category B | easy/medium/hard | closed/leaky/open
1 Answer [alias, alias] : note     obvious, 1 point
3 Answer : note                    sneaky, 3 points
+ Answer : note                    fair but obscure: accepted for 3 points ("extra")
- text                             what was left out, and why
"""
import json, re, sys

prompts = []
for n, line in enumerate(open(sys.argv[1], encoding="utf-8"), 1):
    line = line.strip()
    if not line:
        continue
    kind, rest = line[0], line[1:].strip()
    if kind == "@":
        pid, a, b, difficulty, coverage = [x.strip() for x in rest.split("|")]
        prompts.append(dict(id=pid, categoryA=a, categoryB=b, difficulty=difficulty,
                            coverage=coverage, answers=[], leftOut=""))
    elif kind == "-":
        prompts[-1]["leftOut"] = rest
    elif kind in "13+":
        m = re.fullmatch(r"([^\[:]+?)\s*(?:\[(.*?)\])?\s*(?::\s*(.*))?", rest)
        if not m:
            sys.exit(f"line {n}: cannot read {line!r}")
        answer = dict(text=m[1], aliases=[x.strip() for x in (m[2] or "").split(",") if x.strip()],
                      points=1 if kind == "1" else 3, note=m[3] or "")
        if kind == "+":
            answer["extra"] = True
        prompts[-1]["answers"].append(answer)
    else:
        sys.exit(f"line {n}: unknown line type {line!r}")
json.dump(prompts, open("content/prompts.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(len(prompts), "prompts")
