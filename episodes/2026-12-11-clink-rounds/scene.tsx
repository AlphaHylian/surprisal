// "How 12 people clink every glass in 22 seconds"
// versus hook -> one by one is slow, random repeats -> 12x11/2 = 66 clinks, 2 min 12 one at a time
// -> 6 at once, floor 11 rounds -> re-hook: random takes ~13, 11 once in 200 dinners
// -> 6 a side, clink across -> host stays, everyone else one seat clockwise -> after 11 moves, all 66 once, 22 s
// -> payoff: the circle method of round-robin tournaments -> subscribe if you'd have gone one by one
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const N = 12;
const TOP_Y = 560, BOT_Y = 900, X0 = 165, DX = 150;

/** Seat s on the loop: 0..5 top row left->right, 6..11 bottom row right->left (clockwise). */
const seatXY = (s: number): [number, number] => (s < 6 ? [X0 + s * DX, TOP_Y] : [X0 + (11 - s) * DX, BOT_Y]);
/** Seat of person p after r moves (host p=0 never moves; the others go one seat clockwise per move). */
const seatOf = (p: number, r: number) => (p === 0 ? 0 : 1 + ((p - 1 + r) % 11));
const posOf = (p: number, r: number): [number, number] => {
  if (p === 0) return seatXY(0);
  const r0 = Math.floor(r), f = r - r0;
  const [x1, y1] = seatXY(seatOf(p, r0));
  const [x2, y2] = seatXY(seatOf(p, r0 + 1));
  return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f];
};

/** The table with 12 numbered guests; `r` is the (fractional) number of moves, `lines` 0..1 shows the clinks across. */
const Table: React.FC<{ r?: number; lines?: number; only?: number; color?: string }> = ({ r = 0, lines = 0, only, color = C.amber }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
    <div style={{ position: "absolute", left: X0 - 90, top: TOP_Y + 80, width: 5 * DX + 180, height: BOT_Y - TOP_Y - 160, borderRadius: 30,
      background: `${C.panel}ee`, border: `4px solid ${C.dim}` }} />
    {Array.from({ length: 6 }, (_, i) => {
      if (only !== undefined && only !== i) return null;
      const x = X0 + i * DX;
      return (
        <div key={i} style={{ position: "absolute", left: x - 4, top: TOP_Y + 70, width: 8, height: (BOT_Y - TOP_Y - 140) * lines, background: color,
          boxShadow: `0 0 16px ${color}`, borderRadius: 4, opacity: lines > 0 ? 1 : 0 }} />
      );
    })}
    {Array.from({ length: N }, (_, p) => {
      const [x, y] = posOf(p, r);
      const host = p === 0;
      return (
        <div key={p} style={{ position: "absolute", left: x - 56, top: y - 56, width: 112, height: 112, borderRadius: 56,
          background: host ? `${C.amber}33` : `${C.mint}22`, border: `5px solid ${host ? C.amber : C.mint}`,
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.bold, fontSize: 52, color: host ? C.amber : C.ink }}>{p + 1}</div>
      );
    })}
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t22 = at.word("22", 1, 1.8);
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={250} size={86}>{"12 glasses:\n2 min vs **22 sec**"}</HookText>
      <Table lines={tween(t, 0, 0.4, 0, 1)} />
      <Punch at={t22}><At x={CX} y={1090}><Appear at={0} from="pop"><Icon name="Wine" size={130} color={C.amber} glow /></Appear></At></Punch>
      <Sfx name="pack/ding-short" at={0.3} volume={0.3} />
      <Sfx name="pack/ding" at={t22} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- one by one is slow, random repeats
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSlow = at.word("slow", 1, 2.4), tRandom = at.word("random", 1, 3.4), tAlready = at.word("already", 1, 5.6);
  const one = Math.floor(tween(t, 0.2, tSlow, 0, 5.99, (x) => x));
  return (
    <>
      <Headline>One by one? At random?</Headline>
      <Table only={t < tRandom - 0.2 ? one : undefined} lines={t < tRandom - 0.2 ? 1 : tween(t, tRandom, tRandom + 0.3, 0, 1)} color={t < tRandom - 0.2 ? C.amber : C.coral} />
      <At x={CX} y={1090}><Appear at={0.2} out={tRandom - 0.3} from="pop"><Chip color={C.dim} text={C.ink} size={52}>one pair at a time…</Chip></Appear></At>
      <Shake at={tAlready}><At x={CX} y={1090}><Appear at={tAlready - 0.3} from="slam"><Chip color={C.coral} size={52}>already clinked!</Chip></Appear></At></Shake>
      <Sfx name="pack/click-soft" at={0.4} volume={0.25} />
      <Sfx name="pack/click-soft-2" at={1.0} volume={0.25} />
      <Sfx name="pack/wrong" at={tAlready} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 66 clinks, 2 min 12
const CountBody: React.FC = () => {
  const at = useAt();
  const t11 = at.word("11", 1, 1.6), tTwice = at.word("twice", 1, 4.6), t66 = at.word("66", 1, 5.4), tMin = at.word("minutes", 1, 8.4);
  return (
    <>
      <Headline>Count the clinks</Headline>
      <At x={CX} y={460}><Appear at={t11 - 0.3} from="left"><Text size={96} font={F.mono}>12 × 11 = <span style={{ color: C.ink }}>132</span></Text></Appear></At>
      <At x={CX} y={610}><Appear at={tTwice - 0.3} from="pop"><Text size={54} color={C.coral}>each clink counted twice</Text></Appear></At>
      <Punch at={t66 + 0.2}><At x={CX} y={780}><Appear at={t66 - 0.3} from="slam">
        <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
          <Text size={96} font={F.mono}>÷ 2 =</Text><Text size={130} font={F.mono} color={C.amber} glow>66</Text>
        </div>
      </Appear></At></Punch>
      <At x={CX} y={1010}><Appear at={tMin - 1.2} from="up">
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <Icon name="Timer" size={110} color={C.coral} />
          <Text size={96} font={F.mono} color={C.coral}>2:12</Text>
        </div>
      </Appear></At>
      <Sfx name="pack/ding" at={t66} volume={0.3} />
      <Sfx name="pack/clock" at={tMin - 1} volume={0.2} dur={1.5} />
    </>
  );
};

// ---------------------------------------------------------------- 6 at once, at least 11 rounds
const FloorBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSix = at.word("6", 1, 1.6), t11 = at.word("11", 1, 4.6);
  return (
    <>
      <Headline>6 clinks at once</Headline>
      <Table lines={tween(t, tSix - 0.2, tSix + 0.3, 0, 1)} />
      <Punch at={t11}><At x={CX} y={1090}><Appear at={t11 - 0.8} from="up"><Chip color={C.amber} size={60}>66 ÷ 6 = 11 rounds</Chip></Appear></At></Punch>
      <Sfx name="pack/ding-short" at={tSix} volume={0.3} />
      <Sfx name="pack/ding" at={t11} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook: random takes ~13
const RehookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tRandom = at.word("random", 1, 2.6), t13 = at.word("13", 1, 3.6), t200 = at.word("200", 1, 5.6);
  const bar = (w: number, c: string) => <div style={{ width: w, height: 72, borderRadius: 16, background: c, boxShadow: `0 0 18px ${c}55` }} />;
  return (
    <>
      <Headline>11 rounds, no repeats?</Headline>
      <div style={{ position: "absolute", left: 110, top: 470 }}>
        <Text size={48} color={C.mint}>the goal: 11 rounds</Text>
        <div style={{ marginTop: 10 }}>{bar(11 * 58, C.mint)}</div>
        <Text size={48} color={C.coral} style={{ marginTop: 40, opacity: t > tRandom - 0.3 ? 1 : 0 }}>at random: about 13</Text>
        <div style={{ marginTop: 10 }}>{bar(tween(t, tRandom, t13 + 0.3, 0, 12.8 * 58), C.coral)}</div>
      </div>
      <Punch at={t200}><At x={CX} y={1020}><Appear at={t200 - 0.6} from="slam"><Text size={70} color={C.amber}>11 rounds: 1 dinner in 200</Text></Appear></At></Punch>
      <Sfx name="pack/hmm" at={0.3} volume={0.25} />
      <Sfx name="pack/whoosh-tiny" at={t200 - 0.5} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 6 a side, clink across
const AcrossBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSide = at.word("side", 1, 1.6), tAcross = at.word("across", 1, 3.6);
  return (
    <>
      <Headline>6 a side, clink across</Headline>
      <Camera keys={[[0, { zoom: 1.12, x: CX, y: 730 }], [tSide, { zoom: 1 }]]}>
        <Table lines={tween(t, tAcross - 0.3, tAcross + 0.2, 0, 1)} />
      </Camera>
      <At x={CX} y={1100}><Appear at={tAcross} from="pop"><Text size={52} color={C.mint}>round 1: 1–12, 2–11, 3–10…</Text></Appear></At>
      <Sfx name="pack/ding-short" at={tAcross} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- host stays, others move one seat
const RotateBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tHost = at.word("host", 1, 0.8), tMoves = at.word("moves", 1, 2.4), tAgain = at.word("again", 1, 4.6);
  const r = tween(t, tMoves - 0.1, tMoves + 1.0, 0, 1);
  return (
    <>
      <Headline>Host stays. Everyone else: one seat</Headline>
      <Table r={r} lines={tween(t, tAgain - 0.4, tAgain, 0, 1)} />
      <At x={X0} y={TOP_Y - 120}><Appear at={tHost - 0.2} from="down"><Chip color={C.amber} size={40}>host</Chip></Appear></At>
      <At x={CX} y={1100}><Appear at={tMoves} from="pop"><Icon name="RotateCw" size={110} color={C.mint} /></Appear></At>
      <Sfx name="pack/paper-slide" at={tMoves} volume={0.3} />
      <Sfx name="pack/ding-short" at={tAgain} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- after 11 moves, all 66
const DoneBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tOnce = at.word("once", 1, 3.6), t22 = at.word("22", 1, 5.4);
  const r = tween(t, 0, tOnce, 1, 10, (x) => x);
  const frac = r - Math.floor(r);
  const lines = frac < 0.5 ? 1 - frac * 2 : (frac - 0.5) * 2;
  const pairs = Math.min(66, 6 * (Math.floor(r) + 1));
  return (
    <>
      <Headline>Keep going</Headline>
      <Table r={r} lines={t > tOnce ? 1 : lines} />
      <At x={CX} y={1070}><Appear at={0.1} from="up">
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <Text size={80} font={F.mono} color={C.amber}>{pairs}</Text><Text size={52} color={C.muted}>/ 66 pairs</Text>
        </div>
      </Appear></At>
      <Punch at={t22}><At x={CX} y={300 + 70}><Appear at={t22 - 0.4} from="slam"><Chip color={C.amber} size={60}>11 rounds = 22 seconds</Chip></Appear></At></Punch>
      <Sfx name="pack/counting-digital" at={0.2} volume={0.2} dur={Math.max(0.5, tOnce - 0.2)} />
      <Sfx name="pack/ding" at={t22} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tCircle = at.word("circle", 1, 0.8), tTour = at.word("tournaments", 1, 3.2);
  return (
    <>
      <At x={CX} y={420}><Appear at={tCircle - 0.3} from="pop"><Text size={84} color={C.amber} font={F.display}>the circle method</Text></Appear></At>
      <At x={CX} y={700}><Appear at={tTour - 0.4} from="up"><Icon name="Trophy" size={220} color={C.mint} glow /></Appear></At>
      <At x={CX} y={960}><Appear at={tTour} from="pop"><Text size={58} color={C.ink}>every team meets every other once</Text></Appear></At>
      <Sfx name="pack/notify-idea" at={tCircle} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tOne = at.word("one", 1, 2.0);
  return (
    <>
      <Table only={Math.floor(tween(t, 0.1, at.dur, 0, 5.99, (x) => x))} lines={1} />
      <At x={CX} y={1100}><Appear at={tOne - 0.3} from="pop"><Text size={48} color={C.muted}>one by one?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="count"><CountBody /></Span>
    <Span from="floor"><FloorBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="across"><AcrossBody /></Span>
    <Span from="rotate"><RotateBody /></Span>
    <Span from="done"><DoneBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
