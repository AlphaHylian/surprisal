// "50 or 60? Where one car stops, the other does 43": stopping distance.
// versus hook -> not a few metres -> two parts (react 1.5 s, brake) -> reaction 21 vs 25 m -> braking ~ speed^2: 14 vs 20 m
// -> 35 vs 45 -> re-hook: someone 35 m ahead -> 25 m reacting, 10 m braking -> speed drops slowest at the start -> 43 -> CTA
import React from "react";
import { Appear, At, C, Counter, Chip, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const X0 = 160, PX = 16;              // road starts at x 160, 16 px per metre (50 m = 800 px)
const mx = (m: number) => X0 + m * PX;
const R50 = 20.83, B50 = 14.05, R60 = 25.0, B60 = 20.23; // verify.py
const HIT = 34.88;                     // where the 50 car stops (m)
const LANE = { 50: 600, 60: 800 } as const;

/** Distance axis with ticks every 10 m. */
const Axis: React.FC<{ y: number }> = ({ y }) => (
  <>
    <div style={{ position: "absolute", left: X0, top: y, width: 50 * PX, height: 4, background: C.dim }} />
    {[0, 10, 20, 30, 40, 50].map((m) => (
      <div key={m} style={{ position: "absolute", left: mx(m) - 60, top: y + 12, width: 120, textAlign: "center", fontFamily: F.med, fontSize: 36, color: C.muted, whiteSpace: "nowrap" }}>{m} m</div>
    ))}
  </>
);

/** One lane: label, reaction bar (0..r*pr), braking bar (r..r+b*pb), car at `pos` metres. */
const Lane: React.FC<{ v: 50 | 60; r: number; b: number; pr?: number; pb?: number; pos: number; carColor?: string; tag?: React.ReactNode }> =
  ({ v, r, b, pr = 0, pb = 0, pos, carColor = C.ink, tag }) => {
    const y = LANE[v];
    return (
      <>
        <div style={{ position: "absolute", left: X0, top: y + 40, width: 50 * PX, height: 6, background: `${C.ink}18`, borderRadius: 3 }} />
        <div style={{ position: "absolute", left: mx(0), top: y + 34, width: r * pr * PX, height: 18, background: C.coral, borderRadius: 9, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: mx(r), top: y + 34, width: b * pb * PX, height: 18, background: C.mint, borderRadius: 9 }} />
        <div style={{ position: "absolute", left: mx(pos) - 96, top: y - 66 }}><Icon name="Car" size={96} color={carColor} /></div>
        <div style={{ position: "absolute", left: X0 - 20, top: y - 150, fontFamily: F.bold, fontSize: 46, color: C.muted, whiteSpace: "nowrap" }}>{v} km/h</div>
        {tag ? <div style={{ position: "absolute", left: mx(pos) - 300, width: 190, top: y - 60, display: "flex", justifyContent: "flex-end" }}>{tag}</div> : null}
      </>
    );
  };

const Person: React.FC<{ m?: number }> = ({ m = HIT + 2.5 }) => (
  <div style={{ position: "absolute", left: mx(m) - 30, top: LANE[50] - 80, height: 360, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <Icon name="PersonStanding" size={90} color={C.amber} />
    <div style={{ width: 0, height: 250, borderLeft: `5px dashed ${C.amber}aa` }} />
  </div>
);

const Road: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>{children}<Axis y={900} /></div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const p60 = tween(t, 0, 1.4, HIT - 6, HIT);
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={280} size={104}>{"50 vs 60:\n**one hits at 43**"}</HookText>
      <Road>
        <Person />
        <Lane v={50} r={R50} b={B50} pr={1} pb={1} pos={HIT} carColor={C.mint} tag={<Chip color={C.mint} size={40}>0</Chip>} />
        <Lane v={60} r={R60} b={B60} pr={1} pb={(HIT - R60) / B60} pos={p60} carColor={C.coral} tag={<Chip color={C.coral} size={40}>43 km/h</Chip>} />
      </Road>
      <Sfx name="pack/whoosh-fast" at={0.1} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- not a few metres
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tWorse = at.word("worse", 1, 3.6);
  return (
    <>
      <Headline>"A few metres later"?</Headline>
      <At x={CX} y={560}><Appear at={0.1} from="left">
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          {[{ v: 50, w: 600 }, { v: 60, w: 660 }].map((r) => (
            <div key={r.v} style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <span style={{ fontFamily: F.bold, fontSize: 56, color: C.ink, width: 80 }}>{r.v}</span>
              <div style={{ width: r.w, height: 40, borderRadius: 20, background: C.muted }} />
            </div>
          ))}
        </div>
      </Appear></At>
      <At x={CX} y={760}><Appear at={0.8} from="pop"><Text size={52} color={C.muted}>barely moving?</Text></Appear></At>
      <Shake at={tWorse}><At x={CX} y={990}><Appear at={tWorse - 0.4} from="slam"><Chip color={C.coral} size={64}>much worse</Chip></Appear></At></Shake>
      <Sfx name="pack/wrong" at={tWorse - 0.3} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- two parts
const ContextBody: React.FC = () => {
  const at = useAt();
  const tReact = at.word("react", 1, 1.6), tHalf = at.word("half", 1, 3.0), tBrake = at.word("brake", 1, 4.2);
  return (
    <>
      <Headline>Two parts</Headline>
      <At x={330} y={560}><Appear at={tReact - 0.3} from="pop">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Icon name="Eye" size={150} color={C.coral} /><Text size={56} color={C.coral}>react</Text>
        </div>
      </Appear></At>
      <At x={750} y={560}><Appear at={tBrake - 0.4} from="pop">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Icon name="OctagonX" size={150} color={C.mint} /><Text size={56} color={C.mint}>brake</Text>
        </div>
      </Appear></At>
      <Punch at={tHalf + 0.3}><At x={CX} y={900}><Appear at={tHalf - 0.6} from="up">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}><Icon name="Timer" size={110} color={C.amber} /><Text size={110} color={C.amber}>1.5 s</Text></div>
      </Appear></At></Punch>
      <Sfx name="pack/click" at={tHalf} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- reaction distance
const ReactBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t21 = at.word("21", 1, 1.2), t25 = at.word("25", 1, 2.4), tAll = at.word("all", 1, 3.8);
  const p50 = tween(t, t21 - 0.9, t21, 0, 1), p60 = tween(t, t25 - 0.9, t25, 0, 1);
  return (
    <>
      <Headline color={C.coral}>Reacting: no slowing</Headline>
      <Road>
        <Lane v={50} r={R50} b={B50} pr={p50} pos={R50 * p50} tag={t > t21 ? <Text size={48} color={C.coral}>21 m</Text> : null} />
        <Lane v={60} r={R60} b={B60} pr={p60} pos={R60 * p60} tag={t > t25 ? <Text size={48} color={C.coral}>25 m</Text> : null} />
      </Road>
      <At x={CX} y={1080}><Appear at={tAll - 0.6} from="pop"><Text size={52} color={C.ink}>full speed the whole way</Text></Appear></At>
      <Sfx name="pack/whoosh-fast" at={t21 - 0.9} volume={0.25} />
      <Sfx name="pack/whoosh-fast-2" at={t25 - 0.9} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- braking distance
const BrakeBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tSq = at.word("squared", 1, 2.6), t14 = at.word("14", 1, 3.8), t20 = at.word("20", 1, 5.2);
  const p50 = tween(t, t14 - 0.8, t14, 0, 1), p60 = tween(t, t20 - 0.8, t20, 0, 1);
  return (
    <>
      <At x={CX} y={300}><Appear at={tSq - 0.4} from="pop"><Text size={72} color={C.mint}>braking ∝ speed²</Text></Appear></At>
      <At x={CX} y={420}><Appear at={tSq + 0.2} from="fade"><Text size={42} color={C.muted}>(60 ÷ 50)² = 1.44×</Text></Appear></At>
      <Road>
        <Lane v={50} r={R50} b={B50} pr={1} pb={p50} pos={R50 + B50 * p50} tag={t > t14 ? <Text size={48} color={C.mint}>+14 m</Text> : null} />
        <Lane v={60} r={R60} b={B60} pr={1} pb={p60} pos={R60 + B60 * p60} tag={t > t20 ? <Text size={48} color={C.mint}>+20 m</Text> : null} />
      </Road>
      <Sfx name="pack/whoosh-mid" at={tSq - 0.3} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- totals
const TotalBody: React.FC = () => {
  const at = useAt();
  const t35 = at.word("35", 1, 1.0), t45 = at.word("45", 1, 2.2);
  return (
    <>
      <Headline>35 m vs 45 m</Headline>
      <Road>
        <Lane v={50} r={R50} b={B50} pr={1} pb={1} pos={R50 + B50} tag={<Appear at={t35 - 0.2} from="pop"><Chip color={C.ink} size={44}>35 m</Chip></Appear>} />
        <Lane v={60} r={R60} b={B60} pr={1} pb={1} pos={R60 + B60} tag={<Appear at={t45 - 0.2} from="pop"><Chip color={C.amber} size={44}>45 m</Chip></Appear>} />
      </Road>
      <Sfx name="pack/pop" at={t35} volume={0.3} />
      <Sfx name="pack/pop-2" at={t45} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook: someone steps out
const RehookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tSteps = at.word("steps", 1, 1.0), tTime = at.word("time", 1, 3.6), tFast = at.word("fast", 1, 4.8);
  const p50 = tween(t, tSteps + 0.4, tTime, 0, HIT);
  return (
    <>
      <Road>
        <Appear at={tSteps - 0.3} from="drop"><Person /></Appear>
        <Lane v={50} r={R50} b={B50} pr={Math.min(1, p50 / R50)} pb={Math.max(0, (p50 - R50) / B50)} pos={p50} carColor={C.mint}
          tag={t > tTime ? <Chip color={C.mint} size={40}>stops</Chip> : null} />
        <Lane v={60} r={R60} b={B60} pos={0} carColor={C.coral} />
      </Road>
      <Punch at={tFast}><At x={CX} y={1080}><Appear at={tFast - 0.4} from="slam"><Text size={84} color={C.amber}>60 car: how fast?</Text></Appear></At></Punch>
      <At x={CX} y={300}><Appear at={tSteps} from="pop"><Text size={64} color={C.amber}>35 m ahead</Text></Appear></At>
      <Sfx name="pack/thud-heavy" at={tSteps} volume={0.3} />
      <Sfx name="pack/ding" at={tTime} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 25 m reacting, 10 m braking
const SpentBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t25 = at.word("25", 1, 1.2), t10 = at.word("10", 1, 3.0);
  const p = tween(t, 0.1, t10, 0, HIT);
  return (
    <>
      <Headline>The 60 car</Headline>
      <Road>
        <Person />
        <Lane v={60} r={R60} b={B60} pr={Math.min(1, p / R60)} pb={Math.max(0, (p - R60) / B60)} pos={p} carColor={C.coral} />
      </Road>
      <At x={mx(R60 / 2)} y={1060}><Appear at={t25 - 0.2} from="pop"><Text size={54} color={C.coral}>25 m reacting</Text></Appear></At>
      <At x={mx(R60 + 5) + 60} y={700}><Appear at={t10 - 0.2} from="pop"><Text size={54} color={C.mint}>10 m braking</Text></Appear></At>
      <Sfx name="pack/whoosh-fast" at={0.2} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- speed falls slowest at the start
const SlowstartBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tHalf = at.word("Half", 1, 2.6), tThird = at.word("third", 1, 4.6);
  const W = 760, H = 440, gx = CX - W / 2, gy = 420;
  const pts = Array.from({ length: 41 }, (_, i) => { const f = i / 40; return [gx + f * W, gy + H - Math.sqrt(1 - f) * H]; });
  const shown = Math.floor(tween(t, 0.2, tHalf, 2, 41, (x) => x));
  const path = pts.slice(0, shown).map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const hx = gx + 0.488 * W, hy = gy + H - 0.715 * H;
  return (
    <>
      <Headline>Speed while braking</Headline>
      <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={gx} y1={gy + H} x2={gx + W} y2={gy + H} stroke={C.muted} strokeWidth={4} />
        <line x1={gx} y1={gy} x2={gx} y2={gy + H} stroke={C.muted} strokeWidth={4} />
        <path d={path} stroke={C.mint} strokeWidth={10} fill="none" strokeLinecap="round" />
        {t > tHalf && <line x1={hx} y1={gy + H} x2={hx} y2={hy} stroke={C.amber} strokeWidth={5} strokeDasharray="14 10" />}
        {t > tHalf && <circle cx={hx} cy={hy} r={18} fill={C.amber} />}
      </svg>
      <At x={gx + 80} y={gy - 40}><Text size={40} color={C.muted}>60 km/h</Text></At>
      <At x={gx + W - 60} y={gy + H + 50}><Text size={40} color={C.muted}>stopped</Text></At>
      <At x={hx} y={gy + H + 50}><Appear at={tHalf - 0.2} from="pop"><Text size={44} color={C.amber}>half the braking</Text></Appear></At>
      <At x={CX} y={1070}><Appear at={tThird - 0.5} from="slam"><Chip color={C.amber} size={56}>under ⅓ of the speed gone</Chip></Appear></At>
      <Sfx name="pack/processing" at={0.2} volume={0.2} dur={1.2} />
      <Sfx name="pack/ding" at={tThird - 0.4} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- payoff: 43
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t43 = at.word("43", 1, 1.0), tDial = at.word("dial", 1, 2.6);
  return (
    <>
      <Punch at={t43}><At x={CX} y={520}><Appear at={0.05} from="pop">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Icon name="Gauge" size={180} color={C.coral} />
          <Counter from={60} to={43} t0={0.1} t1={t43} size={190} color={C.amber} suffix=" km/h" />
        </div>
      </Appear></At></Punch>
      <At x={CX} y={900}><Appear at={tDial - 0.3} from="up">
        <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
          <Text size={60} color={C.mint}>50 → 0</Text><Text size={60} color={C.coral}>60 → 43</Text>
        </div>
      </Appear></At>
      <Sfx name="pack/thud-heavy" at={t43} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tTen = at.word("10", 2, 2.0);
  return (
    <>
      <At x={CX} y={560}><Appear at={0.1} from="up"><Text size={90} color={C.ink}>+10 on the dial</Text></Appear></At>
      <At x={CX} y={760}><Appear at={tTen - 0.4} from="pop"><Text size={90} color={C.amber}>≠ hit at 10</Text></Appear></At>
      <Sfx name="pack/pop" at={tTen - 0.3} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="react"><ReactBody /></Span>
    <Span from="brake"><BrakeBody /></Span>
    <Span from="total"><TotalBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="spent"><SpentBody /></Span>
    <Span from="slowstart"><SlowstartBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
