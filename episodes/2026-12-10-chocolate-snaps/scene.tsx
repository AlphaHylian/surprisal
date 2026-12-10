// "Rows first or one by one? A chocolate bar always takes 23 snaps"
// versus hook -> rows first sounds faster -> 4x6 bar, one snap = one piece into two -> rows first 3 + 20 = 23
// -> one by one 23 -> messy 100,000 tries 23 -> re-hook: why can't you beat it? -> pieces +1 per snap
// -> 24 pieces need 23 snaps -> Wimbledon 128 players, 127 matches -> 23 every way -> subscribe (loops)
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const ROWS = 4, COLS = 6;
const S = 108;   // square size
const G = 34;    // full gap when a line is snapped
const CHOC = "#6B3E26", CHOC_HI = "#8A5434", CHOC_LO = "#4A2A19";

type Gaps = { row: number[]; col: number[][] };  // row[k]: line under row k (0..2); col[r][k]: line right of column k in row r (0..4)
const closed = (): Gaps => ({ row: [0, 0, 0], col: Array.from({ length: ROWS }, () => [0, 0, 0, 0, 0]) });
const opened = (): Gaps => ({ row: [1, 1, 1], col: Array.from({ length: ROWS }, () => [1, 1, 1, 1, 1]) });

/** All 23 snap lines in one order. Each entry: ["r", k] or ["c", row, k]. */
type Line = ["r", number] | ["c", number, number];
const ROWS_FIRST: Line[] = [["r", 1], ["r", 0], ["r", 2],
  ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((k) => ["c", r, k] as Line))];
const ONE_BY_ONE: Line[] = [0, 1, 2, 3].flatMap((r) => [
  ...(r < 3 ? [["r", r] as Line] : []),
  ...[0, 1, 2, 3, 4].map((k) => ["c", r, k] as Line)]);
// a scrambled but valid-looking order for the "messy" beat
const MESSY: Line[] = [["c", 0, 2], ["r", 1], ["c", 2, 4], ["c", 1, 0], ["r", 2], ["c", 3, 1], ["c", 0, 4], ["r", 0], ["c", 2, 0],
  ["c", 1, 3], ["c", 3, 3], ["c", 0, 0], ["c", 2, 2], ["c", 1, 1], ["c", 3, 0], ["c", 0, 1], ["c", 2, 1], ["c", 1, 4], ["c", 3, 4],
  ["c", 0, 3], ["c", 2, 3], ["c", 1, 2], ["c", 3, 2]];

/** Gaps after `done` (fractional) snaps of `order`. A row snap opens that line across every row's columns too. */
const gapsAfter = (order: Line[], done: number): Gaps => {
  const g = closed();
  order.forEach((ln, i) => {
    const f = Math.max(0, Math.min(1, done - i));
    if (ln[0] === "r") g.row[ln[1]] = f;
    else g.col[ln[1]][ln[2]] = f;
  });
  return g;
};

/** The chocolate bar: 4 x 6 squares, lines open as `gaps` says. */
const Bar: React.FC<{ gaps?: Gaps; scale?: number; hiLine?: number }> = ({ gaps = closed(), scale = 1, hiLine }) => {
  const t = useT();
  const W = COLS * S + (COLS - 1) * G, H = ROWS * S + (ROWS - 1) * G;
  const sq: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      let y = r * S; for (let k = 0; k < r; k++) y += G * gaps.row[k];
      let x = c * S; for (let k = 0; k < c; k++) x += G * gaps.col[r][k];
      // centre the bar as it spreads
      let wRow = COLS * S; for (let k = 0; k < COLS - 1; k++) wRow += G * gaps.col[r][k];
      let hAll = ROWS * S; for (let k = 0; k < ROWS - 1; k++) hAll += G * gaps.row[k];
      x += (W - wRow) / 2; y += (H - hAll) / 2;
      sq.push(
        <div key={`${r}-${c}`} style={{ position: "absolute", left: x, top: y, width: S, height: S, borderRadius: 10,
          background: `linear-gradient(145deg, ${CHOC_HI}, ${CHOC} 55%, ${CHOC_LO})`,
          boxShadow: `inset 6px 6px 0 #ffffff14, inset -6px -6px 0 #00000033, 0 8px 18px #0008` }}>
          <div style={{ position: "absolute", left: 18, top: 18, right: 18, bottom: 18, borderRadius: 6, border: `3px solid #00000026` }} />
        </div>);
    }
  }
  return (
    <div style={{ position: "relative", width: W, height: H, transform: `scale(${scale})` }}>
      {sq}
      {hiLine !== undefined && (
        <div style={{ position: "absolute", left: -20, right: -20, top: (hiLine + 1) * S + hiLine * G * 0 - 3, height: 6,
          backgroundImage: `repeating-linear-gradient(90deg, ${C.amber} 0 22px, transparent 22px 36px)`, opacity: 0.6 + 0.4 * Math.sin(t * 8) }} />
      )}
    </div>
  );
};

const SnapCount: React.FC<{ n: number; color?: string }> = ({ n, color = C.amber }) => (
  <Chip color={color} size={58}>{`snaps: ${Math.round(n)}`}</Chip>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tRows = at.word("rows", 1, 1.0), tOne = at.word("square", 1, 2.0);
  const g = closed();
  g.row[1] = tween(t, tRows, tRows + 0.3, 0, 0.6);
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={260} size={104}>{"Rows first\nvs **one at a time**"}</HookText>
      <At x={CX} y={800}><Appear at={0} from="up"><Bar gaps={g} hiLine={1} /></Appear></At>
      <At x={260} y={455}><Appear at={tRows - 0.2} from="pop"><Chip color={C.mint} size={50}>rows?</Chip></Appear></At>
      <At x={780} y={455}><Appear at={tOne - 0.2} from="pop"><Chip color={C.amber} size={50}>one at a time?</Chip></Appear></At>
      <Sfx name="pack/click-hard" at={tRows + 0.05} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- rows first sounds faster
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tBig = at.word("big", 1, 1.4), tCount = at.word("count", 1, 2.8), tOdd = at.word("odd", 1, 3.8);
  const g = closed();
  g.row[0] = g.row[1] = g.row[2] = tween(t, tBig - 0.1, tBig + 0.4, 0, 1);
  return (
    <>
      <Headline>Rows first sounds faster</Headline>
      <At x={CX} y={680}><Appear at={0.05} from="fade"><Bar gaps={g} /></Appear></At>
      <At x={CX} y={1040}><Appear at={tBig} out={tCount - 0.2} from="pop"><Text size={60} color={C.mint}>big, clean snaps</Text></Appear></At>
      <Punch at={tOdd}><At x={CX} y={1040}><Appear at={tCount - 0.1} from="slam"><Chip color={C.amber} size={60}>count them…</Chip></Appear></At></Punch>
      <Sfx name="pack/click-hard" at={tBig} volume={0.35} />
      <Sfx name="pack/hmm" at={tOdd - 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 4 x 6, one snap = one piece into two
const ContextBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tBar = at.word("bar", 1, 0.9), tSplits = at.word("splits", 1, 1.8), tStack = at.word("stacking", 1, 3.6);
  const g = closed();
  g.col[0][2] = g.col[1][2] = g.col[2][2] = g.col[3][2] = tween(t, tSplits, tSplits + 0.4, 0, 1.6);
  return (
    <>
      <Headline>4 × 6 = 24 squares</Headline>
      <Camera keys={[[0, { zoom: 1.05 }], [tSplits, { zoom: 1 }]]}>
        <At x={CX} y={660}><Appear at={0.05} from="up"><Bar gaps={g} /></Appear></At>
      </Camera>
      <At x={CX} y={980}><Appear at={tSplits - 0.1} from="pop"><Text size={60}>1 snap: <span style={{ color: C.amber }}>1 piece → 2</span></Text></Appear></At>
      <At x={CX} y={1100}><Appear at={tStack - 0.3} from="pop"><Chip color={C.coral} size={50}>no stacking</Chip></Appear></At>
      <Sfx name="pack/click-hard" at={tSplits} volume={0.4} />
      <Sfx name="pack/paper-slide" at={tBar - 0.3} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- rows first: 3 + 20 = 23
const RowsBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t3 = at.word("3", 1, 1.0), tStrip = at.word("Each", 1, 3.0), t5 = at.word("5", 1, 3.6), t23 = at.word("23", 1, 6.0);
  const tPlus = at.word("plus", 1, 5.2);
  const done = t < tStrip ? tween(t, t3 - 0.1, t3 + 0.9, 0, 3) : tween(t, tStrip, tPlus - 0.1, 3, 23, (x) => x);
  return (
    <>
      <Headline>Rows first</Headline>
      <At x={CX} y={640}><Appear at={0.05} from="fade"><Bar gaps={gapsAfter(ROWS_FIRST, done)} /></Appear></At>
      <At x={CX} y={980}><Appear at={0.2} out={tPlus - 0.2} from="pop"><SnapCount n={done} color={C.mint} /></Appear></At>
      <Punch at={t23}><At x={CX} y={980}><Appear at={tPlus - 0.1} from="slam"><Text size={110} color={C.amber} glow>3 + 20 = 23</Text></Appear></At></Punch>
      <At x={CX} y={1110}><Appear at={t5 - 0.2} out={tPlus - 0.2} from="pop"><Text size={46} color={C.muted}>4 strips × 5 snaps</Text></Appear></At>
      <Sfx name="pack/click-hard" at={t3} volume={0.35} />
      <Sfx name="pack/click-mech" at={tStrip + 0.2} volume={0.3} />
      <Sfx name="pack/ding" at={t23} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- one by one: 23
const OneByOneBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tPeel = at.word("peel", 1, 0.9), t23 = at.word("23", 1, 3.6);
  const done = tween(t, tPeel - 0.1, t23 - 0.15, 0, 23, (x) => x);
  return (
    <>
      <Headline>One by one</Headline>
      <At x={CX} y={640}><Bar gaps={gapsAfter(ONE_BY_ONE, done)} /></At>
      <Punch at={t23}><At x={CX} y={1000}><Appear at={0.1} from="pop"><SnapCount n={done} color={t > t23 - 0.2 ? C.amber : C.mint} /></Appear></At></Punch>
      <Sfx name="pack/click-mech" at={tPeel} volume={0.3} />
      <Sfx name="pack/ding" at={t23} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- messy: 100,000 tries, 23
const MessyBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tAny = at.word("any", 1, 1.4), tTried = at.word("tried", 1, 2.6), tEvery = at.word("every", 1, 5.0);
  const cycle = 1.1;  // one messy breaking per 1.1 s, looping
  const k = t < tAny ? 0 : ((t - tAny) % cycle) / cycle;
  const done = k * 23.5;
  return (
    <>
      <Headline>Any piece, any line</Headline>
      <At x={CX} y={640}><Appear at={0.05} from="fade"><Bar gaps={gapsAfter(MESSY, done)} /></Appear></At>
      <At x={CX} y={990}><Appear at={tTried - 0.2} from="pop"><Counter from={1} to={100000} t0={tTried} t1={tEvery - 0.4} size={84} color={C.ink} suffix=" tries" /></Appear></At>
      <Punch at={tEvery}><At x={CX} y={1110}><Appear at={tEvery - 0.2} from="slam"><Chip color={C.amber} size={58}>23 every time</Chip></Appear></At></Punch>
      <Sfx name="pack/click-hard" at={tAny} volume={0.3} />
      <Sfx name="pack/ding" at={tEvery} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tSame = at.word("same", 1, 1.4), tBeat = at.word("beat", 1, 3.0);
  const rows: [string, number][] = [["rows first", 0.1], ["one by one", 0.45], ["messy", 0.8]];
  return (
    <>
      <Headline>Always 23?</Headline>
      {rows.map(([lab, a], i) => (
        <At key={lab} x={CX} y={500 + i * 150}><Appear at={a} from="left">
          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <Text size={60} color={C.muted} style={{ width: 380, textAlign: "right" }}>{lab}</Text>
            <Text size={80} color={C.amber}>23</Text>
          </div>
        </Appear></At>
      ))}
      <Shake at={tBeat}><At x={CX} y={1000}><Appear at={tBeat - 0.4} from="pop"><Text size={64} color={C.ink}>why can't you beat it?</Text></Appear></At></Shake>
      <Sfx name="pack/hmm" at={tSame} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- count the pieces
const Block: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={{ width: w, height: h, borderRadius: 12, background: `linear-gradient(145deg, ${CHOC_HI}, ${CHOC} 55%, ${CHOC_LO})`, boxShadow: "0 8px 18px #0008" }} />
);
const CountBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tOne = at.word("one", 1, 1.4), tTwo = at.word("two", 1, 3.4), tExactly = at.word("exactly", 1, 4.6);
  const split = tween(t, tTwo - 0.3, tTwo + 0.1, 0, 1);
  return (
    <>
      <Headline>Count the pieces</Headline>
      <At x={CX} y={600}><Appear at={0.05} from="up">
        <div style={{ display: "flex", gap: 30 + 60 * split }}>
          <Block w={200 - 0 * split} h={300} />
          {split > 0 ? <Block w={200} h={300} /> : null}
        </div>
      </Appear></At>
      <At x={CX} y={920}><Appear at={tOne - 0.2} from="pop">
        <Text size={84}>pieces: <span style={{ color: C.amber }}>{t < tTwo ? 1 : 2}</span></Text>
      </Appear></At>
      <Punch at={tExactly}><At x={CX} y={1080}><Appear at={tExactly - 0.2} from="slam"><Chip color={C.mint} size={64}>every snap: +1</Chip></Appear></At></Punch>
      <Sfx name="pack/click-hard" at={tTwo - 0.2} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- 24 pieces need 23 snaps
const NeedBody: React.FC = () => {
  const at = useAt();
  const t24 = at.word("24", 1, 1.0), t23 = at.word("23", 1, 2.0), tWhatever = at.word("whatever", 1, 3.4);
  return (
    <>
      <Headline>1 piece → 24 pieces</Headline>
      <At x={CX} y={600}><Appear at={0.05} from="fade"><Bar gaps={opened()} scale={0.8} /></Appear></At>
      <Punch at={t23}><At x={CX} y={960}><Appear at={t23 - 0.2} from="slam"><Text size={120} color={C.amber} glow>23 snaps</Text></Appear></At></Punch>
      <At x={CX} y={1100}><Appear at={tWhatever - 0.3} from="pop"><Text size={52} color={C.muted}>any order</Text></Appear></At>
      <Sfx name="pack/paper-slide" at={t24 - 0.3} volume={0.25} />
      <Sfx name="pack/correct" at={t23} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- Wimbledon: 128 players, 127 matches
const WimbledonBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t128 = at.word("128", 1, 1.0), t127 = at.word("127", 1, 2.8), tKnock = at.word("knocks", 1, 4.4), tGo = at.word("player", 1, 5.2);
  const left = Math.round(tween(t, tKnock - 0.2, tGo, 128, 1));
  return (
    <>
      <Headline>Wimbledon</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="pop"><Icon name="Trophy" size={220} color={C.amber} glow /></Appear></At>
      <At x={300} y={820}><Appear at={t128 - 0.3} from="left">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Text size={96}>{t < tKnock - 0.2 ? 128 : left}</Text><Text size={44} color={C.muted}>players left</Text></div>
      </Appear></At>
      <At x={780} y={820}><Appear at={t127 - 0.3} from="right">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Text size={96} color={C.amber}>{t < tKnock - 0.2 ? 127 : 128 - left}</Text><Text size={44} color={C.muted}>matches</Text></div>
      </Appear></At>
      <At x={CX} y={1080}><Appear at={tKnock - 0.3} from="pop"><Chip color={C.mint} size={54}>1 match = 1 player out</Chip></Appear></At>
      <Sfx name="pack/bell-boxing" at={t128 - 0.1} volume={0.25} />
      <Sfx name="pack/counting-digital" at={tKnock} volume={0.2} dur={1.6} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t23 = at.word("23", 1, 0.3), tMess = at.word("mess", 1, 1.8);
  const g = gapsAfter(MESSY, 23);
  const wob = tween(t, tMess - 0.2, tMess + 0.3, 0, 1);
  return (
    <>
      <At x={CX} y={560}><Appear at={0.05} from="fade"><div style={{ transform: `rotate(${wob * -4}deg)` }}><Bar gaps={g} scale={0.8} /></div></Appear></At>
      <Punch at={t23}><At x={CX} y={920}><Appear at={0.1} from="slam"><Text size={100} color={C.amber} glow>23 snaps, every way</Text></Appear></At></Punch>
      <At x={CX} y={1080}><Appear at={tMess - 0.3} from="pop"><Text size={56} color={C.mint}>only the mess changes</Text></Appear></At>
      <Sfx name="pack/correct" at={0.15} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const t = useT();
  const g = closed();
  g.row[1] = tween(t, 0.4, 0.8, 0, 0.6);
  return (
    <>
      <At x={CX} y={640}><Appear at={0.05} from="fade"><Bar gaps={g} hiLine={1} /></Appear></At>
      <At x={CX} y={1040}><Appear at={0.2} from="pop"><Text size={50} color={C.muted}>rows first?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="rows"><RowsBody /></Span>
    <Span from="onebyone"><OneByOneBody /></Span>
    <Span from="messy"><MessyBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="count"><CountBody /></Span>
    <Span from="need"><NeedBody /></Span>
    <Span from="wimbledon"><WimbledonBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
