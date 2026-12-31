# Generates the blog's explanatory diagrams as static SVG (light plate, works in every mode).
# Usage: OUT=public/blog/media python3 blog/scripts/diagrams.py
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

# 5. Managed privacy: three kinds of integration (Digital Privacy Is Not Under Attack)
d = SVG(960, 360, "Managed privacy: three kinds of integration",
        "Technical integration through hardware design and cryptographic standards, corporate integration through compelled compliance and infrastructure partnerships, and legal integration through programmatic authorities and secrecy, together preserving durable institutional visibility.")
d.text(40, 46, "Managed privacy rests on three integrations", 19, INK, weight=700)
for i, (t, sub) in enumerate([("Technical", "hardware roots of trust,\ncryptographic standards"),
                               ("Corporate", "compelled compliance,\ninfrastructure partnerships"),
                               ("Legal", "programmatic authorities,\nsecrecy mechanisms")]):
    x = 40 + i * 300
    d.box(x, 80, 270, 110, t, sub)
    d.arrow(x + 135, 196, 480, 250)
d.box(300, 256, 360, 70, "Durable institutional visibility", None, face=ACCSOFT, edge=ACC, size=18)
d.save(f"{OUT}/linkedin/managed-privacy.svg")

# 6. Clipper to BULLRUN: three phases
d = SVG(960, 300, "From mandate to infrastructure: three phases",
        "Phase one, overt mandates: the Clipper Chip, introduced 1993 and failed by 1996. Phase two, standard manipulation: Dual_EC_DRBG, standardized 2006 and questioned from 2007. Phase three, systematic circumvention: BULLRUN, disclosed in 2013.")
d.text(40, 46, "How access moved from mandate to infrastructure", 19, INK, weight=700)
for i, (t, sub, face, edge) in enumerate([("I. Overt mandate", "Clipper Chip\n1993 to 1996", FACE, EDGE),
                                          ("II. Standards", "Dual_EC_DRBG\nstandardized 2006", FACE, EDGE),
                                          ("III. Infrastructure", "BULLRUN\ndisclosed 2013", ACCSOFT, ACC)]):
    x = 40 + i * 310
    d.box(x, 90, 260, 110, t, sub, face=face, edge=edge)
    if i: d.arrow(x - 46, 145, x - 6, 145)
d.text(40, 250, "Visible and contestable", 15, MUTED)
d.text(920, 250, "Hidden and normalized", 15, MUTED, anchor="end")
d.arrow(230, 245, 740, 245)
d.save(f"{OUT}/linkedin/clipper-phases.svg")

# 7. PRISM: three layers
d = SVG(960, 340, "Three layers of the instrumented environment",
        "Corporate platforms, where PRISM-style compelled extraction happens under Section 702; cloud consolidation, which centralizes data in a few environments shared with the intelligence community; and the legal layer of programmatic authorities, National Security Letters and gag orders that keeps the system quiet.")
d.text(40, 46, "The three layers the article describes", 19, INK, weight=700)
for i, (t, sub) in enumerate([("Corporate platforms", "compelled extraction (PRISM, Section 702)"),
                               ("Cloud consolidation", "data centralized in a few shared environments"),
                               ("Legal layer", "programmatic authorities, NSLs, gag orders")]):
    y = 72 + i * 86
    d.box(40 + i * 40, y, 880 - i * 80, 64, t, sub, face=ACCSOFT if i == 2 else FACE, edge=ACC if i == 2 else EDGE)
d.save(f"{OUT}/linkedin/prism-layers.svg")

# 8. Great-circle distance (PHP & MySQL)
d = SVG(960, 380, "Great-circle distance between two points on a sphere",
        "Two points A and B on a sphere of radius R, at latitudes phi1 and phi2 and longitudes lambda1 and lambda2. The central angle between them, times R, is the distance along the surface: d equals R times arccos of sin phi1 sin phi2 plus cos phi1 cos phi2 cos of lambda2 minus lambda1. R is 3959 for miles or 6371 for kilometres.")
cx, cy, r = 200, 200, 140
d.parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{FACE}" stroke="{EDGE}" stroke-width="2"/>')
d.parts.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="38" fill="none" stroke="{EDGE}" stroke-dasharray="5 5"/>')
ax, ay, bx, by = 120, 95, 300, 140
d.parts.append(f'<path d="M{ax} {ay} Q 215 70 {bx} {by}" fill="none" stroke="{ACC}" stroke-width="4"/>')
for (x, y, lab) in [(ax, ay, "A"), (bx, by, "B")]:
    d.parts.append(f'<circle cx="{x}" cy="{y}" r="7" fill="{ACC}"/>')
    d.text(x - 22 if lab == "A" else x + 12, y - 8, lab, 18, INK, weight=700)
d.parts.append(f'<path d="M{cx} {cy}L{ax} {ay}M{cx} {cy}L{bx} {by}" stroke="{MUTED}" stroke-width="1.5" stroke-dasharray="4 4"/>')
d.parts.append(f'<circle cx="{cx}" cy="{cy}" r="4" fill="{INK}"/>')
d.text(cx + 8, cy + 20, "centre", 13, MUTED)
d.text(212, 64, "d", 18, ACC, weight=700)
d.text(400, 90, "Distance along the surface", 19, INK, weight=700)
d.text(400, 140, "d = R · arccos( sin φ₁ sin φ₂ + cos φ₁ cos φ₂ cos(λ₂ − λ₁) )", 18, INK)
d.text(400, 190, "φ = latitude, λ = longitude, in radians", 15, INK2)
d.text(400, 220, "R = 3959 for miles, 6371 for kilometres", 15, INK2)
d.text(400, 270, "The query computes d for every row and keeps", 15, INK2)
d.text(400, 292, "the rows where d is under the radius.", 15, INK2)
d.save(f"{OUT}/linkedin/great-circle.svg")
print("ok")
