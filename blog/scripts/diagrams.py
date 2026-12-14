# Generates the blog's explanatory diagrams as static SVG (light plate, works in every mode).
# Usage: OUT=blog/media python3 blog/scripts/diagrams.py
import os, html
OUT = os.environ["OUT"]
FONT = 'font-family="Segoe UI, system-ui, -apple-system, Helvetica Neue, Arial, sans-serif"'
INK, INK2, MUTED, EDGE, FACE, BG, ACC, ACCSOFT = "#1e2440", "#3b4466", "#5b6488", "#8a93b4", "#ffffff", "#eef1fa", "#3a4fd8", "#e3e8fb"
GOOD, GOODSOFT, BAD, BADSOFT = "#1f7a4a", "#dff3e7", "#b2343f", "#fbe3e5"

def esc(s): return html.escape(s, quote=True)

class SVG:
    def __init__(s, w, h, title, desc):
        s.w, s.h = w, h
        s.parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-labelledby="t d" {FONT}>',
                   f'<title id="t">{esc(title)}</title><desc id="d">{esc(desc)}</desc>',
                   '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
                   f'<path d="M0 0L10 5L0 10z" fill="{EDGE}"/></marker>'
                   '<filter id="s" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="3" flood-color="#1e2440" flood-opacity=".18"/></filter></defs>',
                   f'<rect width="{w}" height="{h}" rx="14" fill="{BG}"/>']
    def box(s, x, y, w, h, title, sub=None, face=FACE, edge=EDGE, ink=INK, bold=True, size=17):
        # slab: a left/top sliver like Hyperreal 3D
        s.parts.append(f'<g filter="url(#s)"><path d="M{x-5} {y-5}h{w}l5 5v{h}h-{w}l-5-5z" fill="{edge}" opacity=".55"/>'
                       f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{face}" stroke="{edge}"/></g>')
        cy = y + h/2 + (0 if not sub else -8)
        s.parts.append(f'<text x="{x+w/2}" y="{cy+6}" text-anchor="middle" font-size="{size}" font-weight="{700 if bold else 400}" fill="{ink}">{esc(title)}</text>')
        if sub:
            for i, line in enumerate(sub.split("\n")):
                s.parts.append(f'<text x="{x+w/2}" y="{cy+28+i*18}" text-anchor="middle" font-size="14" fill="{MUTED}">{esc(line)}</text>')
    def arrow(s, x1, y1, x2, y2, label=None, lx=None, ly=None, anchor="start", color=EDGE):
        s.parts.append(f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{color}" stroke-width="2" fill="none" marker-end="url(#a)"/>')
        if label: s.parts.append(f'<text x="{lx}" y="{ly}" text-anchor="{anchor}" font-size="14" fill="{INK2}">{esc(label)}</text>')
    def text(s, x, y, t, size=14, fill=INK2, anchor="start", weight=400):
        s.parts.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{fill}">{esc(t)}</text>')
    def save(s, path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, "w").write("\n".join(s.parts + ["</svg>"]) + "\n")

# 1. FleetCommand: ranks and the life of a task
d = SVG(960, 620, "FleetCommand command hierarchy and task flow",
        "Left: the ranks from Fleet Admiral (you) to First Mate, Admiral, Captain, Commander and Fighter, each holding one level of the plan. Right: a task is planned, dispatched to a Commander in its own berth and branch, built, checked, reviewed and only then merged to main.")
d.text(40, 46, "Who holds what", 19, INK, weight=700)
ranks = [("Fleet Admiral", "you: accept finished work"), ("First Mate", "supervisor: plans, dispatches, reviews"),
         ("Admiral", "one Planet (epic)"), ("Captain", "one Ship (sprint)"), ("Commander", "one Task, in its own berth"), ("Fighter", "one Target (work item)")]
for i, (t, sub) in enumerate(ranks):
    y = 70 + i * 88
    you = i == 0
    d.box(40, y, 360, 62, t, sub, face=ACCSOFT if you else FACE, edge=ACC if you else EDGE)
    if i: d.arrow(220, y - 26, 220, y - 2)
d.text(520, 46, "How one task travels", 19, INK, weight=700)
steps = [("Plan", "First Mate writes the task"), ("Dispatch", "own worktree + branch"), ("Build", "Commander and Fighters"),
         ("Check", "project's check must pass"), ("Review", "First Mate, then you"), ("Merge to main", "only accepted work")]
for i, (t, sub) in enumerate(steps):
    y = 70 + i * 88
    last = i == len(steps) - 1
    d.box(520, y, 400, 62, t, sub, face=GOODSOFT if last else FACE, edge=GOOD if last else EDGE)
    if i: d.arrow(720, y - 26, 720, y - 2)
d.save(f"{OUT}/fleetcommand/hierarchy.svg")

# 2. Gambit Fighters: a capture attempt
d = SVG(960, 430, "How a capture attempt resolves in Gambit Fighters",
        "A legal capture move starts a capture attempt, which cuts to a one-on-one Duel. If the Attacker wins it is a Capture: the Defender is removed and the Attacker takes the square. If the Defender wins the Attacker is Repelled: the Attacker is removed and the Defender keeps its square. Then the board returns and the other side moves.")
d.box(40, 170, 200, 80, "Capture attempt", "a legal capturing move")
d.arrow(246, 210, 314, 210)
d.box(320, 160, 220, 100, "Duel", "one-on-one, 2.5D arena\nfixed 60 Hz, replayable", face=ACCSOFT, edge=ACC, size=20)
d.arrow(546, 190, 694, 110, "Attacker wins", 556, 122)
d.arrow(546, 230, 694, 310, "Defender wins", 556, 308)
d.box(700, 60, 230, 92, "Capture", "Defender removed,\nAttacker takes the square", face=GOODSOFT, edge=GOOD)
d.box(700, 268, 230, 92, "Repelled", "Attacker removed,\nDefender keeps its square", face=BADSOFT, edge=BAD)
d.text(40, 400, "Checkmate becomes a Last Stand; stalemate and draws become a King's Duel. With Duels off, it is plain chess.", 15, INK2)
d.save(f"{OUT}/gambit-fighters/capture-flow.svg")

# 3. ApexNull: one deterministic core
d = SVG(960, 440, "ApexNull Racing architecture: one deterministic simulation core",
        "Player and AI inputs and a generation ruleset feed a pure, deterministic simulation core. Its state is drawn by Godot scenes, checked by golden replays and hashes on every push, and shared online, where clients predict their own craft and reconcile with the server.")
d.box(40, 70, 230, 70, "Inputs", "pilots, AI, replays")
d.box(40, 300, 230, 70, "Ruleset", "Gen 1 to Gen 4 files")
d.arrow(276, 105, 362, 190); d.arrow(276, 335, 362, 250)
d.box(368, 160, 250, 120, "Simulation core", "pure and deterministic:\nsame inputs, same race", face=ACCSOFT, edge=ACC, size=20)
outs = [("Godot scenes", "draw the race", 50), ("Golden replays", "hashes checked on every push", 180), ("Online play", "predict, then reconcile", 310)]
for t, sub, y in outs:
    d.arrow(624, 220, 690, y + 35)
    d.box(696, y, 224, 70, t, sub)
d.save(f"{OUT}/apexnull/architecture.svg")

# 4. Reasoning strategy families
d = SVG(960, 400, "Six families of reasoning strategies for language models",
        "Single-path, multi-path, self-refinement, decomposition, retrieval-augmented and abstraction-based strategies, each with a one-line description and an example.")
d.text(40, 46, "Reasoning strategy families", 19, INK, weight=700)
fams = [("Single-path", "one chain of steps\ne.g. chain-of-thought"), ("Multi-path", "sample several, compare\ne.g. self-consistency"),
        ("Self-refinement", "draft, critique, revise\ne.g. self-refine"), ("Decomposition", "split into sub-problems\ne.g. least-to-most"),
        ("Retrieval-augmented", "ground steps in sources\ne.g. ReAct"), ("Abstraction-based", "step back to principles\ne.g. step-back prompting")]
for i, (t, sub) in enumerate(fams):
    x = 40 + (i % 3) * 300; y = 80 + (i // 3) * 150
    d.box(x, y, 270, 110, t, sub)
d.save(f"{OUT}/papers/reasoning-families.svg")
print("ok")
