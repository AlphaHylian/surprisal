"""Why a 20 MB file won't fit a 25 MB email limit. Long-form, 16:9, Manim.

Expands the 7 Dec Short (email-third). Chapters: 20 into 25 / a pipe built for text /
six bits at a time / the extra third, and then some / why not more characters? /
where else it hides / your real limit. Every number is computed in verify.py.
"""
import json
import os

from kit.brand import *
from kit.visuals import *

SAY = {b["id"]: b["say"] for b in json.load(open(os.path.join(EP, "script.json")))["beats"]}
ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def T(s, size=44, color=INK, bold=True):
    return Text(s, font=FONT_BOLD if bold else FONT_MED, color=color, font_size=size)


def M(s, size=44, color=INK):
    return Text(s, font=FONT_MONO, color=color, font_size=size)


def big(s, color=AMBER, size=150):
    return Text(s, font=FONT_BOLD, color=color, font_size=size)


def row(*mobs, buff=0.6):
    return VGroup(*mobs).arrange(RIGHT, buff=buff)


def col(*mobs, buff=0.35):
    return VGroup(*mobs).arrange(DOWN, buff=buff)


def labelled(name, color, text, h=1.4, size=36):
    return col(icon(name, color, h), T(text, size, INK, False), buff=0.25)


def limit_bars(file_frac, limit=25, w=10.0, file_color=MINT, label_txt="20 MB"):
    """A 25 MB limit drawn as a dashed line over a bar for the file."""
    scale = w / 30
    bar = Rectangle(width=max(0.02, file_frac * scale), height=0.8, stroke_width=0).set_fill(file_color, 1)
    bar.move_to(LEFT * w / 2, aligned_edge=LEFT)
    lim_x = -w / 2 + limit * scale
    lim = DashedLine(UP * 0.9 + RIGHT * lim_x, DOWN * 0.9 + RIGHT * lim_x, color=CORAL, stroke_width=6)
    lim_t = T(f"limit {limit} MB", 34, CORAL).next_to(lim, UP, buff=0.12)
    lab = T(label_txt, 38, file_color).next_to(bar, DOWN, buff=0.25).align_to(bar, LEFT)
    return VGroup(bar, lim, lim_t, lab)


def bitrow(bits, color=INK, size=40, group=None, gcolors=None):
    """A row of 0/1 digits; group=6 colours them in alternating groups."""
    g = VGroup(*[M(b, size, color) for b in bits]).arrange(RIGHT, buff=0.08)
    if group and gcolors:
        for i, d in enumerate(g):
            d.set_color(gcolors[(i // group) % len(gcolors)])
    return g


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

    def construct(self):
        # ======================= 1. 20 into 25
        with self.beat("hook"):
            top = col(T("20 MB file", 80, INK), big("won't fit in 25 MB", AMBER, 110), buff=0.3).move_to(UP * 1.4)
            fit(top, 13, 3)
            bars = limit_bars(20).scale(0.9).move_to(DOWN * 1.6)
            grp = VGroup(top, bars)
            self.open_with(grp)
            self.drift(grp, 1.02)

        with self.beat("promise"):
            self.clear(rt=0.3)
            items = row(labelled("ruler", MINT, "how much bigger"),
                        labelled("mail", INK, "why email does it"),
                        labelled("check", AMBER, "what really fits"),
                        labelled("hash", CORAL, "the number that saves you"), buff=1.0)
            items.arrange_in_grid(rows=2, cols=2, buff=(2.0, 0.6)).move_to(DOWN * 0.1)
            fit(items, 12.5, 5.2)
            for w, it in zip(("how much", "why email", "biggest", "one number"), items):
                self.to_word(w)
                self.show(it, rt=0.4)

        with self.beat("a1"):
            self.clear()
            self.head("Five megabytes to spare")
            vid = labelled("file-video", MINT, "video.mp4  20 MB", 1.6, 40).move_to(LEFT * 3.5 + UP * 0.2)
            self.show(vid)
            self.to_word("limit")
            bars = limit_bars(20, w=7).move_to(RIGHT * 2.4 + DOWN * 0.2)
            self.show(bars)
            self.to_word("Five")
            self.show(chip("5 MB to spare", MINT).next_to(bars, DOWN, buff=0.5))

        with self.beat("a2"):
            self.clear()
            bounce = labelled("mail-x", CORAL, "bounced", 1.8, 44).move_to(LEFT * 3)
            self.to_word("bounces")
            self.play(FadeIn(bounce, scale=1.4), run_time=self.rt(0.4))
            self.to_word("cloud link")
            cl = labelled("link", AMBER, "swapped for a link", 1.8, 44).move_to(RIGHT * 3)
            self.show(cl)

        with self.beat("a3"):
            self.clear()
            self.head("Measuring something else")
            ok1 = row(icon("file-video", MINT, 1.0), T("file: fine", 48, MINT), buff=0.4)
            ok2 = row(icon("ruler", INK, 1.0), T("limit: honest", 48, INK), buff=0.4)
            g = col(ok1, ok2, buff=0.6).move_to(DOWN * 0.2)
            self.show(ok1)
            self.to_word("limit")
            self.show(ok2)
            self.to_word("something else")
            self.play(Indicate(ok2, color=AMBER), run_time=self.rt(0.6))

        with self.beat("a4"):
            self.clear()
            disk = labelled("file", INK, "on your disk: 20 MB", 1.5, 40).move_to(LEFT * 3.6)
            wire = labelled("send", AMBER, "on the way: ?", 1.5, 40).move_to(RIGHT * 3.6)
            self.show(disk)
            self.to_word("travels")
            arr = Arrow(LEFT * 1.6, RIGHT * 1.6, color=AMBER, stroke_width=8)
            self.play(GrowArrow(arr), FadeIn(wire, shift=LEFT * 0.3), run_time=self.rt(0.6))
            self.to_word("changes shape")
            self.play(wire[0].animate.scale(1.35), run_time=self.rt(0.5))

        with self.beat("a5"):
            self.clear()
            self.head("Microsoft's mail server guide")
            self.to_word("a third higher")
            self.show(T("set the limit about 33% higher", 56, AMBER).move_to(UP * 1.0))
            self.to_word("64")
            r = row(col(big("64 MB", INK, 110), T("the limit", 36, MUTED, False)),
                    icon("arrow-right", MUTED, 1.0),
                    col(big("≈ 48 MB", MINT, 110), T("what gets through", 36, MUTED, False)), buff=0.8).move_to(DOWN * 1.2)
            self.show(r[0])
            self.to_word("48")
            self.show(r[1], r[2])

        # ======================= 2. a pipe built for text
        with self.beat("b1"):
            self.chapter("A pipe built for text")
            self.to_word("1982")
            self.play(FadeIn(year_stamp("1982", AMBER, 160).move_to(DOWN * 0.3), scale=1.5), run_time=self.rt(0.5))

        with self.beat("b2"):
            self.clear()
            term = terminal(["To: friend", "Subject: lunch?", "", "Meet at 12. Bring the notes."], width=8.5).move_to(DOWN * 0.3)
            self.show(term)
            self.drift(term, 1.03)

        with self.beat("b3"):
            self.clear()
            self.to_word("7-bit")
            bits = VGroup(*[Square(0.7, stroke_color=MINT, stroke_width=4).set_fill(MINT, 0.25) for _ in range(7)]).arrange(RIGHT, buff=0.12).move_to(UP * 1.2)
            self.play(LaggedStart(*[FadeIn(b, scale=1.4) for b in bits], lag_ratio=0.1), run_time=self.rt(0.8))
            self.to_word("128")
            self.show(T("2⁷ = 128 symbols", 60, AMBER).move_to(DOWN * 0.1))
            self.to_word("commands")
            cmds = row(chip("NEW LINE", CORAL, INK, 36), chip("END OF TEXT", CORAL, INK, 36), buff=0.6).move_to(DOWN * 1.6)
            self.show(cmds)

        with self.beat("b4"):
            self.clear()
            self.head("Your video is bytes")
            data = M("7F 45 0A 2E 0D 0A 00 FF 9C 41 ...", 56, INK).move_to(UP * 0.4)
            self.show(data)
            self.to_word("256")
            self.show(T("each byte: any of 256 values", 52, AMBER).move_to(DOWN * 1.2))

        with self.beat("b5"):
            self.clear()
            term = terminal(["...", "4F 22 81 6A", ".", "", "(server: message over)"], width=8.5, color=INK).move_to(DOWN * 0.2)
            self.show(term)
            self.to_word("single dot")
            self.play(term.lines[2].animate.set_color(CORAL).scale(2.0), run_time=self.rt(0.5))
            self.to_word("stops reading")
            self.play(term.lines[4].animate.set_color(CORAL), run_time=self.rt(0.4))
            self.show(stamp("CUT OFF", CORAL).move_to(RIGHT * 4.6 + UP * 1.6))

        with self.beat("b6"):
            self.clear()
            clean = M("01001000 01101001", 60, MINT).move_to(UP * 0.8)
            self.show(clean)
            self.to_word("garbled")
            noisy = M("0?00#00 01!0?00?", 60, CORAL).move_to(DOWN * 0.8)
            self.play(TransformFromCopy(clean, noisy), run_time=self.rt(0.7))
            self.to_word("noise")
            self.play(Wiggle(noisy), run_time=self.rt(0.6))

        with self.beat("b7"):
            self.clear()
            self.head("Disguise it as text")
            r = row(icon("file-video", MINT, 1.6), icon("arrow-right", MUTED, 1.0), icon("file-text", AMBER, 1.6), buff=0.8).move_to(DOWN * 0.1)
            self.show(r)
            self.to_word("price")
            self.show(chip("but it costs space", CORAL, INK).move_to(DOWN * 2.0))

        with self.beat("b8"):
            self.clear()
            self.head("First try: uuencode")
            uu = M('M9V]U(&-A;B!R96%D(\'1H:7,`', 52, INK).move_to(UP * 0.5)
            self.show(uu)
            self.to_word("punctuation")
            self.play(*[uu[i].animate.set_color(AMBER) for i in (1, 3, 5, 7, 9, 13, 18, 21) if i < len(uu)], run_time=self.rt(0.5))
            self.to_word("broken")
            self.show(stamp("BROKEN", CORAL).move_to(DOWN * 1.4))

        with self.beat("b9"):
            self.clear()
            self.head("A safer alphabet")
            r = row(col(year_stamp("1987", INK, 110), T("secure email", 40, MUTED, False)),
                    col(year_stamp("1996", AMBER, 110), T("MIME: attachments", 40, AMBER)), buff=2.0).move_to(DOWN * 0.1)
            self.to_word("1987")
            self.show(r[0])
            self.to_word("1996")
            self.show(r[1])
            self.to_word("today")
            self.show(icon("mail", MINT, 1.0).next_to(r, DOWN, buff=0.4))

        # ======================= 3. six bits at a time
        with self.beat("c1"):
            self.chapter("Six bits at a time")
            az = M("ABCDEFGHIJKLMNOPQRSTUVWXYZ", 44, INK)
            lz = M("abcdefghijklmnopqrstuvwxyz", 44, INK)
            dg = M("0123456789", 44, INK)
            g = col(az, lz, dg, buff=0.3).move_to(DOWN * 0.3)
            self.to_word("Capital")
            self.show(az, rt=0.4)
            self.to_word("small")
            self.show(lz, rt=0.4)
            self.to_word("digits")
            self.show(dg, rt=0.4)
            self.to_word("62")
            self.show(T("62", 60, AMBER).next_to(g, RIGHT, buff=0.6))
            self.c_alpha = g

        with self.beat("c2"):
            self.to_word("plus")
            ps = M("+ /", 60, AMBER).next_to(self.c_alpha, DOWN, buff=0.3)
            self.show(ps)
            self.to_word("64")
            nm = [m for m in self.mobjects if isinstance(m, Text) and m.text == "62"]
            if nm:
                self.play(Transform(nm[0], T("64", 60, AMBER).move_to(nm[0])), run_time=self.rt(0.4))
            self.to_word("Base 64")
            self.show(chip("Base64", AMBER, size=48).move_to(DOWN * 2.6 + RIGHT * 4.5))

        with self.beat("c3"):
            self.clear()
            self.to_word("two to the six")
            bits = VGroup(*[Square(0.9, stroke_color=AMBER, stroke_width=4).set_fill(AMBER, 0.25) for _ in range(6)]).arrange(RIGHT, buff=0.14).move_to(UP * 0.8)
            self.play(LaggedStart(*[FadeIn(b, scale=1.4) for b in bits], lag_ratio=0.1), run_time=self.rt(0.8))
            self.show(T("2⁶ = 64", 70, AMBER).move_to(DOWN * 0.6))
            self.to_word("exactly 6")
            self.show(T("1 character = exactly 6 bits", 48, INK).move_to(DOWN * 1.8))

        with self.beat("c4"):
            self.clear()
            byte = VGroup(*[Square(0.8, stroke_color=MINT, stroke_width=4).set_fill(MINT, 0.25) for _ in range(8)]).arrange(RIGHT, buff=0.12).move_to(UP * 0.6)
            self.to_word("8 bits")
            self.show(byte, T("1 byte = 8 bits", 52, MINT).next_to(byte, DOWN, buff=0.4))
            self.to_word("doesn't split")
            cut = DashedLine(byte[5].get_right() + RIGHT * 0.06 + UP * 0.7, byte[5].get_right() + RIGHT * 0.06 + DOWN * 0.7, color=CORAL, stroke_width=6)
            self.play(Create(cut), run_time=self.rt(0.4))
            self.show(T("6 + 2 left over", 48, CORAL).move_to(DOWN * 1.8))

        with self.beat("c5"):
            self.clear()
            self.head("3 bytes = 24 bits = 4 × 6")
            cols = [MINT, INK, MINT]
            bytes_ = VGroup(*[VGroup(*[Square(0.42, stroke_color=cols[b], stroke_width=3).set_fill(cols[b], 0.25) for _ in range(8)]).arrange(RIGHT, buff=0.05) for b in range(3)]).arrange(RIGHT, buff=0.3).move_to(UP * 0.6)
            self.show(bytes_)
            self.to_word("4 pieces")
            sixes = VGroup(*[VGroup(*[Square(0.42, stroke_color=AMBER if k % 2 == 0 else CORAL, stroke_width=3).set_fill(AMBER if k % 2 == 0 else CORAL, 0.3) for _ in range(6)]).arrange(RIGHT, buff=0.05) for k in range(4)]).arrange(RIGHT, buff=0.3).move_to(DOWN * 1.0)
            self.play(TransformFromCopy(bytes_, sixes), run_time=self.rt(0.8))

        with self.beat("c6"):
            self.clear()
            self.head("A tiny file: Hi!")
            tl = tiles("Hi!", size=1.1).move_to(UP * 1.4)
            self.show(tl)
            self.to_word("24 bits")
            br = bitrow("010010000110100100100001", MINT, 40).move_to(DOWN * 0.4)
            for i in range(8, 16):
                br[i].set_color(INK)
            self.show(br)
            self.c_bits = br
            self.c_tiles = tl

        with self.beat("c7"):
            self.to_word("sixes")
            self.play(*[d.animate.set_color([AMBER, CORAL][(i // 6) % 2]) for i, d in enumerate(self.c_bits)], run_time=self.rt(0.5))
            nums = VGroup(*[T(str(n), 52, AMBER if k % 2 == 0 else CORAL) for k, n in enumerate((18, 6, 36, 33))])
            for k, n in enumerate(nums):
                n.next_to(VGroup(*self.c_bits[k * 6:(k + 1) * 6]), DOWN, buff=0.4)
            for k, w in enumerate(("18", "6,", "36", "33")):
                self.to_word(w)
                self.show(nums[k], rt=0.3)
            self.c_nums = nums

        with self.beat("c8"):
            lets = VGroup(*[M(ch, 70, AMBER if k % 2 == 0 else CORAL) for k, ch in enumerate("SGkh")])
            for k, l in enumerate(lets):
                l.next_to(self.c_nums[k], DOWN, buff=0.35)
            for k, w in enumerate(("capital S", "is G", "small k", "small h")):
                self.to_word(w)
                self.show(lets[k], rt=0.3)
            self.c_lets = lets

        with self.beat("c9"):
            self.clear()
            r = row(tiles("Hi!", size=1.0), icon("arrow-right", MUTED, 0.9), tiles("SGkh", size=1.0), buff=0.6).move_to(UP * 0.4)
            self.show(r)
            self.to_word("reverses")
            back = CurvedArrow(r[2].get_bottom() + DOWN * 0.2, r[0].get_bottom() + DOWN * 0.2, angle=-1.0, color=MINT, stroke_width=6)
            self.play(Create(back), run_time=self.rt(0.6))
            self.to_word("Nothing is lost")
            self.show(chip("nothing lost", MINT).move_to(DOWN * 2.2))

        with self.beat("c10"):
            self.clear()
            self.head("Decoding: the same steps backwards")
            s = row(M("S", 80, AMBER), T("→ 18 →", 52, MUTED), M("010010", 64, AMBER), buff=0.4).move_to(UP * 0.8)
            self.to_word("S is 18")
            self.show(s)
            self.to_word("bytes of 8")
            self.show(bitrow("01001000", MINT, 52).move_to(DOWN * 0.6))
            self.to_word("out comes")
            self.show(tiles("Hi!", size=0.9).move_to(DOWN * 2.0))

        with self.beat("sub"):
            self.clear()
            self.show(col(icon("mail", AMBER, 1.6), T("two of these every day", 52, INK), buff=0.4).move_to(UP * 0.3))
            self.to_word("subscribe")
            self.show(chip("subscribe", AMBER, size=44).move_to(DOWN * 1.8))

        # ======================= 4. the extra third
        with self.beat("d1"):
            self.chapter("The extra third, and then some")
            r = row(col(tiles("Hi!", size=1.0), T("3 bytes in", 40, MINT)), col(tiles("SGkh", size=1.0), T("4 bytes out", 40, AMBER)), buff=2.0).move_to(DOWN * 0.4)
            self.to_word("3 bytes")
            self.show(r[0])
            self.to_word("4 characters")
            self.show(r[1])

        with self.beat("d2"):
            self.clear()
            self.to_word("third")
            self.show(big("× 4/3", AMBER, 140).move_to(UP * 1.0))
            self.to_word("26.7")
            bars = limit_bars(26.67, w=10, file_color=AMBER, label_txt="20 MB → 26.7 MB").move_to(DOWN * 1.4)
            self.show(bars)

        with self.beat("d2b"):
            self.clear()
            r = row(icon("sofa", MINT, 1.8), icon("package", AMBER, 2.4), buff=1.2).move_to(UP * 0.2)
            self.to_word("sofa")
            self.show(r[0])
            self.to_word("crate")
            self.show(r[1])
            self.to_word("weight limit")
            self.show(T("the crate counts too", 48, AMBER).move_to(DOWN * 1.8))

        with self.beat("d3"):
            self.clear()
            self.head("Padding")
            self.to_word("multiple of 3")
            self.show(T("file not a multiple of 3 bytes?", 52, INK).move_to(UP * 1.0))
            self.to_word("equals")
            self.show(M("=", 160, AMBER).move_to(DOWN * 0.9))

        with self.beat("d4"):
            self.clear()
            r1 = row(tiles("Hi", size=0.9), icon("arrow-right", MUTED, 0.8), tiles("SGk=", size=0.9), buff=0.5)
            r2 = row(tiles("H", size=0.9), icon("arrow-right", MUTED, 0.8), tiles("SA==", size=0.9), buff=0.5)
            g = col(r1, r2, buff=0.6).move_to(UP * 0.2)
            self.to_word("Just \"Hi\"")
            self.show(r1)
            self.to_word("Just \"H\"")
            self.show(r2)
            self.to_word("cost you 4")
            self.show(T("1 byte → 4 characters", 48, AMBER).move_to(DOWN * 2.1))

        with self.beat("d5"):
            self.to_word("next tax")
            self.play(Indicate(self.mobjects[-1], color=CORAL), run_time=self.rt(0.6))

        with self.beat("d6"):
            self.clear()
            self.head("Lines stop at 76")
            line = M("TWFueSBoYW5kcyBtYWtlIGxpZ2h0IHdvcmsuIFRoZSBtYXRoIGJlaGluZCByZWFsIHByb2JsZW1z", 30, INK).move_to(UP * 0.2)
            fit(line, 13, 1)
            self.show(line)
            self.to_word("76")
            self.show(T("76 characters per line, max", 52, AMBER).move_to(DOWN * 1.4))

        with self.beat("d7"):
            self.clear()
            rows_ = VGroup(*[row(M("TWFueSBoYW5kcyBtYWtlIGxpZ2h0IHdvcmsu" + "IFRo" * 2, 28, INK), M("\\r\\n", 28, CORAL), buff=0.2) for _ in range(4)]).arrange(DOWN, aligned_edge=LEFT, buff=0.18).move_to(UP * 0.4)
            fit(rows_, 13, 3)
            self.show(*[r_[0] for r_ in rows_], rt=0.5)
            self.to_word("line break")
            self.play(LaggedStart(*[FadeIn(r_[1], scale=1.5) for r_ in rows_], lag_ratio=0.15), run_time=self.rt(0.8))
            self.to_word("2 characters")
            self.show(T("return + new line = 2 more", 48, CORAL).move_to(DOWN * 2.0))

        with self.beat("d8"):
            self.clear()
            eq = row(T("4/3", 80, AMBER), T("×", 70, MUTED), T("78/76", 80, CORAL), T("=", 70, MUTED), T("1.37", 96, AMBER), buff=0.35).move_to(UP * 0.4)
            self.to_word("78 characters")
            self.show(eq[2])
            self.to_word("four thirds")
            self.show(eq[0], eq[1])
            self.to_word("37%")
            self.show(eq[3], eq[4])
            self.show(T("37% bigger", 56, AMBER).move_to(DOWN * 1.4))

        with self.beat("d9"):
            self.clear()
            self.head("Checked on a real file")
            term = terminal(["file:     20,000,000 bytes", "encoded:  27,368,424 bytes", "decoded:  identical", "100,000 random sizes: +37%"], width=10).move_to(DOWN * 0.2)
            self.add(term[0], term[1])
            for i, w in enumerate(("20 megabytes", "27.4", "decoded back", "hundred thousand")):
                self.to_word(w)
                self.play(AddTextLetterByLetter(term.lines[i]), run_time=self.rt(0.7))

        with self.beat("d10"):
            self.clear()
            bars = limit_bars(27.4, w=10, file_color=CORAL, label_txt="20 MB leaves as 27.4 MB").move_to(UP * 0.8)
            self.show(bars)
            self.to_word("Over the limit")
            self.play(Indicate(bars[0], color=CORAL), run_time=self.rt(0.5))
            self.to_word("25 by 1.37")
            self.show(T("25 ÷ 1.37 ≈ 18.3 MB", 70, AMBER).move_to(DOWN * 1.5))

        with self.beat("d11"):
            self.clear()
            parts = row(chip("headers", PANEL, INK, 36), chip("subject", PANEL, INK, 36), chip("signature", PANEL, INK, 36), chip("2nd file", PANEL, INK, 36), buff=0.4).move_to(UP * 0.8)
            self.show(parts)
            self.to_word("same 25")
            self.show(T("all share the same 25 MB", 50, INK).move_to(DOWN * 0.4))
            self.to_word("ceiling")
            self.show(T("18 MB is the ceiling", 60, AMBER).move_to(DOWN * 1.7))

        # ======================= 5. why not more characters?
        with self.beat("e1"):
            self.chapter("Why not more characters?")
            self.to_word("more of them")
            self.show(T("64 characters → +33%.   More?", 60, INK).move_to(DOWN * 0.3))

        with self.beat("e2"):
            self.clear()
            self.to_word("128")
            self.show(T("128 characters = 7 bits each", 56, INK).move_to(UP * 1.0))
            self.to_word("7 bytes")
            self.show(T("7 bytes → 8 characters", 56, MINT).move_to(DOWN * 0.2))
            self.to_word("14%")
            self.show(big("+14%", MINT, 110).move_to(DOWN * 1.7))

        with self.beat("e3"):
            self.clear()
            pr = M("".join(chr(c) for c in range(33, 127)), 30, INK)
            pr2 = VGroup(*pr).arrange_in_grid(cols=32, buff=0.12).move_to(UP * 0.6)
            self.show(pr2)
            self.to_word("95")
            self.show(T("only 95 printable (with space)", 52, AMBER).move_to(DOWN * 1.2))
            self.to_word("mangled")
            self.play(*[pr2[i].animate.set_color(CORAL) for i in (0, 2, 3, 26, 27, 59, 61, 62, 63, 91, 92, 93) if i < len(pr2)], run_time=self.rt(0.5))

        with self.beat("e4"):
            self.clear()
            self.head("Enough combinations will do")
            self.to_word("4 bytes")
            self.show(tiles("4F2A", size=1.0).move_to(UP * 0.8))
            self.to_word("4.3 billion")
            self.show(T("2³² ≈ 4.3 billion possibilities", 56, INK).move_to(DOWN * 0.8))

        with self.beat("e5"):
            self.to_word("85")
            self.show(T("85⁵ ≈ 4.4 billion: just enough", 56, MINT).move_to(DOWN * 1.8))
            self.to_word("84 characters")
            self.show(chip("84⁵ is too few", CORAL, INK).move_to(DOWN * 2.8 + RIGHT * 4))

        with self.beat("e6"):
            self.clear()
            self.head("ASCII 85")
            r = row(tiles("Wxyz", size=0.9), icon("arrow-right", MUTED, 0.8), tiles("9jqo^", size=0.9), buff=0.5).move_to(UP * 0.6)
            self.show(r)
            self.to_word("25%")
            self.show(T("+25% instead of +33%", 56, AMBER).move_to(DOWN * 0.9))
            self.to_word("PDF")
            self.show(row(icon("file-text", INK, 0.9), T("inside every PDF", 44, INK, False), buff=0.3).move_to(DOWN * 2.1))

        with self.beat("e7"):
            self.clear()
            self.head("Only 16 characters?")
            self.to_word("4 bits")
            self.show(M("0123456789ABCDEF", 60, INK).move_to(UP * 1.0))
            self.to_word("2 characters")
            self.show(row(tiles("H", size=0.9), icon("arrow-right", MUTED, 0.8), tiles("48", size=0.9), buff=0.5).move_to(DOWN * 0.4))
            self.to_word("40")
            self.show(T("20 MB → 40 MB", 64, CORAL).move_to(DOWN * 1.9))

        with self.beat("e8"):
            self.clear()
            self.head("Quoted-printable")
            self.to_word("pass through")
            self.show(M("Caf=E9 at noon", 70, INK).move_to(UP * 0.4))
            self.to_word("equals sign")
            self.show(T("=E9 is one byte (é)", 48, AMBER).move_to(DOWN * 1.2))

        with self.beat("e9"):
            self.clear()
            r = row(col(icon("file-text", MINT, 1.4), T("text email: almost free", 40, MINT)),
                    col(icon("file-image", CORAL, 1.4), T("photo: more than doubles", 40, CORAL)), buff=1.6).move_to(UP * 0.3)
            fit(r, 12.5, 4)
            self.to_word("few accents")
            self.show(r[0])
            self.to_word("photo")
            self.show(r[1])
            self.to_word("Base 64")
            self.show(chip("so attachments get Base64", AMBER).move_to(DOWN * 2.0))

        with self.beat("m1"):
            self.clear()
            self.head("Zip it first?")
            r = row(col(icon("file-text", MINT, 1.4), T("document: shrinks", 40, MINT)),
                    col(icon("file-video", CORAL, 1.4), T("video: barely moves", 40, CORAL)), buff=1.6).move_to(DOWN * 0.2)
            fit(r, 12.5, 4)
            self.to_word("document")
            self.show(r[0])
            self.to_word("video")
            self.show(r[1])

        with self.beat("m2"):
            self.clear()
            term = terminal(["random bytes:  20,000,000", "zipped:        20,006,111"], width=9).move_to(UP * 0.4)
            self.add(term[0], term[1])
            self.to_word("We zipped")
            self.play(AddTextLetterByLetter(term.lines[0]), run_time=self.rt(0.6))
            self.to_word("slightly bigger")
            self.play(AddTextLetterByLetter(term.lines[1]), run_time=self.rt(0.6))
            self.to_word("third")
            self.show(T("then +37% on top", 52, AMBER).move_to(DOWN * 1.8))

        # ======================= 6. where else it hides
        with self.beat("f1"):
            self.chapter("Where else it hides")
            self.drift(self._head, 1.02)

        with self.beat("f2"):
            self.clear()
            self.to_word("data:")
            self.show(M('<img src="data:image/png;base64,iVBORw0KGgo...">', 34, INK).move_to(UP * 0.8))
            self.to_word("30 kilobyte")
            self.show(T("30 KB icon → about 40 KB in the page", 52, AMBER).move_to(DOWN * 0.8))

        with self.beat("f3"):
            self.clear()
            self.head("Web addresses: base64url")
            r = row(M("+/", 90, CORAL), icon("arrow-right", MUTED, 0.9), M("-_", 90, MINT), buff=0.8).move_to(DOWN * 0.1)
            self.to_word("Plus and slash")
            self.show(r[0])
            self.to_word("minus")
            self.show(r[1], r[2])

        with self.beat("f4"):
            self.clear()
            self.head("Login tokens")
            tok = row(M("eyJhbGciOi", 48, AMBER), M(".", 60, INK), M("eyJzdWIiOi", 48, MINT), M(".", 60, INK), M("SflKxwRJSM", 48, CORAL), buff=0.1).move_to(DOWN * 0.1)
            self.show(tok)
            self.to_word("dots")
            self.play(Indicate(tok[1]), Indicate(tok[3]), run_time=self.rt(0.6))

        with self.beat("f5"):
            self.clear()
            self.to_word("1994")
            self.show(col(year_stamp("1994", AMBER, 120), T("8-bit text allowed", 44, INK, False), buff=0.3).move_to(UP * 0.6))
            self.to_word("still sent")
            self.show(chip("attachments: still Base64", MINT).move_to(DOWN * 1.8))

        with self.beat("f6"):
            self.clear()
            self.show(big("+⅓", AMBER, 200).move_to(UP * 0.2))
            self.to_word("paid it")
            self.show(T("on every attachment you've sent", 48, INK).move_to(DOWN * 1.7))

        # ======================= 7. your real limit
        with self.beat("g1"):
            self.chapter("Your real limit")
            self.to_word("Divide by 1.37")
            self.show(big("limit ÷ 1.37", AMBER, 130).move_to(DOWN * 0.3))

        with self.beat("g2"):
            self.clear()
            self.to_word("about 18")
            self.show(T("25 MB → about 18 MB", 70, AMBER).move_to(UP * 0.8))
            self.to_word("link")
            self.show(row(icon("link", MINT, 1.0), T("bigger? send a link", 50, MINT), buff=0.4).move_to(DOWN * 1.0))

        with self.beat("g2b"):
            self.clear()
            self.to_word("mail server")
            self.show(icon("server", INK, 1.8).move_to(UP * 0.8))
            self.to_word("a third higher")
            self.show(T("set the limit a third higher", 56, AMBER).move_to(DOWN * 1.2))

        with self.beat("g3"):
            self.clear()
            bars = limit_bars(20, w=10).move_to(UP * 0.8)
            self.show(bars)
            self.to_word("27.4")
            nb = limit_bars(27.4, w=10, file_color=CORAL, label_txt="27.4 MB on the way").move_to(UP * 0.8)
            self.play(Transform(bars, nb), run_time=self.rt(0.8))
            self.to_word("two over")
            self.show(T("5 MB to spare → 2.4 over", 56, CORAL).move_to(DOWN * 1.5))

        with self.beat("g4"):
            self.clear()
            self.head("Your turn")
            q = col(T("ASCII 85: 4 bytes → 5 characters", 52, INK),
                    T("no line breaks, 25 MB limit", 44, MUTED, False),
                    T("biggest file that fits?", 64, AMBER), buff=0.4).move_to(DOWN * 0.2)
            self.show(q[0])
            self.to_word("line breaks")
            self.show(q[1])
            self.to_word("biggest file")
            self.show(q[2])
            self.to_word("comments")
            self.show(chip("answer in the comments", MINT, size=40).move_to(DOWN * 2.5))


class Thumbnail(Scene):
    def construct(self):
        top = fit(Text("20 MB > 25 MB?", font=FONT_BOLD, color=AMBER, font_size=150), 13, 2).move_to(UP * 2.0)
        r = VGroup(icon("paperclip", INK, 2.4), Text("+37%", font=FONT_BOLD, color=CORAL, font_size=150)).arrange(RIGHT, buff=0.8).move_to(DOWN * 1.2)
        sub = Text("email's hidden tax", font=FONT_BOLD, color=INK, font_size=64).move_to(DOWN * 3.1)
        self.add(top, r, sub)
