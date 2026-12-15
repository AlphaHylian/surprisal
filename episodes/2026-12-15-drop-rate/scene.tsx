// "A 1% drop rate doesn't mean 100 tries"
// claim hook (1% drop, 100 tries, 37% get nothing) -> rule out: 1 in 100 isn't a promise, every try starts fresh
// -> count the misses -> 1 try 99% -> 2 tries 98% -> 100 tries 37% -> re-hook: when can you stop worrying?
// -> 69 / 230 / 459 -> average 100 because 1 in 20 past 300 -> payoff: 63% at 100 -> CTA: 1-in-20, 9 in 10 sure? (45)
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
// the try at which each of 100 players gets the drop (quantiles of the geometric distribution, as in verify.py)
const NEED = Array.from({ length: 100 }, (_, i) => Math.ceil(Math.log(1 - (i + 0.5) / 100) / Math.log(0.99)));
// scatter them over the grid with a fixed shuffle
const ORDER = (() => { const a = Array.from({ length: 100 }, (_, i) => i); let s = 7; for (let i = 99; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();

/** 10x10 players: mint once they have the drop by try `tries`, coral otherwise. */
const Players: React.FC<{ tries: number; cell?: number; dim?: boolean }> = ({ tries, cell = 62, dim }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(10, ${cell}px)`, gap: cell * 0.22 }}>
    {ORDER.map((k, i) => {
      const got = NEED[k] <= tries;
      return <div key={i} style={{ width: cell, height: cell, borderRadius: cell / 2, background: got ? C.mint : C.coral,
        opacity: dim && got ? 0.35 : 1, boxShadow: got ? `0 0 14px ${C.mint}66` : "none" }} />;
    })}
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tNothing = at.word("nothing", 1, 2.2);
  return (
    <>
      <Riser to={tNothing} volume={0.45} />
      <HookText y={260} size={92}>{"1% drop, 100 tries:\n**37%** get nothing"}</HookText>
      <At x={CX} y={760}><Players tries={100} cell={56} /></At>
      <Punch at={tNothing}><At x={CX} y={1120}><Text size={52} color={C.coral}>● still empty after 100 tries</Text></At></Punch>
      <Sfx name="pack/wrong" at={tNothing} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tPromise = at.word("promise", 1, 1.2), tNot = at.word("not", 1, 3.6), tScratch = at.word("scratch", 1, 5.6);
  return (
    <>
      <Headline>1 in 100 = 1 in 100 tries?</Headline>
      <At x={CX} y={560}><Appear at={tPromise - 0.4} from="pop"><Chip color={C.mint} size={60}>100 tries → 1 drop</Chip></Appear></At>
      <At x={CX} y={560}><Appear at={tNot - 0.1} from="slam"><div style={{ width: 640, height: 10, background: C.coral, transform: "rotate(-8deg)", borderRadius: 5 }} /></Appear></At>
      <At x={CX} y={860}><Appear at={tScratch - 1.2} from="up"><Icon name="RotateCcw" size={190} color={C.amber} glow /></Appear></At>
      <At x={CX} y={1080}><Appear at={tScratch - 0.6} from="up"><Text size={54} color={C.ink}>every try starts fresh</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- count the misses
const ContextBody: React.FC = () => {
  const at = useAt();
  const tFlip = at.word("Flip", 1, 2.4), tMiss = at.word("miss", 1, 4.4);
  return (
    <>
      <Headline>Count the misses</Headline>
      <At x={CX} y={620}><Appear at={0.1} from="pop"><Text size={120} color={C.mint}>hit: 1%</Text></Appear></At>
      <At x={CX} y={620}><Appear at={tFlip - 0.1} from="fade"><div style={{ width: 600, height: 170, background: C.bg }} /></Appear></At>
      <At x={CX} y={620}><Appear at={tFlip} from="drop"><Text size={120} color={C.coral}>miss: 99%</Text></Appear></At>
      <At x={CX} y={900}><Appear at={tMiss - 0.3} from="up"><Icon name="Repeat" size={150} color={C.ink} /></Appear></At>
      <Sfx name="pack/swoosh-clean" at={tFlip} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- one try
const OneBody: React.FC = () => {
  const at = useAt();
  const t99 = at.word("99", 1, 1.4);
  return (
    <>
      <Headline>Try 1</Headline>
      <At x={CX} y={700}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 58px)", gap: 12 }}>
          {Array.from({ length: 100 }, (_, i) => <div key={i} style={{ width: 58, height: 58, borderRadius: 10, background: i === 37 ? C.amber : C.dim, border: `2px solid ${i === 37 ? C.amber : C.muted}66` }} />)}
        </div>
      </At>
      <At x={CX} y={1100}><Appear at={t99 - 0.2} from="up"><Text size={60} color={C.coral}>99 of 100 squares miss</Text></Appear></At>
      <Sfx name="pack/menu-select" at={0.3} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- two tries
const TwoBody: React.FC = () => {
  const at = useAt();
  const tBoth = at.word("both", 1, 1.6), tOf = at.word("99%", 2, 3.0), t98 = at.word("98%", 1, 4.4);
  return (
    <>
      <Headline>Try 2</Headline>
      <At x={CX} y={520}><Appear at={tBoth - 0.3} from="pop"><Text size={64} color={C.ink}>miss <span style={{ color: C.coral }}>and</span> miss</Text></Appear></At>
      <At x={CX} y={720}><Appear at={tOf - 0.8} from="left"><Text size={90} color={C.ink} font={F.mono}>99% × 99%</Text></Appear></At>
      <At x={CX} y={930}><Appear at={t98 - 0.4} from="up"><Counter from={99} to={98} t0={t98 - 0.3} t1={t98 + 0.3} suffix="%" size={170} color={C.coral} /></Appear></At>
      <At x={CX} y={1090}><Appear at={t98} from="fade"><Text size={46} color={C.muted}>still empty-handed</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 100 tries
const HundredBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tMul = at.word("Multiply", 1, 0.9), t37 = at.word("37%", 1, 4.4), tThird = at.word("third", 1, 6.4);
  const tries = Math.round(tween(t, tMul, t37, 2, 100));
  return (
    <>
      <Headline>Try {tries}</Headline>
      <Camera keys={[[0, { zoom: 1 }], [t37, { zoom: 1 }], [t37 + 0.6, { zoom: 1.06, x: 540, y: 700 }], [at.dur, { zoom: 1.08, x: 540, y: 700 }]]}>
        <At x={CX} y={660}><Players tries={tries} cell={52} /></At>
      </Camera>
      <At x={CX} y={1080}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Text size={56} color={C.muted}>still empty:</Text>
          <Counter from={98} to={37} t0={tMul} t1={t37} suffix="%" size={110} color={t > t37 - 0.1 ? C.amber : C.coral} />
        </div>
      </At>
      <At x={CX} y={400}><Appear at={tThird - 0.4} from="slam"><Chip color={C.coral} text={C.ink} size={52}>more than 1 in 3</Chip></Appear></At>
      <Sfx name="pack/ding" at={t37} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tStop = at.word("stop", 1, 1.4);
  return (
    <>
      <Headline>When can you stop worrying?</Headline>
      <At x={CX} y={680}><Icon name="Hourglass" size={260} color={C.amber} glow /></At>
      <At x={CX} y={1000}><Appear at={tStop - 0.3} from="pop"><Text size={140} color={C.amber} glow>?</Text></Appear></At>
      <Sfx name="pack/suspense-sting" at={tStop} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- 69 / 230 / 459
const MarksBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t69 = at.word("69", 1, 1.6), t230 = at.word("230", 1, 4.6), t459 = at.word("459", 1, 7.6);
  const tries = t < t69 - 0.3 ? 0 : t < t230 - 0.3 ? 69 : t < t459 - 0.3 ? 230 : 459;
  const rows: [string, string, number, string][] = [["try 69", "half", t69, C.mint], ["try 230", "9 in 10", t230, C.mint], ["try 459", "99 in 100", t459, C.amber]];
  return (
    <>
      <Headline>How many tries?</Headline>
      <At x={CX} y={560}><Players tries={tries} cell={44} /></At>
      {rows.map(([a, b, tt, col], i) => (
        <At key={a} x={CX} y={900 + i * 95}><Appear at={tt - 0.3} from="left">
          <div style={{ display: "flex", gap: 30, alignItems: "baseline" }}>
            <Text size={64} color={col} style={{ width: 300, textAlign: "right" }}>{a}</Text>
            <Text size={54} color={C.ink} style={{ width: 330, textAlign: "left" }}>{b}</Text>
          </div>
        </Appear></At>
      ))}
      {rows.map(([a, , tt]) => <Sfx key={a} name="pack/pop" at={tt} volume={0.3} />)}
    </>
  );
};

// ---------------------------------------------------------------- average 100, 1 in 20 past 300
const AverageBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t100 = at.word("100", 1, 1.2), t300 = at.word("300", 1, 4.2);
  // bars: share of players who need each band of 50 tries
  const bands = Array.from({ length: 12 }, (_, i) => Math.pow(0.99, i * 50) - Math.pow(0.99, (i + 1) * 50));
  const grow = tween(t, 0.1, 1.0, 0, 1);
  const x0 = 140, bw = 66, base = 980, hmax = 560;
  return (
    <>
      <Headline>Average: 100 tries</Headline>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {bands.map((v, i) => (
          <rect key={i} x={x0 + i * bw} y={base - (v / bands[0]) * hmax * grow} width={bw - 8} height={(v / bands[0]) * hmax * grow} rx={6}
            fill={i >= 6 && t > t300 - 0.3 ? C.coral : C.mint} opacity={0.9} />
        ))}
        <line x1={x0} y1={base + 4} x2={x0 + 12 * bw} y2={base + 4} stroke={C.muted} strokeWidth={4} />
        {[0, 100, 200, 300, 400, 500, 600].map((v) => (
          <text key={v} x={x0 + (v / 50) * bw} y={base + 56} fill={C.muted} fontFamily="Space Grotesk Bold" fontSize={40} textAnchor="middle">{v}</text>
        ))}
        {t > t100 - 0.3 && <line x1={x0 + 2 * bw} y1={base} x2={x0 + 2 * bw} y2={400} stroke={C.amber} strokeWidth={8} strokeDasharray="20 14" />}
      </svg>
      <At x={x0 + 2 * bw + 130} y={420}><Appear at={t100 - 0.3} from="pop"><Text size={50} color={C.amber}>average</Text></Appear></At>
      <At x={760} y={700}><Appear at={t300 - 0.3} from="up"><Chip color={C.coral} text={C.ink} size={48}>1 in 20: past 300</Chip></Appear></At>
      <At x={CX} y={1110}><Text size={44} color={C.muted}>tries needed</Text></At>
      <Sfx name="pack/whoosh-fast" at={0.1} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t63 = at.word("63%", 1, 2.6), tRemember = at.word("remembers", 1, 4.6);
  return (
    <>
      <Headline color={C.amber}>1% ≠ 100 tries</Headline>
      <At x={CX} y={640}><Players tries={100} cell={50} dim={false} /></At>
      <At x={CX} y={1000}><Appear at={t63 - 0.3} from="slam"><Text size={84} color={C.amber} glow>63% at try 100</Text></Appear></At>
      <At x={CX} y={1120}><Appear at={tRemember - 0.4} from="fade"><Text size={46} color={C.muted}>no memory of bad luck</Text></Appear></At>
      <Sfx name="pack/notify-idea" at={t63} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const t20 = at.word("20", 1, 1.2), tSure = at.word("sure", 1, 3.4);
  return (
    <>
      <At x={CX} y={480}><Appear at={t20 - 0.4} from="pop"><Chip color={C.mint} size={70}>1 in 20 drop</Chip></Appear></At>
      <At x={CX} y={720}><Appear at={tSure - 1.0} from="up"><Text size={80} color={C.ink}>9 in 10 sure after</Text></Appear></At>
      <Shake at={tSure}><At x={CX} y={900}><Appear at={tSure - 0.3} from="slam"><Text size={150} color={C.amber} glow>? tries</Text></Appear></At></Shake>
      <Sfx name="pack/hmm" at={tSure} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="one"><OneBody /></Span>
    <Span from="two"><TwoBody /></Span>
    <Span from="hundred"><HundredBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="marks"><MarksBody /></Span>
    <Span from="average"><AverageBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
