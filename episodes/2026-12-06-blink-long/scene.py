"""How many shots so nobody blinks in your group photo. Long-form, 16:9, Manim.

Expands the 1 Dec Short (blink-photo). Chapters: one shot or five / one person, one moment /
everyone at once / how many shots / where the rule breaks / bursts and countdowns /
the phone's trick / your turn. Every number is computed in verify.py.
"""
import json
import math
import os

from kit.brand import *
from kit.visuals import *

SAY = {b["id"]: b["say"] for b in json.load(open(os.path.join(EP, "script.json")))["beats"]}
P = 23 / 24


def T(s, size=44, color=INK, bold=True):
    return Text(s, font=FONT_BOLD if bold else FONT_MED, color=color, font_size=size)


def big(s, color=AMBER, size=150):
    return Text(s, font=FONT_BOLD, color=color, font_size=size)


def row(*mobs, buff=0.6):
    return VGroup(*mobs).arrange(RIGHT, buff=buff)


def col(*mobs, buff=0.35):
    return VGroup(*mobs).arrange(DOWN, buff=buff)


def face(shut=False, r=0.3, color=INK):
    """A simple face: open eyes are dots, shut eyes are short lines (shut faces are coral)."""
    c = CORAL if shut else color
    head = Circle(radius=r, stroke_color=c, stroke_width=max(2, r * 10)).set_fill(PANEL, 1)
    if shut:
        eyes = VGroup(*[Line(LEFT * r * 0.18, RIGHT * r * 0.18, color=c, stroke_width=max(2, r * 10)).move_to(head.get_center() + RIGHT * dx * r + UP * r * 0.15)
                        for dx in (-0.38, 0.38)])
    else:
        eyes = VGroup(*[Dot(head.get_center() + RIGHT * dx * r + UP * r * 0.15, radius=r * 0.11, color=c) for dx in (-0.38, 0.38)])
    smile = Arc(radius=r * 0.4, start_angle=-PI * 0.8, angle=PI * 0.6, color=c, stroke_width=max(2, r * 8)).move_to(head.get_center() + DOWN * r * 0.35)
    return VGroup(head, eyes, smile)


def faces(n=15, shut=(), per_row=15, r=0.3, buff=0.12):
    g = VGroup(*[face(i in shut, r) for i in range(n)])
    g.arrange_in_grid(rows=math.ceil(n / per_row), cols=min(n, per_row), buff=buff)
    return g


def photo(n=15, shut=(), w=2.2, frame_color=INK, per_row=5):
    """A small photo frame holding a group of faces."""
    g = faces(n, shut, per_row=per_row, r=0.16, buff=0.06)
    fr = RoundedRectangle(corner_radius=0.08, width=w, height=w * 0.72, stroke_color=frame_color, stroke_width=4).set_fill(PANEL, 1)
    fit(g, w * 0.86, w * 0.6)
    g.move_to(fr)
    return VGroup(fr, g)


def pct(v, d=0):
    return f"{v * 100:.{d}f}%"


def bar_chart(items, h=3.6, w=0.7, gap=0.5, color=MINT, label_size=32, val_size=32, hi=None):
    """Bars for (label, value 0..1) pairs, bottom-aligned at y=0."""
    g = VGroup()
    for i, (lab, v) in enumerate(items):
        c = AMBER if hi is not None and i in hi else color
        b = Rectangle(width=w, height=max(0.02, v * h), stroke_width=0).set_fill(c, 1)
        b.move_to(RIGHT * i * (w + gap), aligned_edge=DOWN)
        lt = T(lab, label_size, MUTED, bold=False).next_to(b, DOWN, buff=0.15)
        vt = T(pct(v), val_size, c).next_to(b, UP, buff=0.12)
        g.add(VGroup(b, lt, vt))
    return g


def bulb(lit=True, r=0.13):
    c = AMBER if lit else DIM
    return Circle(radius=r, stroke_width=0).set_fill(c, 1)


class Episode(SurprisalScene):
    _head = None

    def head(self, text, color=INK):
        new = headline(text, color, size=60)
        if self._head is None:
            self.play(FadeIn(new, shift=DOWN * 0.2), run_time=self.rt(0.5))
        else:
            self.play(FadeOut(self._head, shift=UP * 0.2), FadeIn(new, shift=UP * 0.2), run_time=self.rt(0.5))
        self._head = new

    def clear(self, keep_head=True, rt=0.4):
        mobs = [m for m in self.mobjects if not (keep_head and m is self._head)]
        if mobs:
            self.play(*[FadeOut(m) for m in mobs], run_time=self.rt(rt))
        if not keep_head:
            self._head = None

    def show(self, *mobs, rt=0.5, shift=UP * 0.25):
        self.play(*[FadeIn(m, shift=shift) for m in mobs], run_time=self.rt(rt))

    def to_word(self, word, nth=1, lead=0.3):
        if not self._beat:
            return
        bid, start, need = self._beat
        say = SAY[bid].lower()
        idx = -1
        for _ in range(nth):
            idx = say.find(word.lower(), idx + 1)
            if idx < 0:
                return
        target = start + (idx / max(1, len(say))) * (need - self.PAD) - lead
        if target > self.now + 0.05:
            self.wait(target - self.now)

    def chapter(self, title):
        self.clear(keep_head=False, rt=0.35)
        card_ = Text(title, font=FONT_DISPLAY, color=AMBER, font_size=96)
        fit(card_, 12, 2)
        self.play(FadeIn(card_, scale=1.1), run_time=self.rt(0.5))
        self.wait(self.rt(0.6, 0.2))
        new = headline(title, INK, size=60)
        self.play(ReplacementTransform(card_, new), run_time=self.rt(0.5))
        self._head = new

    def drift(self, mob, scale=1.03):
        rt = max(0.3, self.left() - 0.1)
        self.play(mob.animate.scale(scale), run_time=rt, rate_func=rate_functions.linear)

    def blink(self, f, rt=0.3):
        """Swap a face for its shut version."""
        s = face(True, f[0].radius if hasattr(f[0], "radius") else 0.3).move_to(f)
        s.scale_to_fit_width(f.width)
        self.play(Transform(f, s), run_time=self.rt(rt))

    # ------------------------------------------------------------ the episode
    def construct(self):
        # ======================= 1. one shot or five
        with self.beat("hook"):
            group = faces(15, shut={9}, per_row=15, r=0.36).move_to(DOWN * 0.9)
            top = col(T("Group photo of 15:", 64, INK), big("one shot = a coin flip", AMBER, 96), buff=0.25).move_to(UP * 1.8)
            fit(top, 13, 2.6)
            grp = VGroup(top, group)
            self.open_with(grp)
            self.drift(grp, 1.02)

        with self.beat("promise"):
            self.play(FadeOut(grp), run_time=self.rt(0.4))
            items = row(col(icon("camera", MINT, 1.3), T("how many shots", 36, INK, False)),
                        col(icon("users", CORAL, 1.3), T("where the rule breaks", 36, INK, False)),
                        col(icon("smartphone", AMBER, 1.3), T("the phone's trick", 36, INK, False)), buff=1.6).move_to(UP * 0.2)
            for w, it in zip(("how many", "falls apart", "trick"), items):
                self.to_word(w)
                self.show(it)

        with self.beat("s1"):
            self.clear()
            self.head("Everyone lined up")
            screen = RoundedRectangle(corner_radius=0.3, width=6.4, height=4.0, stroke_color=INK, stroke_width=5).set_fill(PANEL, 1).move_to(DOWN * 0.3)
            g = faces(15, per_row=5, r=0.32, buff=0.18).move_to(screen)
            self.show(screen, g)
            self.to_word("careful shot")
            flash = screen.copy().set_fill(INK, 0.8).set_stroke(width=0)
            self.play(FadeIn(flash, run_time=0.1))
            self.play(FadeOut(flash), run_time=self.rt(0.4))
            self.to_word("perfect")
            self.show(chip("looks perfect", MINT).next_to(screen, DOWN, buff=0.3))
            self.s_screen, self.s_faces = screen, g

        with self.beat("s2"):
            self.to_word("zoom")
            target = self.s_faces[11]
            self.play(VGroup(self.s_screen, self.s_faces).animate.scale(1.8).shift(-target.get_center() * 1.8 + DOWN * 0.2), run_time=self.rt(1.0))
            self.to_word("shut")
            self.blink(self.s_faces[11], 0.2)
            self.play(Indicate(self.s_faces[11], color=CORAL, scale_factor=1.3), run_time=self.rt(0.6))
            self.to_word("curse")
            self.show(stamp("AGAIN", CORAL).move_to(RIGHT * 4 + UP * 1.6))

        with self.beat("s3"):
            self.clear()
            self.head("Not a curse. A number.")
            lab = col(icon("flask-conical", MINT, 1.4), T("CSIRO, Australia", 44, INK), buff=0.3).move_to(LEFT * 3.2)
            self.to_word("CSIRO")
            self.show(lab)
            self.to_word("2006")
            prize = col(icon("trophy", AMBER, 1.4), T("Ig Nobel Prize, 2006", 44, AMBER), T("mathematics", 36, MUTED, False), buff=0.25).move_to(RIGHT * 3.2)
            self.show(prize)

        with self.beat("s4"):
            self.to_word("napkin")
            self.show(icon("sticky-note", INK, 1.1).move_to(DOWN * 2.2))

        # ======================= 2. one person, one moment
        with self.beat("o1"):
            self.chapter("One person, one moment")
            f = face(r=1.0).move_to(LEFT * 3.5 + DOWN * 0.3)
            self.show(f)
            self.to_word("10 times")
            ticks = VGroup(*[Line(UP * 0.25, DOWN * 0.25, color=AMBER, stroke_width=6) for _ in range(10)]).arrange(RIGHT, buff=0.42).move_to(RIGHT * 2.3 + DOWN * 0.3)
            axis = Line(LEFT * 3.2, RIGHT * 3.2, color=MUTED, stroke_width=3).move_to(ticks)
            self.play(Create(axis), LaggedStart(*[FadeIn(t, scale=1.5) for t in ticks], lag_ratio=0.12), run_time=self.rt(1.4))
            self.show(T("10 blinks in 1 minute", 44, AMBER).next_to(axis, DOWN, buff=0.5))
            self.o_face = f

        with self.beat("o2"):
            self.clear()
            f = face(r=1.1).move_to(LEFT * 2.5 + DOWN * 0.3)
            self.add(f)
            self.blink(f, 0.25)
            q = col(big("¼ s", AMBER, 140), T("eyes shut, per blink", 40, MUTED, False), buff=0.2).move_to(RIGHT * 2.8 + DOWN * 0.2)
            self.to_word("quarter")
            self.show(q)

        with self.beat("o2b"):
            self.clear()
            blinkbar = Rectangle(width=6.0, height=0.7, stroke_width=0).set_fill(CORAL, 1).move_to(UP * 0.4)
            shutter = Rectangle(width=0.24, height=0.7, stroke_width=0).set_fill(AMBER, 1).move_to(UP * 0.4 + DOWN * 1.4)
            self.show(blinkbar, T("one blink: 1/4 s", 40, CORAL).next_to(blinkbar, UP, buff=0.25))
            self.to_word("hundredth")
            self.show(shutter, T("shutter: 1/100 s", 40, AMBER).next_to(shutter, DOWN, buff=0.25))
            self.to_word("one instant")
            self.play(Indicate(shutter, color=AMBER, scale_factor=1.6), run_time=self.rt(0.6))

        with self.beat("o3"):
            self.clear()
            eq = row(T("10 ×", 80, INK), T("¼ s", 80, CORAL), T("=", 80, MUTED), T("2.5 s", 90, AMBER), buff=0.4).move_to(UP * 0.6)
            self.show(eq[:2])
            self.to_word("2.5")
            self.show(eq[2:])
            self.show(T("shut, every minute", 44, MUTED, False).next_to(eq, DOWN, buff=0.5))

        with self.beat("o3b"):
            self.to_word("hour")
            self.show(T("1 hour of posing → 2.5 minutes shut", 50, AMBER).move_to(DOWN * 2.3))

        with self.beat("o4"):
            self.clear()
            strip = VGroup(*[Rectangle(width=0.44, height=1.0, stroke_color=BG, stroke_width=3).set_fill(MINT, 0.9) for _ in range(24)]).arrange(RIGHT, buff=0).move_to(UP * 0.4)
            self.play(LaggedStart(*[FadeIn(s) for s in strip], lag_ratio=0.03), run_time=self.rt(1.0))
            self.to_word("one in 24")
            self.play(strip[17].animate.set_fill(CORAL, 1), run_time=self.rt(0.4))
            self.show(T("1 moment in 24", 60, CORAL).next_to(strip, DOWN, buff=0.5))
            self.to_word("random moment")
            pointer = Arrow(UP * 2.0, UP * 1.0, color=AMBER, buff=0).next_to(strip[17], UP, buff=0.1)
            self.play(GrowArrow(pointer), run_time=self.rt(0.4))

        with self.beat("o5"):
            self.to_word("23 times")
            self.play(*[s.animate.set_stroke(AMBER, 3) for i, s in enumerate(strip) if i != 17], run_time=self.rt(0.5))
            self.to_word("96")
            self.clear()
            self.show(col(big("96%", MINT, 200), T("open, for one person", 44, INK), buff=0.3).move_to(DOWN * 0.1))

        with self.beat("o6"):
            self.to_word("Hold on")
            self.play(Indicate(self.mobjects[-1], color=AMBER), run_time=self.rt(0.8))

        # ======================= 3. everyone at once
        with self.beat("e1"):
            self.chapter("Everyone at once")
            a, b = face(r=0.9), face(r=0.9)
            pair = row(a, b, buff=1.2).move_to(DOWN * 0.2)
            self.show(pair)
            self.to_word("same moment")
            self.show(chip("both open, same instant", AMBER).move_to(DOWN * 2.2))

        with self.beat("e2"):
            self.clear()
            sq = 0.17
            grid = VGroup(*[Square(sq, stroke_color=BG, stroke_width=1).set_fill(MINT, 0.85) for _ in range(576)])
            grid.arrange_in_grid(rows=24, cols=24, buff=0.01).move_to(DOWN * 0.45 + RIGHT * 0.8)
            ta = T("person 1: 24 moments", 32, INK, False).next_to(grid, UP, buff=0.15)
            tb = T("person 2", 32, INK, False).rotate(PI / 2).next_to(grid, LEFT, buff=0.2)
            self.to_word("across")
            self.show(ta)
            self.to_word("down")
            self.show(tb)
            self.play(FadeIn(grid, lag_ratio=0.002), run_time=self.rt(1.0))
            self.to_word("576")
            self.show(T("576", 70, AMBER).next_to(grid, RIGHT, buff=0.6))
            self.e_grid = grid

        with self.beat("e3"):
            g = self.e_grid
            col_i, row_i = 17, 6
            self.to_word("one column")
            self.play(*[g[r * 24 + col_i].animate.set_fill(CORAL, 1) for r in range(24)], run_time=self.rt(0.5))
            self.to_word("one row")
            self.play(*[g[row_i * 24 + c].animate.set_fill(CORAL, 1) for c in range(24)], run_time=self.rt(0.5))
            self.to_word("529")
            lab = T("529 good", 60, MINT).next_to(g, LEFT, buff=0.9).shift(DOWN * 1.0)
            self.show(lab)

        with self.beat("e4"):
            self.clear()
            eq = col(T("529 / 576 = 92%", 80, AMBER), T("= 96% × 96%", 64, INK), buff=0.5).move_to(DOWN * 0.1)
            self.show(eq[0])
            self.to_word("multiply")
            self.show(eq[1])

        with self.beat("e5"):
            self.clear()
            self.head("× 96% for every person")
            self.e_row = VGroup()
            self.show(T("each one feels cheap", 50, MUTED, False).move_to(DOWN * 0.2))

        with self.beat("e5b"):
            self.clear()
            items = [("1", P), ("2", P ** 2), ("3", P ** 3), ("4", P ** 4)]
            ch = bar_chart(items, h=3.4, w=0.9, gap=0.9).move_to(DOWN * 0.4)
            for k, w in zip(range(4), ("", "", "Three", "Four")):
                if w:
                    self.to_word(w)
                self.show(ch[k], rt=0.35)
            self.e_chart = ch

        with self.beat("e6"):
            self.clear()
            items = [("1", P), ("2", P ** 2), ("3", P ** 3), ("4", P ** 4), ("10", P ** 10), ("15", P ** 15)]
            ch = bar_chart(items, h=3.4, w=0.8, gap=0.7, hi={5}).move_to(DOWN * 0.4)
            self.add(*ch[:4])
            self.to_word("10 people")
            self.show(ch[4], rt=0.35)
            self.to_word("15 people")
            self.show(ch[5], rt=0.35)
            self.to_word("coin flip")
            self.show(icon("coins", AMBER, 1.2).next_to(ch[5], RIGHT, buff=0.5))
            self.show(T("people in the photo", 32, MUTED, False).next_to(ch, DOWN, buff=0.15))

        with self.beat("e7"):
            self.clear()
            items = [("15", P ** 15), ("17", P ** 17), ("30", P ** 30), ("50", P ** 50), ("100", P ** 100)]
            ch = bar_chart(items, h=3.4, w=0.9, gap=0.9, color=CORAL).move_to(DOWN * 0.4)
            half = DashedLine(LEFT * 0.6, RIGHT * 7.5, color=MUTED).move_to(ch[0][0].get_bottom() + UP * 1.7, aligned_edge=LEFT).shift(LEFT * 0.6)
            self.add(ch[0])
            self.show(half, T("½", 40, MUTED).next_to(half, LEFT, buff=0.15))
            for k, w in zip(range(1, 5), ("17", "30 people", "50 people", "100")):
                self.to_word(w)
                self.show(ch[k], rt=0.35)
            self.to_word("one time in 70")
            self.show(T("1 in 70", 54, AMBER).next_to(ch[4], UP, buff=0.5).shift(LEFT * 0.6))

        with self.beat("e7b"):
            self.clear()
            eq = col(T("15 people: 53%", 60, MINT), T("30 people: 53% × 53% = 28%", 60, AMBER), buff=0.6).move_to(UP * 0.2)
            self.show(eq[0])
            self.to_word("squares")
            self.show(eq[1])

        with self.beat("e8"):
            self.clear()
            full = Rectangle(width=9, height=0.9, stroke_width=0).set_fill(MINT, 1).move_to(UP * 0.4)
            self.show(full)
            self.to_word("4%")
            cur = full
            for k in range(14):
                w = 9 * P ** (k + 1)
                nb = Rectangle(width=w, height=0.9, stroke_width=0).set_fill(MINT, 1).move_to(full.get_left(), aligned_edge=LEFT)
                self.play(Transform(cur, nb), run_time=self.rt(0.18, 0.08))
            self.to_word("eats")
            self.show(T("−4% of what's left, 15 times = 53%", 48, AMBER).move_to(DOWN * 1.2))

        with self.beat("sub"):
            self.clear(keep_head=False)
            self.show(col(icon("bell", AMBER, 1.4), T("Subscribe: two of these every day", 56, INK), buff=0.4))

        # ======================= 4. how many shots
        with self.beat("m1"):
            self.chapter("How many shots")
            eq = row(T("53%", 80, MINT), T("+", 80, MUTED), T("53%", 80, MINT), T("=", 80, MUTED), T("106%", 90, CORAL), buff=0.4).move_to(DOWN * 0.2)
            self.to_word("add")
            self.show(eq[:3])
            self.to_word("106")
            self.show(eq[3:])
            self.to_word("can't be right")
            cross = Line(eq[4].get_corner(DL), eq[4].get_corner(UR), color=CORAL, stroke_width=10)
            self.play(Create(cross), run_time=self.rt(0.3))

        with self.beat("m1b"):
            self.clear()
            p1, p2 = photo(), photo()
            pr = row(p1, p2, buff=1.0).move_to(UP * 0.2)
            self.show(pr)
            self.to_word("both work")
            self.play(Indicate(p1, color=MINT), Indicate(p2, color=MINT), run_time=self.rt(0.6))
            self.to_word("counted once for each")
            self.show(T("counted twice", 54, CORAL).next_to(pr, DOWN, buff=0.5))

        with self.beat("m2"):
            self.clear()
            self.show(T("when does a shot work?", 60, MUTED, False).move_to(UP * 0.8))
            self.to_word("every shot fails")
            self.show(T("when does every shot fail?", 66, AMBER).move_to(DOWN * 0.6))

        with self.beat("m3"):
            self.clear()
            shots = VGroup(*[photo(shut={(3 * k + 2) % 15}, frame_color=CORAL) for k in range(5)]).arrange(RIGHT, buff=0.3).move_to(UP * 0.5)
            self.to_word("47%")
            self.show(T("one shot fails: 47%", 50, CORAL).move_to(DOWN * 1.6))
            self.to_word("Five shots")
            self.play(LaggedStart(*[FadeIn(s, shift=UP * 0.2) for s in shots], lag_ratio=0.2), run_time=self.rt(1.2))
            self.m_shots = shots

        with self.beat("m4"):
            self.clear()
            eq = row(T("47%⁵ ≈", 80, CORAL), T("2%", 110, CORAL), buff=0.4).move_to(UP * 0.8)
            self.show(eq)
            self.to_word("98%")
            self.show(T("98% at least one is clean", 66, MINT).move_to(DOWN * 0.9))

        with self.beat("m4b"):
            self.clear()
            fails = [(1 - P ** 15) ** k for k in range(1, 6)]
            ch = bar_chart([(f"{k}", v) for k, v in zip(range(1, 6), fails)], h=3.4, w=1.0, gap=0.8, color=CORAL).move_to(DOWN * 0.4)
            self.show(T("chance every shot fails", 40, MUTED, False).move_to(UP * 2.6))
            self.play(LaggedStart(*[FadeIn(c, shift=UP * 0.2) for c in ch], lag_ratio=0.25), run_time=self.rt(1.6))
            self.to_word("half")
            self.show(chip("about half, each shot", AMBER).move_to(UP * 1.8 + RIGHT * 3.5))

        with self.beat("m5"):
            self.clear()
            items = [("1 shot", 1 - (1 - P ** 15)), ("2", 1 - (1 - P ** 15) ** 2), ("3", 1 - (1 - P ** 15) ** 3), ("4", 1 - (1 - P ** 15) ** 4), ("5", 1 - (1 - P ** 15) ** 5)]
            ch = bar_chart(items, h=3.6, w=1.0, gap=0.8, hi={4}).move_to(DOWN * 0.4)
            for k, w in zip(range(5), ("One shot", "Two", "Three", "Four", "Five")):
                self.to_word(w)
                self.show(ch[k], rt=0.3)

        with self.beat("m6"):
            self.clear()
            self.head("100,000 simulated photos")
            r1 = row(T("1 shot", 54, INK), num := DecimalNumber(0, num_decimal_places=1, unit="\\%", color=MINT, font_size=80), buff=0.6)
            r1.move_to(UP * 0.6)
            r2 = row(T("5 shots", 54, INK), T("97.9%", 80, AMBER), buff=0.6).move_to(DOWN * 1.0)
            self.show(r1)
            self.play(ChangeDecimalToValue(num, 53.4), run_time=self.rt(1.0))
            self.to_word("Five shots")
            self.show(r2)

        with self.beat("m7"):
            self.clear(keep_head=False)
            self.show(col(T("99% sure?", 60, INK), big("7 shots", AMBER, 130), buff=0.3).move_to(UP * 0.6))
            self.to_word("divide")
            self.show(chip("rule: people ÷ 3", MINT, size=48).move_to(DOWN * 1.9))

        with self.beat("m8"):
            self.clear()
            strip = VGroup(*[Rectangle(width=0.66, height=1.0, stroke_color=BG, stroke_width=3).set_fill(MINT, 0.9) for _ in range(16)]).arrange(RIGHT, buff=0).move_to(UP * 0.8)
            self.show(icon("cloud", MUTED, 1.0).move_to(UP * 2.4), T("bad light: 15 blinks a minute", 44, INK).move_to(UP * 2.4 + RIGHT * 0.8))
            self.to_word("one moment in 16")
            self.show(strip)
            self.play(strip[5].animate.set_fill(CORAL, 1), run_time=self.rt(0.3))
            self.to_word("divide by 2")
            self.show(chip("people ÷ 2", AMBER, size=48).move_to(DOWN * 1.4))

        with self.beat("m9"):
            self.clear()
            ns = list(range(3, 20))
            vals = [1 - (1 - P ** n) ** math.ceil(n / 3) for n in ns]
            ax = Axes(x_range=[2, 20, 2], y_range=[0.8, 1.0, 0.05], x_length=9, y_length=4, axis_config={"color": MUTED},
                      tips=False).move_to(DOWN * 0.3)
            dots = VGroup(*[Dot(ax.c2p(n, v), radius=0.08, color=MINT) for n, v in zip(ns, vals)])
            lab = T("group size", 30, MUTED, False).next_to(ax, DOWN, buff=0.1)
            band = T("88% to 99%", 56, AMBER).move_to(UP * 2.3)
            self.play(Create(ax), FadeIn(lab), run_time=self.rt(0.6))
            self.play(LaggedStart(*[FadeIn(d, scale=1.5) for d in dots], lag_ratio=0.08), run_time=self.rt(1.4))
            self.to_word("88")
            self.show(band)

        # ======================= 5. where the rule breaks
        with self.beat("r1"):
            self.chapter("Where the rule breaks")
            self.r_rows = VGroup()
            line = row(T("30 people, 10 shots", 50, INK, False), T("96%", 60, MINT), buff=0.7)
            self.r_rows.add(line)
            self.r_rows.arrange(DOWN, aligned_edge=LEFT, buff=0.4).move_to(UP * 0.8)
            self.to_word("30 people")
            self.show(line)

        with self.beat("r2"):
            l2 = row(T("60 people, 20 shots", 50, INK, False), T("80%", 60, AMBER), buff=0.7)
            l3 = row(T("90 people, 30 shots", 50, INK, False), T("48%", 60, CORAL), buff=0.7)
            l2.next_to(self.r_rows, DOWN, buff=0.4, aligned_edge=LEFT)
            l3.next_to(l2, DOWN, buff=0.4, aligned_edge=LEFT)
            self.to_word("60 people")
            self.show(l2)
            self.to_word("90 people")
            self.show(l3)
            self.to_word("Worse")
            self.play(Indicate(l3[1], color=CORAL, scale_factor=1.3), run_time=self.rt(0.6))

        with self.beat("r3"):
            self.clear()
            ax = Axes(x_range=[0, 100, 10], y_range=[0, 1, 0.25], x_length=10, y_length=4.2, axis_config={"color": MUTED}, tips=False).move_to(DOWN * 0.35)
            cliff = ax.plot(lambda n: P ** n, x_range=[0, 100], color=CORAL, stroke_width=6)
            shots = ax.plot(lambda n: n / 3 / 34, x_range=[0, 100], color=MINT, stroke_width=6)
            self.play(Create(ax), run_time=self.rt(0.5))
            self.to_word("cliff")
            self.play(Create(cliff), run_time=self.rt(1.2))
            self.show(T("one shot's chance", 36, CORAL).next_to(ax.c2p(20, P ** 20), UR, buff=0.2))
            self.to_word("straight line")
            self.play(Create(shots), run_time=self.rt(1.0))
            self.show(T("shots from the rule", 36, MINT).next_to(ax.c2p(85, 85 / 3 / 34), UL, buff=0.2))
            self.to_word("cliff wins")
            self.play(Indicate(cliff, color=CORAL), run_time=self.rt(0.6))

        with self.beat("r3b"):
            self.clear()
            g = faces(90, shut={7, 33, 58, 81}, per_row=18, r=0.2, buff=0.08).move_to(DOWN * 0.3)
            self.show(g)
            self.to_word("about 4")
            self.play(*[Indicate(g[i], color=CORAL, scale_factor=1.6) for i in (7, 33, 58, 81)], run_time=self.rt(0.8))
            self.to_word("zero")
            self.show(chip("zero shut = rare", CORAL).move_to(UP * 2.4))

        with self.beat("r4"):
            self.clear()
            self.show(row(T("1 shot, 90 people:", 54, INK, False), T("2%", 80, CORAL), buff=0.5).move_to(UP * 0.9))
            self.to_word("210")
            self.show(row(T("99% sure:", 54, INK, False), T("210 shots", 90, AMBER), buff=0.5).move_to(DOWN * 0.8))

        with self.beat("r4b"):
            self.to_word("three and a half")
            self.show(chip("3.5 minutes of smiling", CORAL, size=44).move_to(DOWN * 2.4))

        with self.beat("r5"):
            self.clear()
            steps = col(T("1. one shot's chance = 96% ^ people", 46, INK, False),
                        T("2. shots needed = log(1%) / log(1 − that)", 46, INK, False), buff=0.5).move_to(UP * 0.2)
            fit(steps, 12.5, 3)
            self.to_word("Work out")
            self.show(steps[0])
            self.to_word("count the shots")
            self.show(steps[1])

        # ======================= 6. bursts and countdowns
        with self.beat("i1"):
            self.chapter("Bursts and countdowns")
            self.to_word("independent")
            self.show(chip("multiplying needs independent shots", MINT, size=44).move_to(UP * 0.8))
            self.to_word("hold down")
            self.show(icon("camera", AMBER, 1.6).move_to(DOWN * 1.2))

        with self.beat("i2"):
            self.clear()
            frames = VGroup(*[RoundedRectangle(corner_radius=0.06, width=1.0, height=1.0, stroke_color=INK, stroke_width=3).set_fill(PANEL, 1) for _ in range(10)]).arrange(RIGHT, buff=0.12).move_to(UP * 0.8)
            self.play(LaggedStart(*[FadeIn(f) for f in frames], lag_ratio=0.08), run_time=self.rt(0.9))
            self.show(T("10 shots in 1 second", 44, INK).next_to(frames, UP, buff=0.3))
            self.to_word("quarter")
            blinkspan = Rectangle(width=frames[2].get_left()[0] * 0 + (frames[4].get_right()[0] - frames[2].get_left()[0]), height=0.2, stroke_width=0).set_fill(CORAL, 1)
            blinkspan.next_to(frames, DOWN, buff=0.3).align_to(frames[2], LEFT)
            self.play(GrowFromEdge(blinkspan, LEFT), run_time=self.rt(0.5))
            self.show(T("one blink", 40, CORAL).next_to(blinkspan, DOWN, buff=0.2))
            self.to_word("next two")
            self.play(*[frames[i].animate.set_stroke(CORAL, 6) for i in (2, 3, 4)], run_time=self.rt(0.4))

        with self.beat("i2b"):
            self.clear()
            self.show(T("gap > ¼ s", 90, MINT).move_to(UP * 0.8))
            self.to_word("nothing about the next")
            self.show(T("frames act independent", 50, INK, False).move_to(DOWN * 0.6))
            self.to_word("second apart")
            self.show(chip("1 s apart: plenty", AMBER).move_to(DOWN * 1.9))

        with self.beat("i3"):
            self.clear()
            self.head("15 people, 5 shots, simulated")
            r1 = row(T("0.1 s apart", 54, INK, False), T("90%", 90, CORAL), buff=0.8).move_to(UP * 0.6)
            r2 = row(T("1 s apart", 54, INK, False), T("98%", 90, MINT), buff=0.8).move_to(DOWN * 1.0)
            self.to_word("tenth")
            self.show(r1)
            self.to_word("second apart")
            self.show(r2)

        with self.beat("i3b"):
            self.to_word("three independent")
            self.show(chip("5 burst frames ≈ 3 real shots", AMBER, size=44).move_to(DOWN * 2.6))

        with self.beat("i4"):
            self.clear(keep_head=False)
            self.show(row(col(T("1 in 10", 90, CORAL), T("burst sets fail", 40, MUTED, False)),
                          col(T("1 in 50", 90, MINT), T("spaced sets fail", 40, MUTED, False)), buff=2.0).move_to(UP * 0.2))
            self.to_word("spread")
            self.show(chip("spread them out", AMBER).move_to(DOWN * 2.0))

        with self.beat("i5"):
            self.clear()
            self.head("A viewer's point")
            cnt = row(T("1", 120, INK), T("2", 120, INK), T("3", 120, AMBER), icon("camera", INK, 1.4), buff=0.8).move_to(UP * 0.2)
            self.to_word("1, 2, 3")
            self.play(LaggedStart(*[FadeIn(c, scale=1.3) for c in cnt], lag_ratio=0.3), run_time=self.rt(1.2))
            self.to_word("worst case")
            self.show(chip("our numbers = the worst case", MINT, size=44).move_to(DOWN * 2.0))

        # ======================= 7. the phone's trick
        with self.beat("p1"):
            self.chapter("The phone's trick")
            shots = VGroup(*[photo(shut={k * 3 % 15, (k * 7 + 4) % 15}) for k in range(3)]).arrange(RIGHT, buff=0.4).move_to(UP * 0.4)
            self.show(shots)
            self.to_word("swap")
            self.show(T("Best Take: pick each face from any shot", 44, AMBER).move_to(DOWN * 1.9))
            self.p_shots = shots

        with self.beat("p1b"):
            self.to_word("10 seconds")
            self.show(chip("a few shots within ~10 s", MINT, size=40).move_to(UP * 2.4))

        with self.beat("p2"):
            self.clear()
            a = col(T("before", 40, MUTED, False), T("everyone open\nin one shot", 50, CORAL), buff=0.3).move_to(LEFT * 3.2)
            b = col(T("now", 40, MUTED, False), T("each person open\nin any shot", 50, MINT), buff=0.3).move_to(RIGHT * 3.2)
            self.show(a)
            self.to_word("Each person")
            self.show(b)

        with self.beat("p3"):
            self.clear()
            fs = VGroup(*[face(True, 0.55) for _ in range(5)]).arrange(RIGHT, buff=0.5).move_to(UP * 0.9)
            self.show(fs)
            self.to_word("five times over")
            self.show(T("(1/24)⁵", 70, INK).move_to(DOWN * 0.6))
            self.to_word("8 million")
            self.show(T("1 in 8 million", 70, AMBER).move_to(DOWN * 1.9))

        with self.beat("p4"):
            self.clear()
            self.show(row(T("98%", 110, MINT), Arrow(LEFT, RIGHT, color=MUTED), T("99.9998%", 110, AMBER), buff=0.5).move_to(UP * 0.4))
            self.show(T("same five shots", 46, MUTED, False).move_to(DOWN * 1.4))

        with self.beat("p4b"):
            self.to_word("50 people")
            self.show(T("50 people: still > 99.99%", 50, MINT).move_to(DOWN * 2.5))

        with self.beat("p5"):
            self.clear()
            self.show(T("everyone lucky at once", 60, CORAL).move_to(UP * 0.8))
            self.to_word("each person")
            self.show(T("each person lucky once", 60, MINT).move_to(DOWN * 0.6))

        with self.beat("p6"):
            self.clear()
            self.head("Same math, every December")
            pts = [LEFT * 6 + RIGHT * i * 0.24 + UP * 0.35 * math.sin(i * 0.5) for i in range(50)]
            wire = VMobject(color=MUTED, stroke_width=3).set_points_smoothly(pts)
            bulbs = VGroup(*[bulb().move_to(p_) for p_ in pts])
            self.play(Create(wire), FadeIn(bulbs, lag_ratio=0.02), run_time=self.rt(1.0))
            self.to_word("one dead bulb")
            self.play(bulbs[23].animate.set_fill(DIM, 1), run_time=self.rt(0.3))
            self.to_word("whole string")
            self.play(*[b_.animate.set_fill(DIM, 1) for b_ in bulbs], run_time=self.rt(0.5))
            self.p_bulbs, self.p_wire = bulbs, wire

        with self.beat("p7"):
            self.play(*[b_.animate.set_fill(AMBER, 1) for b_ in self.p_bulbs], run_time=self.rt(0.4))
            self.to_word("99%")
            self.show(T("each bulb: 99%", 50, INK).move_to(DOWN * 1.4))
            self.to_word("61")
            self.show(T("all 50: 0.99⁵⁰ = 61%", 60, AMBER).move_to(DOWN * 2.4))

        with self.beat("p8"):
            self.to_word("bypass")
            self.play(self.p_bulbs[23].animate.set_fill(DIM, 1), run_time=self.rt(0.3))
            self.show(chip("bypass: the rest stay lit", MINT).move_to(UP * 1.9))
            self.to_word("work for itself")
            self.play(Indicate(self.p_bulbs, color=AMBER, scale_factor=1.05), run_time=self.rt(0.6))

        # ======================= 8. your turn
        with self.beat("y1"):
            self.chapter("Your turn")
            steps = VGroup(
                row(icon("users", INK, 0.8), T("count your group", 44, INK), buff=0.4),
                row(icon("divide", AMBER, 0.8), T("÷ 3 (÷ 2 in bad light)", 44, INK), buff=0.4),
                row(icon("timer", MINT, 0.8), T("space the shots out", 44, INK), buff=0.4),
                row(icon("smartphone", MINT, 0.8), T("big group: do the math, or swap faces", 44, INK), buff=0.4),
            ).arrange(DOWN, aligned_edge=LEFT, buff=0.35).move_to(DOWN * 0.4)
            fit(steps, 13, 5)
            for w, s in zip(("Count", "Divide", "Space", "big group"), steps):
                self.to_word(w)
                self.show(s, rt=0.4)

        with self.beat("y1b"):
            self.clear()
            rows = VGroup(row(T("1 shot", 50, INK, False), T("53%", 60, CORAL), buff=0.6),
                          row(T("5 spaced shots", 50, INK, False), T("98%", 60, MINT), buff=0.6),
                          row(T("5 shots + face swap", 50, INK, False), T("99.9998%", 60, AMBER), buff=0.6)).arrange(DOWN, aligned_edge=LEFT, buff=0.4).move_to(DOWN * 0.2)
            for w, r_ in zip(("one shot", "Five spaced", "face swapping"), rows):
                self.to_word(w)
                self.show(r_, rt=0.4)

        with self.beat("y2"):
            self.clear()
            self.head("Your turn")
            g = row(icon("smartphone", AMBER, 1.6), faces(15, per_row=5, r=0.3, buff=0.12), buff=1.0).move_to(UP * 0.4)
            self.show(g)
            self.to_word("how many shots")
            self.show(T("face swap, 15 people, 99%: how many shots?", 50, AMBER).move_to(DOWN * 1.9))

        with self.beat("y3"):
            self.to_word("comments")
            self.show(chip("answer in the comments", MINT, size=44).move_to(DOWN * 3.0))


class Thumbnail(Scene):
    def construct(self):
        g = faces(15, shut={9}, per_row=5, r=0.55, buff=0.22).move_to(DOWN * 1.1 + RIGHT * 3.2)
        top = fit(Text("1 shot = 53%", font=FONT_BOLD, color=AMBER, font_size=140), 13, 2).move_to(UP * 2.2)
        sub = Text("how many\nso nobody\nblinks?", font=FONT_BOLD, color=INK, font_size=80, line_spacing=0.9).move_to(LEFT * 3.6 + DOWN * 1.1)
        self.add(g, top, sub)
