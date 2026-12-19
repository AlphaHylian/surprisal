// "Why a curved sled run beats a straight one"
// versus hook (both runs on one hill, 2.26 s vs 1.8 s) -> rule out: shortest isn't fastest -> 5 m over 10 m, ice
// -> straight: 2.26 s -> steeper top: speed early -> re-hook: how steep, where? -> cycloid: pebble in a bike tyre
// -> dips below the finish -> race: 1 m longer, 1.8 s, a fifth faster -> Bernoulli 1696, Newton overnight
// -> payoff: fast, first -> CTA subscribe
import React from "react";
import { Appear, At, C, Camera, Chip, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
// hill geometry (metres, y down) -> canvas
const G = 9.81, HH = 5, LL = 10;
const R = 2.5883, TH = 3.5082;              // cycloid through (10, 5): wheel radius, angle rolled (verify.py)
const W_ = Math.sqrt(G / R);                 // u = W_ * t along the cycloid
const SL = Math.hypot(LL, HH), A_ = G * HH / SL, T_STRAIGHT = Math.sqrt(2 * SL / A_), T_CURVE = TH / W_;
const X0 = 160, Y0 = 0, K = 72;              // px per metre; Y0 is set per use through `top`
const cyc = (u: number) => [R * (u - Math.sin(u)), R * (1 - Math.cos(u))];
const straightAt = (t: number) => { const s = Math.min(SL, 0.5 * A_ * t * t); return [s * LL / SL, s * HH / SL]; };
const curveAt = (t: number) => cyc(Math.min(TH, W_ * Math.max(0, t)));

/** The hill: straight run (coral), curved run (amber, drawn up to `draw` 0..1), optional steep run (mint),
 *  sleds at race time `race` (seconds since start, or undefined), optional rolling wheel at angle `wheel`. */
const Hill: React.FC<{ top?: number; straight?: number; curve?: number; draw?: number; steep?: number; race?: number; raceS?: number; raceC?: number;
  wheel?: number; finish?: boolean; labels?: boolean }> =
  ({ top = 430, straight = 1, curve = 1, draw = 1, steep = 0, raceS, raceC, wheel, finish = true }) => {
    const px = ([x, y]: number[]) => [X0 + x * K, top + y * K];
    const cpts: string[] = [];
    const n = 120;
    for (let i = 0; i <= n * draw; i++) { const [x, y] = px(cyc(TH * i / n)); cpts.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
    const [sx0, sy0] = px([0, 0]), [sx1, sy1] = px([LL, HH]);
    const steepPts = [[0, 0], [1.6, 3.4], [LL, HH]].map(px).map(([x, y]) => `${x},${y}`).join(" ");
    const sled = (p: number[], color: string) => { const [x, y] = px(p); return <circle cx={x} cy={y - 18} r={22} fill={color} stroke={C.bg} strokeWidth={5} />; };
    return (
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* the slope as a filled hill outline */}
        <line x1={sx0 - 60} y1={sy0} x2={sx0} y2={sy0} stroke={C.ink} strokeWidth={6} />
        <line x1={sx1} y1={sy1} x2={sx1 + 120} y2={sy1} stroke={C.ink} strokeWidth={6} />
        {finish && <line x1={sx1} y1={sy1 - 70} x2={sx1} y2={sy1 + 40} stroke={C.mint} strokeWidth={6} strokeDasharray="12 10" />}
        {straight > 0 && <line x1={sx0} y1={sy0} x2={sx0 + (sx1 - sx0) * straight} y2={sy0 + (sy1 - sy0) * straight} stroke={C.coral} strokeWidth={12} strokeLinecap="round" />}
        {steep > 0 && <polyline points={steepPts} fill="none" stroke={C.mint} strokeWidth={10} strokeDasharray="22 14" opacity={steep} />}
        {curve > 0 && <polyline points={cpts.join(" ")} fill="none" stroke={C.amber} strokeWidth={12} strokeLinecap="round" opacity={curve}
          style={{ filter: `drop-shadow(0 0 12px ${C.amber}88)` }} />}
        {wheel !== undefined && (() => {
          const [cx, cy] = px([R * wheel, R]);
          const [qx, qy] = px(cyc(wheel));
          return (<g>
            <line x1={X0 - 40} y1={top} x2={X0 + 20.5 * K} y2={top} stroke={C.muted} strokeWidth={4} strokeDasharray="8 10" />
            <circle cx={cx} cy={cy} r={R * K} fill="none" stroke={C.ink} strokeWidth={8} />
            <line x1={cx} y1={cy} x2={qx} y2={qy} stroke={C.muted} strokeWidth={5} />
            <circle cx={qx} cy={qy} r={16} fill={C.amber} />
          </g>);
        })()}
        {raceS !== undefined && sled(straightAt(raceS), C.coral)}
        {raceC !== undefined && sled(curveAt(raceC), C.amber)}
      </svg>
    );
  };

const Timer: React.FC<{ t: number; tmax: number; color: string; size?: number }> = ({ t, tmax, color, size = 80 }) => (
  <Text size={size} font={F.mono} color={color}>{Math.min(Math.max(t, 0), tmax).toFixed(2)} s</Text>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tWins = at.word("wins", 1, 2.4);
  const race = t - 0.3;
  return (
    <>
      <Riser to={tWins} volume={0.45} />
      <HookText y={240} size={96}>{"Straight vs curved:\n**the curve wins**"}</HookText>
      <Hill top={520} raceS={Math.max(0, race)} raceC={Math.max(0, race)} />
      <At x={330} y={1040}><Timer t={race} tmax={T_STRAIGHT} color={C.coral} size={64} /></At>
      <At x={720} y={1040}><Timer t={race} tmax={T_CURVE} color={C.amber} size={64} /></At>
      <Punch at={0.3 + T_CURVE}><At x={720} y={1120}><Appear at={0.3 + T_CURVE} from="pop"><Chip size={44}>wins</Chip></Appear></At></Punch>
      <Sfx name="pack/whoosh-fast" at={0.3} volume={0.3} />
      <Sfx name="pack/ding" at={0.3 + T_CURVE} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tShortest = at.word("shortest", 1, 0.9), tFastest = at.word("fastest", 1, 3.0);
  return (
    <>
      <Headline>Shortest ≠ fastest</Headline>
      <Hill top={480} curve={0.25} />
      <At x={CX} y={980}><Appear at={tShortest - 0.2} from="up"><Text size={60} color={C.coral}>straight = shortest</Text></Appear></At>
      <Shake at={tFastest}><At x={CX} y={1100}><Appear at={tFastest - 0.2} from="slam"><Text size={60} color={C.ink}>but not <span style={{ color: C.amber }}>fastest</span></Text></Appear></At></Shake>
    </>
  );
};

// ---------------------------------------------------------------- context
const ContextBody: React.FC = () => {
  const at = useAt();
  const t5 = at.word("5", 1, 1.2), t10 = at.word("10", 1, 2.2), tIce = at.word("ice", 1, 3.6);
  return (
    <>
      <Headline>Your hill</Headline>
      <Hill top={480} curve={0} straight={0.0001} />
      <At x={110} y={660}><Appear at={t5 - 0.2} from="left"><Text size={56} color={C.ink}>5 m</Text></Appear></At>
      <At x={520} y={900}><Appear at={t10 - 0.2} from="up"><Text size={56} color={C.ink}>10 m</Text></Appear></At>
      <At x={CX} y={1080}><Appear at={tIce - 0.3} from="pop">
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Icon name="Snowflake" size={80} color={C.mint} />
          <Text size={54} color={C.mint}>smooth ice, no friction</Text>
        </div>
      </Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- straight: 2.26 s
const StraightBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tGentle = at.word("gentle", 1, 1.6), tCrawl = at.word("crawl", 1, 3.2), t226 = at.word("2.26", 1, 5.4);
  const go = tCrawl - 0.3;
  return (
    <>
      <Headline>Straight: gentle all the way</Headline>
      <Hill top={480} curve={0} straight={tween(t, 0, tGentle, 0.2, 1)} raceS={Math.max(0, t - go)} />
      <At x={CX} y={1030}><Appear at={go - 0.1} from="fade"><Timer t={t - go} tmax={T_STRAIGHT} color={C.coral} size={110} /></Appear></At>
      <Punch at={t226}><At x={CX} y={1130}><Appear at={t226 - 0.2} from="up"><Text size={48} color={C.muted}>slow start</Text></Appear></At></Punch>
      <Sfx name="pack/whoosh-tiny" at={go} volume={0.3} />
      <Sfx name="pack/ding-short" at={go + T_STRAIGHT} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- steeper top
const SteepBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSteep = at.word("steeper", 1, 1.0), tFast = at.word("fast", 1, 2.4), tCarry = at.word("carry", 1, 3.8);
  return (
    <>
      <Headline>Steeper at the top</Headline>
      <Hill top={480} curve={0} straight={1} steep={tween(t, tSteep - 0.3, tSteep + 0.3, 0, 1)} />
      <At x={330} y={600}><Appear at={tFast - 0.2} from="pop"><Icon name="Zap" size={100} color={C.mint} glow /></Appear></At>
      <At x={CX} y={1060}><Appear at={tCarry - 0.3} from="up"><Text size={58} color={C.mint}>speed early, kept all the way</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tWhere = at.word("where", 1, 1.4), tDown = at.word("down", 1, 3.8);
  return (
    <>
      <Headline>How steep, and where?</Headline>
      <Hill top={480} curve={0} straight={0.4} steep={0.6} />
      <At x={CX} y={700}><Appear at={tWhere - 0.2} from="slam"><Text size={150} color={C.amber} glow>?</Text></Appear></At>
      <At x={CX} y={1060}><Appear at={tDown - 0.4} from="up"><Text size={54} color={C.coral}>too steep: down, not across</Text></Appear></At>
      <Sfx name="pack/hmm" at={tWhere} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- cycloid: pebble in a bike tyre
const CycloidBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tPebble = at.word("pebble", 1, 2.2), tRolls = at.word("rolls", 1, 4.4);
  const u = tween(t, tPebble - 0.2, at.dur - 0.1, 0, TH, (x) => x);
  return (
    <>
      <Headline>A pebble in a bike tire</Headline>
      <Camera keys={[[0, { zoom: 0.95, x: 540, y: 640 }], [at.dur, { zoom: 1, x: 540, y: 640 }]]}>
        <Hill top={480} straight={0} draw={u / TH} wheel={u} finish={false} />
      </Camera>
      <At x={CX} y={1100}><Appear at={tRolls - 0.3} from="up"><Text size={54} color={C.amber}>the path it draws</Text></Appear></At>
      <Sfx name="pack/whoosh-tiny" at={tPebble} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- dips below the finish
const DipBody: React.FC = () => {
  const at = useAt();
  const tDown = at.word("down", 1, 1.0), tDips = at.word("dips", 1, 2.8), tBack = at.word("back", 1, 4.6);
  const fx = X0 + LL * K, fy = 480 + HH * K;
  return (
    <>
      <Headline>Down first, then across</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tDips - 0.2, { zoom: 1 }], [tDips + 0.6, { zoom: 1.9, x: fx - 110, y: fy }]]}>
        <Hill top={480} straight={0.35} />
        <At x={250} y={620}><Appear at={tDown - 0.3} from="pop"><Icon name="ArrowDown" size={80} color={C.amber} /></Appear></At>
        <At x={fx - 150} y={fy + 70}><Appear at={tDips} from="pop"><Text size={40} color={C.amber}>17 cm below</Text></Appear></At>
      </Camera>
      <Sfx name="pack/pop" at={tBack} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- race: 1.8 s
const RaceBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tMeter = at.word("meter", 1, 0.8), t18 = at.word("1.8", 1, 3.0), tFifth = at.word("fifth", 1, 4.6);
  const go = t18 - T_CURVE;
  return (
    <>
      <Headline>{t < tMeter + 0.6 ? "1 meter longer…" : "…and faster"}</Headline>
      <Hill top={480} raceS={Math.max(0, t - go)} raceC={Math.max(0, t - go)} />
      <At x={330} y={1010}><Timer t={t - go} tmax={T_STRAIGHT} color={C.coral} size={76} /></At>
      <At x={750} y={1010}><Timer t={t - go} tmax={T_CURVE} color={C.amber} size={76} /></At>
      <Punch at={tFifth}><At x={CX} y={1120}><Appear at={tFifth - 0.2} from="slam"><Chip size={60}>20% faster</Chip></Appear></At></Punch>
      <Sfx name="pack/whoosh-fast" at={go} volume={0.3} />
      <Sfx name="pack/ding" at={t18} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- proof
const ProofBody: React.FC = () => {
  const at = useAt();
  const t1696 = at.word("1696", 1, 1.8), tNewton = at.word("Newton", 1, 2.8), tOver = at.word("overnight", 1, 3.6);
  return (
    <>
      <Headline>1696</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="pop">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}><Icon name="ScrollText" size={110} color={C.ink} /><Text size={62}>Johann Bernoulli's puzzle</Text></div>
      </Appear></At>
      <At x={CX} y={760}><Appear at={t1696 - 0.2} from="up"><Text size={50} color={C.muted}>fastest path between two points?</Text></Appear></At>
      <At x={CX} y={960}><Appear at={tNewton - 0.2} from="up">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}><Icon name="Moon" size={90} color={C.amber} /><Text size={60} color={C.amber}>Newton: one night</Text></div>
      </Appear></At>
      <Sfx name="pack/ding-short" at={tOver} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tFirst = at.word("first", 1, 4.0), tFast = at.word("fast", 1, 3.6);
  return (
    <>
      <Headline color={C.amber}>Not shortest. Fast, first.</Headline>
      <Hill top={480} raceC={(t * 1.0) % (T_CURVE + 0.6)} straight={0.35} />
      <At x={CX} y={1080}><Appear at={tFast - 0.3} from="up"><Text size={62} color={C.ink}>get fast <span style={{ color: C.amber }}>first</span></Text></Appear></At>
      <Sfx name="pack/notify-idea" at={tFirst} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => (
  <>
    <Hill top={480} straight={1} curve={0.3} />
    <At x={CX} y={1060}><Appear at={0.2} from="up"><Text size={50} color={C.muted}>built it straight?</Text></Appear></At>
  </>
);

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="straight"><StraightBody /></Span>
    <Span from="steep"><SteepBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="cycloid"><CycloidBody /></Span>
    <Span from="dip"><DipBody /></Span>
    <Span from="race"><RaceBody /></Span>
    <Span from="proof"><ProofBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
