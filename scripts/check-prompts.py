"""Check content/prompts.json against the plan's rules and write the review sheet docs/PROMPTS.md."""
import json, re, sys, unicodedata
from collections import Counter

prompts = json.load(open("content/prompts.json", encoding="utf-8"))
problems = []

def norm(text):
    text = unicodedata.normalize("NFD", text.lower())
    text = re.sub(r"^the\s+", "", "".join(c for c in text if not unicodedata.combining(c)))
    text = re.sub(r"[^a-z0-9]", "", text)
    return re.sub(r"s$", "", text) if len(text) > 3 and not text.endswith("ss") else text

for pid, n in Counter(p["id"] for p in prompts).items():
    if n > 1: problems.append(f"{pid}: id used {n} times")
for p in prompts:
    main = [a for a in p["answers"] if not a.get("extra")]
    if not 4 <= len(main) <= 15: problems.append(f"{p['id']}: {len(main)} main answers")
    if sum(a["points"] == 1 for a in main) < 2: problems.append(f"{p['id']}: fewer than 2 obvious answers")
    if not any(a["points"] == 3 for a in main): problems.append(f"{p['id']}: no sneaky answer")
    if p["difficulty"] not in ("easy", "medium", "hard") or p["coverage"] not in ("closed", "leaky", "open"):
        problems.append(f"{p['id']}: bad difficulty or coverage")
    seen = {}
    for a in p["answers"]:
        if a["points"] not in (1, 3): problems.append(f"{p['id']}: {a['text']} has {a['points']} points")
        for key in {norm(x) for x in [a["text"], *a["aliases"]]}:
            if key in seen: problems.append(f"{p['id']}: {a['text']} clashes with {seen[key]}")
            seen[key] = a["text"]

def show(a): return a["text"] + (f" ({a['note']})" if a["note"] else "")
out = ["# Prompt review sheet", "",
       "Generated from `content/prompts.json` by `scripts/check-prompts.py`. Edit the JSON, not this file.", "",
       "- **Obvious** scores 1, **Sneaky** scores 3.",
       "- **Also accepted**: fair but obscure, so it counts for 3 if typed.",
       "- **Left out**: considered and rejected, with the reason.",
       "- **Coverage** is how complete the list can be: *closed* (nearly everything is here), *leaky* (a few fair answers may be missing), *open* (players will find ones we missed).", ""]
for i, p in enumerate(prompts, 1):
    main = [a for a in p["answers"] if not a.get("extra")]
    out += [f"## {i}. {p['categoryA']} + {p['categoryB'][0].lower() + p['categoryB'][1:]}",
            f"`{p['id']}` · {p['difficulty']} · coverage: {p['coverage']}", ""]
    for label, items in (("Obvious", [a for a in main if a["points"] == 1]),
                         ("Sneaky", [a for a in main if a["points"] == 3]),
                         ("Also accepted", [a for a in p["answers"] if a.get("extra")])):
        if items: out.append(f"- **{label}:** " + "; ".join(map(show, items)))
    if p["leftOut"]: out.append(f"- **Left out:** {p['leftOut']}")
    out.append("")
open("docs/PROMPTS.md", "w", encoding="utf-8").write("\n".join(out))
print(len(prompts), "prompts,", sum(len(p["answers"]) for p in prompts), "answers",
      dict(Counter(p["coverage"] for p in prompts)), dict(Counter(p["difficulty"] for p in prompts)))
print("\n".join(problems) or "no problems")
sys.exit(bool(problems))
