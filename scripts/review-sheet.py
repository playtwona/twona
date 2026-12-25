"""Write the review sheet docs/PROMPTS.md from content/prompts.json. The rules are checked by `npm test`."""
import json
from collections import Counter

prompts = json.load(open("content/prompts.json", encoding="utf-8"))
def show(a): return a["text"] + (f" ({a['note']})" if a["note"] else "")
out = ["# Prompt review sheet", "",
       "Generated from `content/prompts.json` by `scripts/review-sheet.py`. Edit the JSON, not this file.", "",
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
