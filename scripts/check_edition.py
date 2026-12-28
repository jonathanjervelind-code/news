# Kontrollerar data/edition.json innan den läggs in. Skriver FEL och avslutar med kod 1 om något inte stämmer.
import json, sys

THEMES = {"Sverige", "Världen", "USA", "Politik", "Ekonomi", "Vetenskap", "Teknik", "Klimat", "Hälsa", "Kultur", "Böcker",
          "Film", "Musik", "Design", "Historia", "Samhälle", "Analys", "Fotboll", "Sport"}
p = sys.argv[1] if len(sys.argv) > 1 else "data/edition.json"
e = json.load(open(p))
err = []
def n(s, k, m, where):
    if len(s.get(k) or "") > m: err.append(f"{where} {k}: {len(s[k])} tecken, max {m}")
if not e.get("date"): err.append("date saknas")
if e.get("slot") not in ("morgon", "lunch", "kvall"): err.append("slot ska vara morgon, lunch eller kvall")
if len(e.get("items", [])) != 12: err.append(f"{len(e.get('items', []))} nyheter, ska vara 12")
for i, a in enumerate(e.get("items", []), 1):
    w = f"nyhet {i}"
    if a.get("theme") not in THEMES: err.append(f"{w}: okänt ämne {a.get('theme')}")
    for k in ("title", "what", "means"):
        if not a.get(k): err.append(f"{w}: {k} saknas")
    n(a, "title", 70, w); n(a, "what", 200, w); n(a, "means", 340, w)
    for r in a.get("timeline", []):
        n(r, "d", 10, w + " tidslinje"); n(r, "t", 50, w + " tidslinje")
    d = a.get("debate")
    if d:
        n(d, "q", 80, w + " debatt")
        for side in ("for", "against"):
            x = d.get(side) or {}
            if not x.get("t"): err.append(f"{w}: debatt saknar {side}")
            n(x, "t", 240, w + " debatt " + side)
            if not (x.get("src") or {}).get("url", "").startswith("http"): err.append(f"{w}: debatt {side} saknar källa")
    if not a.get("sources"): err.append(f"{w}: källa saknas")
    for s in a.get("sources", []):
        if not s.get("url", "").startswith("http"): err.append(f"{w}: källa utan länk")
q = e.get("quiz", [])
if len(q) != 3: err.append(f"{len(q)} frågor, ska vara 3")
for i, x in enumerate(q, 1):
    n(x, "q", 90, f"fråga {i}")
    if len(x.get("a", [])) != 3 or x.get("r") not in (0, 1, 2): err.append(f"fråga {i}: ska ha tre svar och r 0-2")
    for s in x.get("a", []):
        if len(s) > 45: err.append(f"fråga {i}: svar {len(s)} tecken, max 45")
print("\n".join("FEL: " + x for x in err) or "OK")
sys.exit(1 if err else 0)
