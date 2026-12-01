// "Why the 12 days of Christmas is 364 gifts, not 78": count by gift (k x (13 - k)) instead of by day.
// claim hook -> not 78 -> day 1, 3, 6 ... 78 -> partridge 12 -> doves 22, hens 30 -> re-hook: which gift most?
// -> drummers 12 -> geese & swans 42 -> pair the ends: 2 x 182 -> 364, one a day but one -> CTA 24 days?
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** Days (rows) x gifts (columns). Row d holds gifts 1..d; each cell shows its gift number = how many arrive. */
const Grid: React.FC<{
  n?: number; cell?: number; top?: number; rows?: number; nums?: boolean;
  col?: Record<number, string>; row?: Record<number, string>; fade?: number;
}> = ({ n = 12, cell = 58, top = 470, rows = 12, nums = true, col = {}, row = {}, fade = 1 }) => {
  const left = CX - (n * cell) / 2;
  const cells: React.ReactNode[] = [];
  for (let d = 1; d <= n; d++) {
    const vis = Math.max(0, Math.min(1, rows - (d - 1)));
    if (vis <= 0) continue;
    for (let k = 1; k <= d; k++) {
      const hi = col[k] ?? row[d];
      const anyHi = Object.keys(col).length + Object.keys(row).length > 0;
      cells.push(
        <div key={`${d}-${k}`} style={{
          position: "absolute", left: left + (k - 1) * cell + 3, top: top + (d - 1) * cell + 3, width: cell - 6, height: cell - 6,
          borderRadius: cell * 0.22, background: hi ?? (anyHi ? C.dim : "#2C4A66"), opacity: vis * (hi ? 1 : fade),
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: F.bold, fontSize: cell * 0.5, color: hi ? C.bg : C.ink, transform: `scale(${0.6 + 0.4 * vis})`,
        }}>{nums ? k : ""}</div>,
      );
    }
  }
  return <>{cells}</>;
};

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t364 = at.word("364", 1, 1.9);
  return (
    <>
      <Riser to={t364} volume={0.45} />
      <HookText y={270} size={100}>{"12 days =\n**364 gifts**"}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.05, y: 800 }]]}>
        <Grid top={450} cell={52} />
      </Camera>
      <Sfx name="pack/ding" at={t364} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- rule out: not 78
const RuleoutBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t78 = at.word("78", 1, 0.5), tRepeat = at.word("repeats", 1, 3.2);
  return (
    <>
      <Headline>Not 78</Headline>
      <At x={CX} y={365}><Appear at={0.05} from="pop"><Text size={60} color={C.coral} font={F.mono}>1+2+…+12 = 78</Text></Appear></At>
      <Grid top={450} cell={52} rows={tween(t, tRepeat - 0.3, tRepeat + 0.9, 1, 12)} col={{}} row={{ 1: C.coral }} />
      <At x={CX} y={1125}><Appear at={tRepeat - 0.2} from="up"><Chip color={C.mint} size={48}>every verse repeats the rest</Chip></Appear></At>
      <Sfx name="pack/wrong" at={t78} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- context: day 1, 3, 6 ... 78
const ContextBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t1 = at.word("partridge", 1, 0.8), t2 = at.word("doves", 1, 2.0), t3 = at.word("3", 1, 3.6);
  const t6 = at.word("6", 1, 4.6), t12 = at.word("12", 1, 5.6), t78 = at.word("78", 1, 6.8);
  const rows = t < t2 - 0.2 ? 1 : t < t6 - 0.3 ? 2 : t < t12 - 0.3 ? 3 : tween(t, t12 - 0.3, t78 - 0.2, 3, 12);
  const label = t < t3 - 0.2 ? (t < t2 - 0.2 ? "Day 1: 1 gift" : "Day 2: 2 + 1") : t < t6 - 0.2 ? "Day 2: 3 gifts" : t < t12 - 0.2 ? "Day 3: 6 gifts" : t < t78 - 0.2 ? "Day 12: …" : "Day 12: 78 gifts";
  const hiRow = t < t2 - 0.2 ? 1 : t < t6 - 0.3 ? 2 : t < t12 - 0.3 ? 3 : 12;
  return (
    <>
      <Headline>Day by day</Headline>
      <At x={CX} y={365}><Text size={64} color={C.amber}>{label}</Text></At>
      <Grid top={450} cell={52} rows={rows} row={{ [hiRow]: C.amber }} />
      <Sfx name="pack/pop" at={t1} volume={0.3} />
      <Sfx name="pack/pop" at={t2} volume={0.3} />
      <Sfx name="pack/pop" at={t6 - 0.3} volume={0.3} />
      <Sfx name="pack/ding" at={t78 - 0.2} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- count by gift: partridge 12
const ByGiftBody: React.FC = () => {
  const at = useAt();
  const tGift = at.word("gift", 1, 2.4), t12 = at.word("12", 1, 5.0);
  return (
    <>
      <Headline>Count each gift instead</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tGift, { zoom: 1.0 }], [t12, { zoom: 1.12, x: 400, y: 800 }]]}>
        <Grid top={450} cell={52} col={useT() >= tGift ? { 1: C.amber } : {}} fade={0.6} />
      </Camera>
      <At x={CX} y={365}><Appear at={t12 - 0.2} from="slam"><Text size={66} color={C.amber}>12 days × 1 = 12</Text></Appear></At>
      <Sfx name="pack/whoosh-fast" at={tGift - 0.3} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- doves 22, hens 30
const DovesBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t22 = at.word("22", 1, 2.4), tHens = at.word("hens", 1, 3.2), t30 = at.word("30", 1, 5.0);
  const onHens = t >= tHens - 0.2;
  return (
    <>
      <Headline>Doves, then hens</Headline>
      <Grid top={450} cell={52} col={onHens ? { 1: C.mint, 2: C.mint, 3: C.amber } : { 1: C.mint, 2: C.amber }} fade={0.6} />
      <At x={CX} y={365}>
        {!onHens && <Appear at={0.2} from="pop"><Text size={66} color={C.amber}>11 days × 2 = {t >= t22 - 0.2 ? "22" : "?"}</Text></Appear>}
        {onHens && <Appear at={tHens - 0.2} from="pop"><Text size={66} color={C.amber}>10 days × 3 = {t >= t30 - 0.2 ? "30" : "?"}</Text></Appear>}
      </At>
      <Sfx name="pack/ding-short" at={t22 - 0.2} volume={0.4} />
      <Sfx name="pack/ding-short" at={t30 - 0.2} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook: which gift most?
const RehookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tTimes = at.word("times", 1, 1.4), tMost = at.word("most", 1, 4.0);
  const sweep = Math.floor(tween(t, tTimes, tMost, 1, 12.99));
  return (
    <>
      <Headline color={C.amber}>Which gift wins?</Headline>
      <Grid top={450} cell={52} col={t > tTimes && t < tMost ? { [sweep]: C.amber } : {}} />
      <At x={CX} y={365}><Appear at={0.1} from="pop"><Text size={56} color={C.ink}>gift number × days it comes</Text></Appear></At>
      <Sfx name="pack/suspense-sting" at={tMost - 0.1} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- drummers 12
const DrummersBody: React.FC = () => {
  const at = useAt();
  const tLast = at.word("last", 1, 2.0), t12 = at.word("12", 1, 3.4);
  return (
    <>
      <Headline>Not the drummers</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tLast, { zoom: 1.18, x: 760, y: 1000 }]]}>
        <Grid top={450} cell={52} col={{ 12: C.coral }} fade={0.5} />
      </Camera>
      <At x={CX} y={365}><Appear at={t12 - 0.2} from="slam"><Text size={66} color={C.coral}>1 day × 12 = 12</Text></Appear></At>
      <Sfx name="pack/drum-roll" at={0.1} volume={0.25} dur={1.4} />
    </>
  );
};

// ---------------------------------------------------------------- geese & swans 42
const GeeseBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tMid = at.word("middle", 1, 1.4), tGeese = at.word("geese", 1, 2.4), tSwans = at.word("swans", 1, 3.8), t42 = at.word("42", 1, 5.2);
  const col: Record<number, string> = {};
  if (t >= tGeese - 0.3) col[6] = C.amber;
  if (t >= tSwans - 0.3) col[7] = C.amber;
  return (
    <>
      <Headline color={C.amber}>The middle wins</Headline>
      <Grid top={450} cell={52} col={col} fade={0.5} />
      <At x={CX} y={365}>
        <div style={{ display: "flex", gap: 40, fontFamily: F.bold, fontSize: 56, color: C.amber, whiteSpace: "nowrap" }}>
          <Appear at={tGeese - 0.2} from="pop"><span>6 × 7</span></Appear>
          <Appear at={tSwans - 0.2} from="pop"><span>7 × 6</span></Appear>
        </div>
      </At>
      <Punch at={t42}>
        <At x={CX} y={1125}><Appear at={t42 - 0.2} from="slam"><Chip color={C.amber} size={60}>42 of each</Chip></Appear></At>
      </Punch>
      <Sfx name="pack/whoosh-tiny" at={tMid} volume={0.3} />
      <Sfx name="pack/win" at={t42} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- pair the ends: 2 x 182
const TOT = [12, 22, 30, 36, 40, 42, 42, 40, 36, 30, 22, 12];
const PairsBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t12 = at.word("12", 1, 2.0), t22 = at.word("22", 1, 3.2), tTwice = at.word("twice", 1, 4.6);
  const fold = tween(t, tTwice - 0.4, tTwice + 0.4, 0, 1);
  const hi = (i: number) => (t >= t12 - 0.2 && (i === 0 || i === 11)) || (t >= t22 - 0.2 && (i === 1 || i === 10));
  return (
    <>
      <Headline>Pair them from both ends</Headline>
      {TOT.map((v, i) => {
        const half = i < 6;
        const x0 = 110 + i * 78, y0 = 560;
        const x1 = 300 + (half ? i : 11 - i) * 96, y1 = half ? 520 : 650;
        return (
          <div key={i} style={{ position: "absolute", left: tween(fold, 0, 1, x0, x1) - 36, top: tween(fold, 0, 1, y0, y1) - 34, width: 72, textAlign: "center",
            fontFamily: F.bold, fontSize: 48, color: hi(i) ? C.amber : C.ink, opacity: tween(t, i * 0.05, i * 0.05 + 0.2, 0, 1) }}>{v}</div>
        );
      })}
      <At x={CX} y={860}><Appear at={tTwice - 0.1} from="pop"><Text size={46} color={C.mint}>12 + 22 + 30 + 36 + 40 + 42 = 182</Text></Appear></At>
      <At x={CX} y={1040}><Appear at={tTwice + 0.3} from="slam"><Text size={110} color={C.amber} glow>2 × 182</Text></Appear></At>
      <Sfx name="pack/swoosh" at={tTwice - 0.4} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tYear = at.word("year", 1, 2.0), tOne = at.word("one", 2, 3.0);
  return (
    <>
      <At x={CX} y={520}><Counter from={0} to={364} t0={0} t1={0.9} size={240} color={C.amber} /></At>
      <At x={CX} y={720}><Text size={70} color={C.ink}>gifts</Text></At>
      <At x={CX} y={930}><Appear at={tYear - 0.4} from="up"><Text size={72} color={C.mint}>one a day for a year…</Text></Appear></At>
      <At x={CX} y={1080}><Appear at={tOne - 0.2} from="slam"><Chip color={C.coral} size={60}>365 − 1</Chip></Appear></At>
      <Sfx name="pack/correct" at={0.9} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA: 24 days
const CtaBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t24 = at.word("24", 1, 0.8), tGifts = at.word("gifts", 1, 3.4);
  const rows = tween(t, t24 - 0.2, t24 + 1.4, 12, 24);
  return (
    <>
      <Headline>Your turn</Headline>
      <At x={CX} y={365}><Appear at={t24 - 0.2} from="pop"><Text size={66} color={C.amber}>24 days?</Text></Appear></At>
      <Grid n={24} cell={27} top={470} rows={rows} nums={false} />
      <At x={CX} y={1130}><Appear at={tGifts - 0.4} from="up"><Text size={60} color={C.amber}>how many gifts?</Text></Appear></At>
      <Sfx name="pack/riser-ascend" at={t24 - 0.2} volume={0.25} dur={1.6} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="bygift"><ByGiftBody /></Span>
    <Span from="doves"><DovesBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="drummers"><DrummersBody /></Span>
    <Span from="geese"><GeeseBody /></Span>
    <Span from="pairs"><PairsBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
