"""How a JPEG deletes 90% of your photo, step by step. Long-form, 16:9, Manim.

Expands the 24 Nov Short (jpeg-tenth). Chapters: 90% gone / your photo in numbers / brightness and
color / 64 patterns / the ruthless step / packing the zeros / when you can tell / your turn.
Every number is computed in verify.py; every picture on screen is computed here from the Kodak
parrots photo (photo/kodim23.png) with the same steps.
"""
import io
import json
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.fft import dctn, idctn

from kit.brand import *
from kit.visuals import *

SAY = {b["id"]: b["say"] for b in json.load(open(os.path.join(EP, "script.json")))["beats"]}

# ------------------------------------------------------------------ the pictures
PAR = Image.open(os.path.join(EP, "photo", "kodim23.png")).convert("RGB")
RGB = np.asarray(PAR)
YCC = np.asarray(PAR.convert("YCbCr")).astype(float)
Q50 = np.array([16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99]).reshape(8, 8)


def qtab(q):
    s = 5000 / q if q < 50 else 200 - 2 * q
    return np.clip(np.floor((Q50 * s + 50) / 100), 1, 255)


def jpg(im, q, sub=2):
    b = io.BytesIO()
    im.save(b, "JPEG", quality=q, subsampling=sub)
    return Image.open(io.BytesIO(b.getvalue())).convert("RGB")


def ycc_to_rgb(y, cb, cr):
    a = np.stack([y, cb, cr], -1).clip(0, 255).astype(np.uint8)
    return np.asarray(Image.fromarray(a, "YCbCr").convert("RGB"))


Y, CB, CR = YCC[:, :, 0], YCC[:, :, 1], YCC[:, :, 2]
GRAY = np.repeat(Y.clip(0, 255).astype(np.uint8)[:, :, None], 3, -1)
CB_IMG = ycc_to_rgb(np.full_like(Y, 128), CB, np.full_like(Y, 128))
CR_IMG = ycc_to_rgb(np.full_like(Y, 128), np.full_like(Y, 128), CR)


def half(c):
    h, w = c.shape
    s = c.reshape(h // 2, 2, w // 2, 2).mean(axis=(1, 3))
    return np.repeat(np.repeat(s, 2, 0), 2, 1)


SUB = ycc_to_rgb(Y, half(CB), half(CR))
TY, TX = 33 * 8, 56 * 8                     # the feather tile (verify.py: 12 of 64 survive at q75)
TILE = Y[TY:TY + 8, TX:TX + 8]
TCO = dctn(TILE - 128, norm="ortho")
TQ = np.round(TCO / qtab(75))
TREC = idctn(TQ * qtab(75), norm="ortho") + 128


def basis(u, v):
    x = np.arange(8)
    cu = np.cos((2 * x + 1) * u * np.pi / 16)
    cv = np.cos((2 * x + 1) * v * np.pi / 16)
    return np.outer(cu, cv)


def basis_grid(cell=24, gap=4):
    n = 8 * cell + 7 * gap
    out = np.full((n, n, 3), (14, 23, 38), np.uint8)
    for u in range(8):
        for v in range(8):
            b = basis(u, v)
            b = (b - b.min()) / (np.ptp(b) or 1) if (u or v) else np.ones((8, 8)) * 0.75
            g = (np.kron(b, np.ones((cell // 8, cell // 8))) * 255).astype(np.uint8)
            y0, x0 = u * (cell + gap), v * (cell + gap)
            out[y0:y0 + cell, x0:x0 + cell] = g[:, :, None]
    return out


def gray_tile(a):
    return np.repeat(np.clip(a, 0, 255).astype(np.uint8)[:, :, None], 3, -1)


def text_image():
    im = Image.new("RGB", (240, 90), "white")
    d = ImageDraw.Draw(im)
    try:
        f = ImageFont.truetype("/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf", 64)
    except Exception:
        f = ImageFont.load_default()
    d.text((14, 6), "JPEG", fill="black", font=f)
    return im


TXT = text_image()
TXT_J = jpg(TXT, 30)


def resave(n, vary):
    cur = PAR
    for k in range(1, n + 1):
        cur = jpg(cur, 60 + (k * 7) % 30 if vary else 75)
    return np.asarray(cur)


# ------------------------------------------------------------------ helpers
def T(s, size=44, color=INK, bold=True):
    return Text(s, font=FONT_BOLD if bold else FONT_MED, color=color, font_size=size)


def M(s, size=40, color=INK):
    return Text(s, font=FONT_MONO, color=color, font_size=size)


def big(s, color=AMBER, size=150):
    return Text(s, font=FONT_BOLD, color=color, font_size=size)


def _grp(mobs):
    return VGroup(*mobs) if all(isinstance(m, VMobject) for m in mobs) else Group(*mobs)


def row(*mobs, buff=0.6):
    return _grp(mobs).arrange(RIGHT, buff=buff)


def col(*mobs, buff=0.35):
    return _grp(mobs).arrange(DOWN, buff=buff)


def pic(arr, h=4.0, nearest=False):
    m = ImageMobject(np.asarray(arr).astype(np.uint8))
    if nearest:
        m.set_resampling_algorithm(RESAMPLING_ALGORITHMS["nearest"])
    m.height = h
    return m


def framed(m, color=DIM):
    return Group(m, SurroundingRectangle(m, color=color, buff=0.03, stroke_width=3))


def captioned(m, text, color=MUTED, size=34):
    return Group(m, T(text, size, color, bold=False).next_to(m, DOWN, buff=0.2))


def num_grid(a, size=26, color_fn=None, cell=0.5, cell_y=None):
    g = VGroup()
    for i in range(8):
        for j in range(8):
            v = int(a[i, j])
            c = color_fn(i, j, v) if color_fn else INK
            g.add(M(str(v), size, c).move_to(RIGHT * j * cell + DOWN * i * (cell_y or cell)))
    return g.move_to(ORIGIN)


def size_row(label, kb, frac, color, w=8.0):
    bar = size_bar(w, 0.5, frac, color)
    return VGroup(T(label, 36, INK).next_to(bar, LEFT, buff=0.35), bar, T(kb, 36, color).next_to(bar, RIGHT, buff=0.3))


class Episode(SurprisalScene):
    _head = None

    def head(self, text, color=INK):
        new = headline(text, color, size=56)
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
        new = headline(title, INK, size=56)
        self.play(ReplacementTransform(card_, new), run_time=self.rt(0.5))
        self._head = new

    def drift(self, mob, scale=1.03):
        rt = max(0.3, self.left() - 0.1)
        self.play(mob.animate.scale(scale), run_time=rt, rate_func=rate_functions.linear)

    # ------------------------------------------------------------ the episode
    def construct(self):
        # ======================= 1. 90% gone
        with self.beat("hook"):
            photo = framed(pic(RGB, 4.2)).move_to(LEFT * 3.4 + DOWN * 0.3)
            top = col(T("90% deleted.", 84, AMBER), T("Looks the same.", 64, INK), buff=0.25).move_to(RIGHT * 3.6 + UP * 0.6)
            lab = T("1.18 MB  →  77 KB", 46, MINT).move_to(RIGHT * 3.6 + DOWN * 1.4)
            grp = Group(photo, top, lab)
            self.open_with(grp)
            self.drift(grp, 1.02)

        with self.beat("promise"):
            self.play(FadeOut(grp), run_time=self.rt(0.4))
            items = row(col(icon("trash-2", CORAL, 1.3), T("what it throws away", 34, INK, False)),
                        col(icon("eye", MINT, 1.3), T("why you never notice", 34, INK, False)),
                        col(icon("search", AMBER, 1.3), T("3 ways to catch it", 34, INK, False)), buff=1.0).move_to(UP * 0.1)
            fit(items, 12.5, 3)
            self.to_word("throws away")
            self.show(items[0])
            self.to_word("never notice")
            self.show(items[1])
            self.to_word("three ways")
            self.show(items[2])

        with self.beat("p1"):
            self.clear()
            grid = Group(*[pic(np.asarray(jpg(PAR, q)), 1.25) for q in (95, 75, 50, 90, 60, 85)]).arrange_in_grid(2, 3, buff=0.2).move_to(UP * 0.5)
            self.play(LaggedStart(*[FadeIn(g, scale=0.9) for g in grid], lag_ratio=0.15), run_time=self.rt(1.5))
            self.to_word("2015")
            self.show(chip("several billion JPEGs a day (2015)", AMBER, size=40).move_to(DOWN * 2.1))

        with self.beat("p2"):
            self.clear()
            yr = year_stamp("1992", INK, 130).move_to(UP * 0.9)
            self.show(yr)
            self.to_word("Joint")
            name = row(*[row(T(a, 70, AMBER), T(b, 56, MUTED), buff=0.04) for a, b in (("J", "oint"), ("P", "hotographic"), ("E", "xperts"), ("G", "roup"))], buff=0.35).move_to(DOWN * 0.9)
            fit(name, 12.5, 1.2)
            self.show(name)
            self.to_word("name")
            self.show(T("JPEG", 80, AMBER).move_to(DOWN * 2.1))

        # ======================= 2. your photo in numbers
        with self.beat("n1"):
            self.chapter("Your photo in numbers")
            crop = RGB[180:188, 420:428]
            px = framed(pic(crop, 4.0, nearest=True), MUTED).move_to(LEFT * 3.2 + DOWN * 0.3)
            self.show(px)
            self.to_word("three numbers")
            r, g, b = (int(v) for v in crop[3, 3])
            trip = col(T(f"R {r}", 60, CORAL), T(f"G {g}", 60, MINT), T(f"B {b}", 60, "#6FA8FF"), buff=0.3).move_to(RIGHT * 3.2 + DOWN * 0.1)
            sq = Square(0.5, color=AMBER, stroke_width=6).move_to(px[0].get_corner(UL) + RIGHT * 3.5 * 0.5 + DOWN * 3.5 * 0.5)
            self.play(Create(sq), run_time=self.rt(0.4))
            self.to_word("how much red")
            self.show(trip)
            self.to_word("0 to 255")
            self.show(T("each 0 to 255", 40, MUTED).next_to(trip, DOWN, buff=0.4))

        with self.beat("n2"):
            self.clear()
            eq = row(T("3 bytes", 64, INK), T("×", 64, MUTED), T("12 million pixels", 64, INK), buff=0.4).move_to(UP * 0.9)
            fit(eq, 12.5, 1.5)
            self.to_word("three bytes")
            self.show(eq)
            self.to_word("36 million")
            self.play(FadeIn(big("36 MB", AMBER, 140).move_to(DOWN * 1.0), scale=1.2), run_time=self.rt(0.5))

        with self.beat("n3"):
            self.clear()
            photo = framed(pic(RGB, 4.4)).move_to(LEFT * 2.6 + DOWN * 0.2)
            self.show(photo)
            self.to_word("Kodak")
            self.show(T("Kodak test image", 36, MUTED).move_to(RIGHT * 4.2 + UP * 1.4))
            self.to_word("768")
            self.show(T("768 × 512", 56, INK).move_to(RIGHT * 4.2 + UP * 0.3))
            self.to_word("1.18")
            self.play(FadeIn(T("1.18 MB raw", 60, AMBER).move_to(RIGHT * 4.2 + DOWN * 0.9), scale=1.2), run_time=self.rt(0.5))

        with self.beat("n4"):
            self.clear()
            a = captioned(framed(pic(RGB, 3.6)), "raw: 1.18 MB").move_to(LEFT * 3.4 + DOWN * 0.1)
            b = captioned(framed(pic(np.asarray(jpg(PAR, 90)), 3.6)), "JPEG q90: 77 KB", AMBER).move_to(RIGHT * 3.4 + DOWN * 0.1)
            self.show(a)
            self.to_word("77")
            self.show(b)
            self.to_word("15 times")
            self.play(FadeIn(chip("15× smaller", AMBER, size=48).move_to(UP * 2.3), scale=1.3), run_time=self.rt(0.5))

        with self.beat("n4b"):
            self.clear()
            rows_ = VGroup(size_row("raw", "1,180 KB", 1.0, MUTED), size_row("lossless", "557 KB", 557 / 1180, MINT),
                           size_row("JPEG", "77 KB", 77 / 1180, AMBER)).arrange(DOWN, buff=0.55, aligned_edge=RIGHT).move_to(DOWN * 0.2)
            self.show(rows_[0])
            self.to_word("loses nothing")
            self.show(rows_[1])
            self.to_word("560")
            self.play(Indicate(rows_[1][2], color=MINT), run_time=self.rt(0.5))
            self.to_word("other road")
            self.show(rows_[2])

        with self.beat("n5"):
            self.clear()
            q = T("14 of every 15 bytes: where did they go?", 56, INK).move_to(UP * 1.2)
            fit(q, 12.5, 1.2)
            self.show(q)
            self.to_word("four steps")
            steps = row(*[chip(s, c, size=34) for s, c in (("1 split", MINT), ("2 shrink color", MINT), ("3 patterns", AMBER), ("4 round", CORAL))], buff=0.35).move_to(DOWN * 0.6)
            fit(steps, 13, 1)
            self.play(LaggedStart(*[FadeIn(s, shift=UP * 0.2) for s in steps], lag_ratio=0.2), run_time=self.rt(1.2))
            self.to_word("weakness")
            self.show(row(icon("eye", AMBER, 0.9), T("each one aims at your eyes", 40, AMBER), buff=0.3).move_to(DOWN * 2.1))

        # ======================= 3. brightness and color
        with self.beat("c1"):
            self.chapter("Brightness and color")
            chans = row(T("R", 80, CORAL), T("G", 80, MINT), T("B", 80, "#6FA8FF"), buff=0.6).move_to(LEFT * 3.5)
            self.show(chans)
            self.to_word("brightness and color")
            arrow = Arrow(LEFT * 1.4, RIGHT * 1.0, color=MUTED, stroke_width=6)
            out = col(T("brightness", 56, INK), T("color", 56, AMBER), buff=0.4).move_to(RIGHT * 3.4)
            self.play(GrowArrow(arrow), run_time=self.rt(0.4))
            self.show(out)

        with self.beat("c2"):
            self.clear()
            mix = row(T("Y =", 56, INK), T("0.30 R", 56, CORAL), T("+", 56, MUTED), T("0.59 G", 56, MINT), T("+", 56, MUTED), T("0.11 B", 56, "#6FA8FF"), buff=0.3).move_to(UP * 1.6)
            fit(mix, 12.5, 1.2)
            self.show(mix)
            self.to_word("Green counts")
            self.play(Indicate(mix[3], color=MINT, scale_factor=1.3), run_time=self.rt(0.6))
            g = framed(pic(GRAY, 2.9)).move_to(DOWN * 1.0)
            self.show(g)

        with self.beat("c3"):
            self.clear()
            cb = captioned(framed(pic(CB_IMG, 2.9)), "how blue").move_to(LEFT * 3.0 + DOWN * 0.3)
            cr = captioned(framed(pic(CR_IMG, 2.9)), "how red").move_to(RIGHT * 3.0 + DOWN * 0.3)
            self.to_word("two color")
            self.show(cb)
            self.to_word("how red")
            self.show(cr)

        with self.beat("c4"):
            self.clear()
            y_ = captioned(framed(pic(GRAY, 2.5)), "brightness", INK).move_to(LEFT * 4.4 + DOWN * 0.2)
            cb = captioned(framed(pic(CB_IMG, 2.5)), "blue").move_to(DOWN * 0.2)
            cr = captioned(framed(pic(CR_IMG, 2.5)), "red").move_to(RIGHT * 4.4 + DOWN * 0.2)
            self.show(y_)
            self.to_word("every feather")
            self.play(Indicate(y_[0], color=AMBER, scale_factor=1.05), run_time=self.rt(0.6))
            self.to_word("color channels")
            self.show(cb, cr)
            self.to_word("blurry")
            self.show(T("soft, blurry blobs", 40, AMBER).move_to(UP * 2.3))

        with self.beat("c5"):
            self.clear()
            eye = icon("eye", AMBER, 1.6).move_to(UP * 1.1)
            self.show(eye)
            self.to_word("detail in brightness")
            self.show(row(T("brightness detail", 44, INK), T("✓", 60, MINT), T("color detail", 44, INK), T("✗", 60, CORAL), buff=0.35).move_to(DOWN * 0.4))
            self.to_word("half the width")
            self.show(chip("color at ½ width × ½ height", AMBER, size=44).move_to(DOWN * 1.9))

        with self.beat("c6"):
            self.clear()
            grid = VGroup(*[Square(0.9, stroke_color=MUTED, stroke_width=3).move_to(RIGHT * (j - 0.5) * 0.9 + UP * (0.5 - i) * 0.9) for i in range(2) for j in range(2)]).move_to(LEFT * 3.8 + UP * 0.4)
            self.show(grid)
            self.to_word("One color sample")
            dot = Dot(grid.get_center(), radius=0.28, color=AMBER)
            self.play(FadeIn(dot, scale=1.6), *[sq.animate.set_fill(AMBER, 0.25) for sq in grid], run_time=self.rt(0.5))
            self.show(T("4 pixels, 1 color sample", 36, MUTED).next_to(grid, DOWN, buff=0.35))
            self.to_word("Three bytes")
            eq = row(T("3 bytes", 64, INK), T("→", 64, MUTED), T("1.5 bytes", 64, AMBER), buff=0.4).move_to(RIGHT * 2.6 + UP * 0.6)
            self.show(eq)
            self.to_word("Half the photo")
            self.play(FadeIn(chip("half gone already", CORAL, size=44).move_to(RIGHT * 2.6 + DOWN * 1.0), scale=1.3), run_time=self.rt(0.5))

        with self.beat("c7"):
            self.clear()
            y0, x0 = 140, 470
            a = captioned(framed(pic(RGB[y0:y0 + 64, x0:x0 + 96], 3.4, nearest=True)), "full color").move_to(LEFT * 3.3 + DOWN * 0.2)
            b = captioned(framed(pic(SUB[y0:y0 + 64, x0:x0 + 96], 3.4, nearest=True)), "¼ color", AMBER).move_to(RIGHT * 3.3 + DOWN * 0.2)
            self.show(a)
            self.to_word("quarter")
            self.show(b)
            self.to_word("hunt")
            self.play(a.animate.scale(1.05), b.animate.scale(1.05), run_time=self.rt(1.0))
            self.to_word("normal size")
            self.play(FadeOut(a), FadeOut(b), run_time=self.rt(0.3))
            self.show(row(pic(RGB, 2.6), pic(SUB, 2.6), buff=0.5).move_to(DOWN * 0.1))

        with self.beat("c8"):
            self.clear()
            rows_ = VGroup(size_row("full color", "440 KB", 1.0, MUTED, 7), size_row("¼ color", "272 KB", 272 / 440, AMBER, 7)).arrange(DOWN, buff=0.6, aligned_edge=RIGHT).move_to(UP * 0.4)
            self.show(rows_)
            self.to_word("38%")
            self.play(FadeIn(big("−38%", AMBER, 120).move_to(DOWN * 1.7), scale=1.2), run_time=self.rt(0.5))

        with self.beat("sub"):
            self.clear()
            self.show(row(icon("bell", AMBER, 1.2), T("subscribe: the math inside everyday things", 44, INK), buff=0.4).move_to(UP * 0.2))
            self.to_word("twice a day")
            self.show(T("a new one twice a day", 40, MUTED).move_to(DOWN * 1.2))

        # ======================= 4. 64 patterns
        with self.beat("d1"):
            self.chapter("64 patterns")
            g = pic(GRAY, 4.2)
            lines = VGroup()
            W_, H_ = g.width, g.height
            for k in range(0, 97, 8):
                x = -W_ / 2 + W_ * k / 96
                lines.add(Line(UP * H_ / 2 + RIGHT * x, DOWN * H_ / 2 + RIGHT * x, color=AMBER, stroke_width=1, stroke_opacity=0.6))
            for k in range(0, 65, 8):
                y = H_ / 2 - H_ * k / 64
                lines.add(Line(LEFT * W_ / 2 + UP * y, RIGHT * W_ / 2 + UP * y, color=AMBER, stroke_width=1, stroke_opacity=0.6))
            grp = Group(g, lines).move_to(LEFT * 2.4 + DOWN * 0.2)
            self.show(g.move_to(LEFT * 2.4 + DOWN * 0.2))
            self.to_word("8 pixels by 8")
            lines.move_to(g)
            self.play(Create(lines), run_time=self.rt(1.0))
            self.to_word("6,144")
            self.show(T("6,144 tiles", 60, AMBER).move_to(RIGHT * 4.2 + UP * 0.3))
            self.to_word("one tile at a time")
            self.show(T("one at a time", 40, MUTED).move_to(RIGHT * 4.2 + DOWN * 0.7))

        with self.beat("d2"):
            self.clear()
            t = framed(pic(gray_tile(TILE), 3.6, nearest=True), AMBER).move_to(LEFT * 3.8 + DOWN * 0.3)
            self.show(t)
            self.to_word("64 brightness")
            nums = num_grid(TILE, 22, cell=0.62).move_to(RIGHT * 2.8 + DOWN * 0.3)
            self.play(FadeIn(nums, lag_ratio=0.02), run_time=self.rt(1.0))
            self.to_word("64 bytes")
            self.show(T("64 bytes", 40, MUTED).next_to(nums, UP, buff=0.3))
            self.to_word("different language")
            self.play(Indicate(nums, color=AMBER, scale_factor=1.02), run_time=self.rt(0.6))

        with self.beat("d3"):
            self.clear()
            bg = pic(basis_grid(), 5.2, nearest=True).move_to(DOWN * 0.3)
            self.show(bg)
            s = 5.2 / 8
            def cell(u, v, c):
                return Square(s * 0.98, color=c, stroke_width=6).move_to(bg.get_corner(UL) + RIGHT * (v + 0.5) * s + DOWN * (u + 0.5) * s)
            self.to_word("flat")
            c0 = cell(0, 0, AMBER)
            self.play(Create(c0), run_time=self.rt(0.3))
            self.to_word("slow waves")
            c1, c2 = cell(0, 1, MINT), cell(1, 0, MINT)
            self.play(Create(c1), Create(c2), run_time=self.rt(0.4))
            self.to_word("checkerboard")
            c3 = cell(7, 7, CORAL)
            self.play(Create(c3), run_time=self.rt(0.4))

        with self.beat("d4"):
            self.clear()
            parts = [(0, 0), (0, 1), (1, 0), (1, 1)]
            mobs = []
            for (u, v) in parts:
                b = basis(u, v)
                b = (b - b.min()) / (np.ptp(b) or 1) if (u or v) else np.ones((8, 8)) * 0.75
                w = TCO[u, v]
                mobs.append(col(pic(gray_tile(b * 255), 1.4, nearest=True), M(f"{w:+.0f}", 34, AMBER if abs(w) > 20 else INK), buff=0.15))
            eqn = Group(framed(pic(gray_tile(TILE), 1.6, nearest=True), AMBER), T("=", 60, MUTED))
            for i, m in enumerate(mobs):
                eqn.add(m)
                eqn.add(T("+" if i < len(mobs) - 1 else "+ …", 50, MUTED))
            eqn.arrange(RIGHT, buff=0.3).move_to(UP * 0.3)
            fit(eqn, 13, 3)
            self.to_word("any 8 by 8")
            self.show(eqn[:2])
            self.to_word("A bit of this")
            self.play(LaggedStart(*[FadeIn(m) for m in eqn[2:]], lag_ratio=0.2), run_time=self.rt(1.4))
            self.to_word("64 weights")
            self.show(row(T("64 pixels", 44, MUTED), T("→", 44, MUTED), T("64 weights", 44, AMBER), buff=0.3).move_to(DOWN * 2.0))

        with self.beat("d5"):
            self.clear()
            name = T("discrete cosine transform", 64, AMBER).move_to(UP * 1.3)
            fit(name, 12.5, 1.2)
            self.show(name)
            self.to_word("Nasir Ahmed")
            t1 = col(year_stamp("1972", INK, 80), T("Nasir Ahmed proposes it", 36, INK, False), buff=0.2).move_to(LEFT * 3.2 + DOWN * 0.9)
            self.show(t1)
            self.to_word("1974")
            t2 = col(year_stamp("1974", INK, 80), T("published with 2 colleagues", 36, INK, False), buff=0.2).move_to(RIGHT * 3.2 + DOWN * 0.9)
            self.show(t2)

        with self.beat("d6"):
            self.clear()
            a = framed(pic(gray_tile(TILE), 2.6, nearest=True), AMBER).move_to(LEFT * 4.2)
            w = num_grid(np.round(TCO), 16, cell=0.56, color_fn=lambda i, j, v: AMBER if abs(v) > 20 else MUTED)
            b = framed(pic(gray_tile(idctn(TCO, norm="ortho") + 128), 2.6, nearest=True), MINT).move_to(RIGHT * 4.2)
            self.show(a)
            self.show(w.move_to(ORIGIN))
            self.to_word("backwards")
            self.show(b)
            self.to_word("exact same")
            self.show(chip("identical: nothing lost yet", MINT, size=40).move_to(DOWN * 2.2))

        with self.beat("d7"):
            self.clear()
            w = num_grid(np.round(TCO), 22, cell=0.72, color_fn=lambda i, j, v: AMBER if abs(v) > 20 else (INK if abs(v) > 5 else DIM))
            self.show(w.move_to(LEFT * 2.4 + DOWN * 0.3))
            self.to_word("almost the same")
            corner = SurroundingRectangle(VGroup(*[w[i * 8 + j] for i in range(3) for j in range(3)]), color=AMBER, buff=0.1)
            self.play(Create(corner), run_time=self.rt(0.5))
            self.to_word("nearly all the work")
            self.show(T("big weights:\ntop left", 44, AMBER).move_to(RIGHT * 4.6 + UP * 0.6))

        with self.beat("d8"):
            self.clear()
            bg = pic(basis_grid(), 4.4, nearest=True).move_to(LEFT * 3.0 + DOWN * 0.3)
            self.show(bg)
            s = 4.4 / 8
            tri = VGroup(*[Square(s * 0.98, color=AMBER, stroke_width=6).move_to(bg.get_corner(UL) + RIGHT * (v + 0.5) * s + DOWN * (u + 0.5) * s)
                           for u in range(3) for v in range(3) if u + v <= 2])
            self.to_word("6 slowest")
            self.play(Create(tri), run_time=self.rt(0.6))
            self.to_word("97%")
            self.play(FadeIn(big("97.5%", AMBER, 120).move_to(RIGHT * 3.6 + UP * 0.6), scale=1.2), run_time=self.rt(0.5))
            self.show(T("of the brightness", 40, MUTED).move_to(RIGHT * 3.6 + DOWN * 0.5))
            self.to_word("barely matter")
            self.play(bg.animate.set_opacity(0.6), run_time=self.rt(0.4))

        with self.beat("rehook"):
            self.clear(keep_head=False)
            l = col(T("matter", 56, AMBER), icon("arrow-up-left", AMBER, 1.2), buff=0.3).move_to(LEFT * 3.5)
            r = col(icon("arrow-down-right", MUTED, 1.2), T("don't", 56, MUTED), buff=0.3).move_to(RIGHT * 3.5)
            self.show(T("same 64 numbers, nothing saved yet", 50, INK).move_to(UP * 2.2))
            self.to_word("different corners")
            self.show(l, r)
            self.to_word("exploit")
            self.play(FadeIn(T("next: the step that cashes in", 48, AMBER).move_to(DOWN * 2.0), scale=1.15), run_time=self.rt(0.5))

        # ======================= 5. the ruthless step
        with self.beat("q1"):
            self.chapter("The ruthless step")
            eq = row(T("weight", 60, INK), T("÷", 60, MUTED), T("table", 60, MINT), T("→ round", 60, CORAL), buff=0.4).move_to(UP * 0.4)
            self.to_word("Divide")
            self.show(eq[:3])
            self.to_word("round")
            self.show(eq[3])
            self.show(M("37 ÷ 16 = 2.3 → 2", 44, MUTED).move_to(DOWN * 1.4))

        with self.beat("q2"):
            self.clear()
            tab = num_grid(Q50, 24, cell=0.8, cell_y=0.6, color_fn=lambda i, j, v: MINT if v < 30 else (INK if v < 80 else CORAL)).move_to(LEFT * 2.2 + DOWN * 0.3)
            self.show(tab)
            self.to_word("16")
            self.play(Indicate(tab[0], color=AMBER, scale_factor=1.8), run_time=self.rt(0.5))
            self.to_word("99")
            self.play(Indicate(tab[63], color=AMBER, scale_factor=1.8), run_time=self.rt(0.5))
            self.to_word("eyes are weakest")
            self.show(T("big numbers where\nyour eyes are weakest", 38, CORAL).move_to(RIGHT * 4.6 + DOWN * 0.3))

        with self.beat("q3"):
            self.clear()
            e = M("4 ÷ 99 = 0.04 → 0", 70, INK).move_to(UP * 1.0)
            self.show(e)
            self.to_word("zero")
            self.play(e.animate.set_color(CORAL), run_time=self.rt(0.3))
            self.to_word("Gone for good")
            self.play(FadeIn(stamp("GONE", CORAL, size=80).move_to(DOWN * 0.8), scale=1.8), run_time=self.rt(0.4))
            self.to_word("bookkeeping")
            self.show(T("the only lossy step; the rest is bookkeeping", 40, MUTED).move_to(DOWN * 2.3))

        with self.beat("q4"):
            self.clear()
            w = num_grid(TQ, 26, cell=0.55, color_fn=lambda i, j, v: AMBER if v != 0 else DIM).move_to(LEFT * 2.0 + DOWN * 0.3)
            self.show(T("feather tile, quality 75", 40, MUTED).move_to(UP * 2.3))
            self.show(w)
            self.to_word("only 12")
            self.play(*[Indicate(w[k], color=AMBER, scale_factor=1.5) for k in range(64) if TQ.flat[k] != 0], run_time=self.rt(0.6))
            self.show(T("12 survive", 60, AMBER).move_to(RIGHT * 4.0 + UP * 0.4))
            self.to_word("52")
            self.show(T("52 are zero", 52, MUTED).move_to(RIGHT * 4.0 + DOWN * 0.6))

        with self.beat("q5"):
            self.clear()
            a = captioned(framed(pic(gray_tile(TILE), 3.2, nearest=True)), "original").move_to(LEFT * 3.0 + DOWN * 0.2)
            b = captioned(framed(pic(gray_tile(TREC), 3.2, nearest=True), AMBER), "from 12 numbers", AMBER).move_to(RIGHT * 3.0 + DOWN * 0.2)
            self.show(a)
            self.to_word("Rebuild")
            self.show(b)
            self.to_word("off by about 2")
            self.show(chip("each pixel off by ~2 of 255", AMBER, size=40).move_to(UP * 2.3))

        with self.beat("q6"):
            self.clear()
            self.show(row(T("average tile:", 50, MUTED), T("8 kept", 60, AMBER), T("56 zero", 60, INK), buff=0.5).move_to(UP * 1.2))
            self.to_word("6 test photos")
            names = ["kodim03", "kodim05", "kodim07", "kodim15", "kodim19", "kodim23"]
            vals = [54.9, 43.4, 53.6, 53.6, 50.2, 56.3]
            bars = VGroup()
            for k, (n, v) in enumerate(zip(names, vals)):
                bar = Rectangle(width=0.9, height=v / 64 * 2.6, fill_color=MINT if n != "kodim23" else AMBER, fill_opacity=1, stroke_width=0)
                bar.move_to(RIGHT * (k - 2.5) * 1.4 + DOWN * 2.3, aligned_edge=DOWN)
                bars.add(VGroup(bar, M(f"{v:.0f}", 30, INK).next_to(bar, UP, buff=0.1)))
            self.play(LaggedStart(*[GrowFromEdge(b[0], DOWN) for b in bars], lag_ratio=0.1), run_time=self.rt(1.0))
            self.show(*[b[1] for b in bars], rt=0.3)
            self.to_word("fine detail")
            self.show(T("zeros of 64, quality 75", 32, MUTED).move_to(RIGHT * 4.9 + UP * 0.1))

        with self.beat("q7"):
            self.clear()
            slider = VGroup(Line(LEFT * 4, RIGHT * 4, color=MUTED, stroke_width=8), T("quality", 40, MUTED).move_to(LEFT * 5.3)).move_to(UP * 1.6)
            knob = Dot(RIGHT * 2.0 + UP * 1.6, radius=0.22, color=AMBER)
            self.show(slider, knob)
            self.to_word("scales the table")
            r75 = row(T("q75", 44, AMBER), M("÷2", 44, INK), M("16 → 8", 44, MINT), buff=0.5).move_to(DOWN * 0.2)
            self.to_word("halved")
            self.show(r75)
            self.to_word("quality 10")
            self.play(knob.animate.move_to(LEFT * 3.2 + UP * 1.6), run_time=self.rt(0.6))
            self.show(row(T("q10", 44, CORAL), M("×5", 44, INK), M("16 → 80, max 255", 44, CORAL), buff=0.5).move_to(DOWN * 1.4))

        with self.beat("q7b"):
            self.clear()
            QC = np.full((8, 8), 99)
            QC[:4, :4] = [[17, 18, 24, 47], [18, 21, 26, 66], [24, 26, 56, 99], [47, 66, 99, 99]]
            tab = num_grid(QC, 24, cell=0.8, cell_y=0.6, color_fn=lambda i, j, v: MINT if v < 30 else (INK if v < 80 else CORAL)).move_to(LEFT * 2.2 + DOWN * 0.3)
            self.show(T("color table", 44, AMBER).move_to(UP * 2.4))
            self.show(tab)
            self.to_word("17")
            self.play(Indicate(tab[0], color=AMBER, scale_factor=1.8), run_time=self.rt(0.5))
            self.to_word("rounded harder")
            self.show(T("color: rounded\neven harder", 40, CORAL).move_to(RIGHT * 4.7))

        with self.beat("q8"):
            self.clear()
            ims = [(90, "77 KB"), (75, "42 KB"), (10, "12 KB")]
            g = Group(*[captioned(framed(pic(np.asarray(jpg(PAR, q))[120:312, 330:618], 2.4, nearest=True)), f"q{q}: {kb}", AMBER if q == 10 else MUTED, 36)
                        for q, kb in ims]).arrange(RIGHT, buff=0.4).move_to(DOWN * 0.2)
            fit(g, 13.2, 4.5)
            self.to_word("quality 90")
            self.show(g[0])
            self.to_word("At 75")
            self.show(g[1])
            self.to_word("quality 10")
            self.show(g[2])
            self.to_word("hundred times")
            self.show(chip("100× smaller than raw", CORAL, size=40).move_to(UP * 2.4))

        # ======================= 6. packing the zeros
        with self.beat("z1"):
            self.chapter("Packing the zeros")
            cell = 0.55
            sq = VGroup(*[Square(cell, stroke_color=DIM, stroke_width=2).set_fill(AMBER if TQ[i, j] != 0 else PANEL, 0.8 if TQ[i, j] != 0 else 1)
                          .move_to(RIGHT * j * cell + DOWN * i * cell) for i in range(8) for j in range(8)]).move_to(DOWN * 0.3)
            self.show(sq)
            zz = sorted(((i, j) for i in range(8) for j in range(8)), key=lambda p: (p[0] + p[1], p[1] if (p[0] + p[1]) % 2 else p[0]))
            pts = [sq[i * 8 + j].get_center() for i, j in zz]
            path = VMobject(color=MINT, stroke_width=5).set_points_as_corners(pts)
            self.to_word("zigzag")
            self.play(Create(path), run_time=self.rt(2.4, 0.8), rate_func=rate_functions.linear)
            self.ZZ = zz

        with self.beat("z2"):
            self.clear()
            seq = [int(TQ[i, j]) for i, j in self.ZZ]
            last = max(k for k, v in enumerate(seq) if v != 0)
            shown = seq[:last + 1]
            toks = VGroup(*[M(str(v), 34, AMBER if v else MUTED) for v in shown]).arrange(RIGHT, buff=0.22)
            zeros = M("0 0 0 0 0 0 …", 34, DIM)
            line_ = VGroup(toks, zeros).arrange(RIGHT, buff=0.3).move_to(UP * 0.8)
            fit(line_, 13, 1)
            self.show(line_)
            self.to_word("end of block")
            eob = chip("EOB", MINT, size=40).move_to(zeros)
            self.play(ReplacementTransform(zeros, eob), run_time=self.rt(0.5))
            self.to_word("51 zeros")
            self.show(T("1 code instead of 51 zeros (average)", 44, MINT).move_to(DOWN * 1.2))

        with self.beat("z3"):
            self.clear()
            tab = VGroup(row(T("a ±1", 40, AMBER), M("00", 44, INK), buff=0.5),
                         row(T("end of block", 40, MINT), M("1010", 44, INK), buff=0.5),
                         row(T("rare: 15 zeros, then a big value", 40, CORAL), M("1111111111111110", 44, INK), buff=0.5)).arrange(DOWN, buff=0.4, aligned_edge=LEFT).move_to(DOWN * 0.1)
            fit(tab, 12.5, 3.5)
            self.show(T("the standard's brightness code table", 34, MUTED).move_to(UP * 2.3))
            self.to_word("short codes")
            self.show(tab[0], tab[1])
            self.to_word("long codes")
            self.show(tab[2])
            self.to_word("Huffman")
            self.show(row(icon("file-archive", MINT, 1.0), T("Huffman coding, like zip", 40, MINT), buff=0.3).move_to(DOWN * 2.2))

        with self.beat("z4"):
            self.clear()
            a = col(big("24", MUTED, 140), T("bits per pixel, raw", 40, MUTED), buff=0.2).move_to(LEFT * 3.4)
            b = col(big("0.85", AMBER, 140), T("bits per pixel, q75", 40, AMBER), buff=0.2).move_to(RIGHT * 3.4)
            self.to_word("24 bits")
            self.show(a)
            self.to_word("0.85")
            self.play(FadeIn(b, scale=1.2), run_time=self.rt(0.5))
            self.to_word("Less than one bit")
            self.show(chip("under 1 bit per pixel", AMBER, size=44).move_to(DOWN * 2.2))

        with self.beat("z5"):
            self.clear()
            steps = VGroup(*[row(chip(n, c, size=36), T(s, 44, INK), buff=0.4) for n, s, c in
                             (("1", "split brightness from color", MINT), ("2", "shrink the color", MINT),
                              ("3", "rewrite each tile as 64 patterns", AMBER), ("4", "round off what your eyes ignore", CORAL))]
                           ).arrange(DOWN, aligned_edge=LEFT, buff=0.35).move_to(DOWN * 0.2)
            for w, s in zip(("Split", "Shrink", "Rewrite", "Round"), steps):
                self.to_word(w)
                self.show(s, rt=0.35)
            self.to_word("90%")
            self.play(FadeOut(steps), run_time=self.rt(0.3))
            self.play(FadeIn(col(T("90% deleted.", 90, AMBER), T("Looks the same.", 64, INK), buff=0.3).move_to(UP * 0.1), scale=1.1), run_time=self.rt(0.5))

        # ======================= 7. when you can tell
        with self.beat("f1"):
            self.chapter("When you can tell")
            self.show(row(*[col(icon(n, c, 1.3), T(t, 34, INK, False)) for n, t, c in
                            (("grid-3x3", "low quality", CORAL), ("type", "sharp edges", AMBER), ("repeat", "re-saving", MINT))], buff=1.6).move_to(DOWN * 0.2))

        with self.beat("f2"):
            self.clear()
            crop = np.asarray(jpg(PAR, 10))[16:112, 16:208]
            a = captioned(framed(pic(RGB[16:112, 16:208], 3.0, nearest=True)), "original").move_to(LEFT * 3.4 + DOWN * 0.2)
            b = captioned(framed(pic(crop, 3.0, nearest=True), CORAL), "quality 10", CORAL).move_to(RIGHT * 3.4 + DOWN * 0.2)
            self.show(a)
            self.to_word("quality right down")
            self.show(b)
            self.to_word("8 by 8 grid")
            self.play(b.animate.scale(1.12), run_time=self.rt(0.8))
            self.to_word("little squares")
            self.show(T("8 × 8 squares", 44, CORAL).move_to(UP * 2.4))

        with self.beat("f3"):
            self.clear()
            a = captioned(framed(pic(np.asarray(TXT), 1.9, nearest=True)), "original").move_to(UP * 1.1)
            b = captioned(framed(pic(np.asarray(TXT_J), 1.9, nearest=True), AMBER), "JPEG quality 30", AMBER).move_to(DOWN * 1.5)
            self.to_word("Text")
            self.show(a)
            self.to_word("fast patterns")
            self.show(b)
            self.to_word("ripple")
            self.play(b.animate.scale(1.25), run_time=self.rt(0.8))

        with self.beat("f4"):
            self.clear()
            self.show(row(icon("monitor", INK, 1.4), T("screenshot of text", 44, INK), buff=0.4).move_to(UP * 1.2))
            self.to_word("PNG")
            self.show(row(chip("JPEG: photos", AMBER, size=44), chip("PNG: text, drawings", MINT, size=44), buff=0.6).move_to(DOWN * 0.8))

        with self.beat("f5"):
            self.clear()
            same = resave(100, False)
            a = captioned(framed(pic(np.asarray(jpg(PAR, 75))[150:310, 380:620], 2.8)), "saved once").move_to(LEFT * 3.4 + DOWN * 0.2)
            b = captioned(framed(pic(same[150:310, 380:620], 2.8), MINT), "saved 100× at q75", MINT).move_to(RIGHT * 3.4 + DOWN * 0.2)
            self.show(a)
            self.to_word("100 times")
            self.show(b)
            self.to_word("same place")
            self.show(chip("same rounding, same result", MINT, size=40).move_to(UP * 2.4))

        with self.beat("f6"):
            self.clear()
            vary = resave(100, True)
            a = captioned(framed(pic(np.asarray(jpg(PAR, 75))[150:310, 380:620], 2.8)), "saved once").move_to(LEFT * 3.4 + DOWN * 0.2)
            b = captioned(framed(pic(vary[150:310, 380:620], 2.8), CORAL), "100 saves, shifting quality", CORAL).move_to(RIGHT * 3.4 + DOWN * 0.2)
            self.show(a)
            self.to_word("change the settings")
            self.show(b)
            self.to_word("3 times")
            self.play(FadeIn(chip("3× the error", CORAL, size=44).move_to(UP * 2.4), scale=1.2), run_time=self.rt(0.5))

        with self.beat("f7"):
            self.clear()
            vary = resave(100, True)
            m = framed(pic(vary[100:356, 300:684], 4.0, nearest=True), CORAL).move_to(DOWN * 0.2)
            self.show(m)
            self.to_word("shared a thousand")
            self.play(m.animate.scale(1.08), run_time=self.rt(1.0))

        # ======================= 8. your turn
        with self.beat("y1"):
            self.chapter("Your turn")
            steps = VGroup(
                row(icon("eye", MINT, 0.8), T("detail in brightness, not color: keep ¼ of the color", 40, INK), buff=0.4),
                row(icon("grid-3x3", AMBER, 0.8), T("tiles → 64 patterns, round the fine ones to zero", 40, INK), buff=0.4),
                row(icon("file-archive", MINT, 0.8), T("write the zeros down cheaply", 40, INK), buff=0.4),
            ).arrange(DOWN, aligned_edge=LEFT, buff=0.45).move_to(DOWN * 0.3)
            fit(steps, 13, 4.5)
            for w, s in zip(("brightness", "fine stripes", "zeros"), steps):
                self.to_word(w)
                self.show(s, rt=0.4)

        with self.beat("y2"):
            self.clear()
            r = Rectangle(width=5.0, height=3.75, color=INK, stroke_width=4).move_to(LEFT * 3.0 + DOWN * 0.2)
            self.to_word("4,000")
            self.show(r, T("4,000 px", 40, INK).next_to(r, UP, buff=0.2))
            self.to_word("3,000")
            self.show(T("3,000 px", 40, INK).rotate(PI / 2).next_to(r, LEFT, buff=0.2))
            self.to_word("How many color samples")
            self.show(T("color samples per\ncolor channel?", 54, AMBER).move_to(RIGHT * 3.6 + UP * 0.4))
            self.to_word("comments")
            self.show(chip("answer in the comments", AMBER, size=40).move_to(RIGHT * 3.6 + DOWN * 1.4))


class Thumbnail(Scene):
    def construct(self):
        photo = pic(RGB, 5.6).move_to(LEFT * 3.0)
        blocky = pic(np.asarray(jpg(PAR, 5))[100:356, 300:556], 5.6, nearest=True).move_to(RIGHT * 3.3)
        top = Text("90% DELETED", font=FONT_BOLD, color=AMBER, font_size=120)
        top.add_background_rectangle(color=BG, opacity=0.85, buff=0.15)
        top.move_to(UP * 2.6)
        self.add(photo, blocky, SurroundingRectangle(blocky, color=CORAL, stroke_width=8, buff=0), top)
