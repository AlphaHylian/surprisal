// "Group photo of 15? One shot is a coin flip": eyes shut 1/24 of the time, (23/24)^15 = 53%, 5 shots -> 98%.
// versus hook -> looks fine, then zoom -> 10 blinks a minute, 1/4 s -> 1 in 24 -> 96% -> all 15: 96%^15
// -> 53%, coin flip (30 people 28%) -> 5 shots: 47%^5 = 2% -> rule: people / 3 (bad light / 2) -> 98% -> CTA subscribe
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, Emoji, F, Headline, HookText, Icon, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A simple face; `shut` draws closed eyes (lines) instead of open ones. */
const Face: React.FC<{ size?: number; shut?: boolean; color?: string; ring?: string }> = ({ size = 120, shut = false, color = "#F2C9A0", ring }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible" }}>
    <circle r={44} fill={color} stroke={ring ?? "none"} strokeWidth={ring ? 7 : 0} />
    {shut ? (
      <>
        <path d="M -24 -6 Q -15 2 -6 -6" stroke={C.bg} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 6 -6 Q 15 2 24 -6" stroke={C.bg} strokeWidth={5} fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx={-15} cy={-6} r={6.5} fill={C.bg} />
        <circle cx={15} cy={-6} r={6.5} fill={C.bg} />
      </>
    )}
    <path d="M -16 16 Q 0 28 16 16" stroke={C.bg} strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);

const TONES = ["#F2C9A0", "#C98E5E", "#E8B48A", "#8D5A3B", "#F5D3B5"];

/** 15 people in 3 rows of 5 inside a photo frame. `shut` lists who has eyes shut; `checks` how many have a mint ring. */
const Group: React.FC<{ x?: number; y?: number; scale?: number; shut?: number[]; checks?: number; frame?: string }> =
  ({ x = CX, y = 700, scale = 1, shut = [], checks = 0, frame = C.ink }) => {
    const W = 780 * scale, H = 560 * scale, f = 130 * scale;
    return (
      <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, borderRadius: 24 * scale,
        border: `${Math.max(4, 10 * scale)}px solid ${frame}`, background: C.panel, boxShadow: "0 20px 50px #0009" }}>
        {Array.from({ length: 15 }, (_, i) => {
          const r = Math.floor(i / 5), c = i % 5;
          return (
            <div key={i} style={{ position: "absolute", left: W / 2 + (c - 2) * 150 * scale - f / 2 + (r === 1 ? 0 : 0), top: H / 2 + (r - 1) * 165 * scale - f / 2 }}>
              <Face size={f} shut={shut.includes(i)} color={TONES[(i * 3) % 5]} ring={i < checks ? C.mint : shut.includes(i) ? C.coral : undefined} />
            </div>
          );
        })}
      </div>
    );
  };

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={270} size={104}>{"1 shot vs\n**5 shots**"}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.06 }]]}>
        <Group y={720} shut={[8]} />
      </Camera>
      <Sfx name="pack/shutter" at={0.15} volume={0.5} />
    </>
  );
};

// ---------------------------------------------------------------- rule out: zoom in, eyes shut
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tCoin = at.word("coin", 1, 0.8), tFine = at.word("fine", 1, 2.2), tZoom = at.word("zoom", 1, 3.4), tShut = at.word("shut", 1, 5.0);
  return (
    <>
      <Headline at={tFine - 0.3}>Looks fine…</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tZoom - 0.1, { zoom: 1 }], [tZoom + 0.5, { zoom: 2.2, x: 690, y: 700 }]]}>
        <Group y={700} shut={[8]} />
      </Camera>
      <At x={CX} y={300}><Appear at={tCoin - 0.3} out={tFine - 0.4} from="slam"><Chip color={C.coral} size={60}>one is a coin flip</Chip></Appear></At>
      <At x={CX} y={1120}><Appear at={tShut - 0.2} from="slam"><Text size={68} color={C.coral}>eyes shut</Text></Appear></At>
      <Sfx name="pack/zoom-in-out" at={tZoom} volume={0.35} />
      <Sfx name="pack/wrong" at={tShut - 0.1} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- context: 10 blinks a minute, 1/4 s each
const ContextBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t10 = at.word("10", 1, 1.4), tQuarter = at.word("quarter", 1, 3.6);
  const blink = t > t10 - 0.2 && (t * 1.6) % 1 < 0.18;   // sped-up blinking once the rate is said
  return (
    <>
      <Headline>Posing, people blink</Headline>
      <At x={CX} y={640}><Face size={380} shut={blink} /></At>
      <At x={CX} y={960}><Appear at={t10 - 0.2} from="pop"><Text size={72} color={C.amber}>10 blinks a minute</Text></Appear></At>
      <At x={CX} y={1110}><Appear at={tQuarter - 0.2} from="up"><Chip color={C.mint} size={52}>¼ second each</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 2.5 s of 60 = 1 in 24
const ShutBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t25 = at.word("2.5", 1, 1.6), t24 = at.word("24", 1, 4.0);
  const fill = tween(t, 0.1, t25, 0, 1);
  const BW = 880;
  return (
    <>
      <Headline>Eyes shut, per minute</Headline>
      <At x={CX} y={520}><Text size={52} color={C.muted}>60 seconds</Text></At>
      <At x={CX} y={640}>
        <div style={{ position: "relative", width: BW, height: 110, borderRadius: 18, background: C.mint, overflow: "hidden" }}>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: (i + 0.5) * (BW / 10) - (BW / 24 / 10) / 2, top: 0, width: (BW / 24) / 10 * 3,
              height: 110, background: C.coral, opacity: tween(fill, i / 10, i / 10 + 0.1, 0, 1) }} />
          ))}
        </div>
      </At>
      <At x={CX} y={780}><Appear at={t25 - 0.2} from="pop"><Text size={72} color={C.coral}>2.5 s shut</Text></Appear></At>
      <Punch at={t24}>
        <At x={CX} y={1000}><Appear at={t24 - 0.2} from="slam"><Text size={130} color={C.amber} glow>1 in 24</Text></Appear></At>
      </Punch>
      <Sfx name="pack/ding" at={t24 - 0.1} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- one person: 96%
const OneBody: React.FC = () => {
  const at = useAt();
  const t23 = at.word("23", 1, 1.4), t96 = at.word("96%", 1, 3.2);
  return (
    <>
      <Headline>One person</Headline>
      <At x={CX} y={620}><Face size={320} ring={C.mint} /></At>
      <At x={CX} y={900}><Appear at={t23 - 0.2} from="pop"><Text size={72} color={C.ink}>23 in 24 open</Text></Appear></At>
      <At x={CX} y={1070}><Appear at={t96 - 0.3} from="slam"><Text size={120} color={C.mint} glow>96%</Text></Appear></At>
      <Sfx name="pack/correct" at={t96} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- all 15: 96% x 15
const AllBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tAll = at.word("all", 1, 1.0), tMult = at.word("Multiply", 1, 2.6), t15 = at.word("15", 2, 4.4);
  const checks = Math.floor(tween(t, tAll, t15 + 0.3, 0, 15.99));
  return (
    <>
      <Headline>All 15 at once</Headline>
      <Group y={640} checks={checks} />
      <At x={CX} y={1050}><Appear at={tMult - 0.2} from="up"><Text size={64} color={C.amber} font={F.mono}>96% × 96% × … (15 times)</Text></Appear></At>
      <Sfx name="pack/counting-digital" at={tAll} volume={0.18} dur={Math.max(0.5, t15 - tAll)} />
    </>
  );
};

// ---------------------------------------------------------------- 53%: a coin flip; 30 people 28%
const CoinBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tCoin = at.word("coin", 1, 1.6), t30 = at.word("30", 1, 3.0), t28 = at.word("28%", 1, 4.2);
  const spin = Math.cos(t * 10);
  return (
    <>
      <Headline>One shot</Headline>
      <At x={CX} y={500}><Counter from={96} to={53} t0={0} t1={0.6} size={200} color={C.amber} suffix="%" /></At>
      <At x={CX} y={760}><Appear at={tCoin - 0.3} from="pop"><div style={{ transform: `scaleX(${Math.abs(spin) * 0.8 + 0.2})` }}><Emoji char="🪙" size={200} /></div></Appear></At>
      <At x={CX} y={1050}><Appear at={t30 - 0.2} from="up">
        <div style={{ display: "flex", gap: 24, alignItems: "baseline", whiteSpace: "nowrap" }}>
          <Text size={64} color={C.ink}>30 people:</Text>
          {t >= t28 - 0.2 ? <Text size={80} color={C.coral}>28%</Text> : <Text size={80} color={C.muted}>…</Text>}
        </div>
      </Appear></At>
      <Sfx name="coin" at={tCoin - 0.2} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- five shots: 47%^5 = 2%
const FiveBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tFive = at.word("Five", 1, 1.2), t47 = at.word("47%", 1, 4.4), t2 = at.word("2%", 1, 6.0);
  const shown = Math.floor(tween(t, 0.2, tFive + 0.6, 0, 5.99));
  return (
    <>
      <Headline>So take more</Headline>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ opacity: i < shown ? 1 : 0 }}>
          <Group x={180 + (i % 3) * 360 - (i >= 3 ? -180 : 0)} y={i < 3 ? 520 : 760} scale={0.36} shut={[(i * 4 + 2) % 15]} />
          
        </div>
      ))}
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} name="pack/shutter-2" at={0.2 + ((i + 1) / 5.99) * (tFive + 0.4)} volume={0.35} />)}
      <At x={CX} y={960}><Appear at={t47 - 0.3} from="pop"><Text size={72} color={C.coral} font={F.mono}>47% × 5 times</Text></Appear></At>
      <At x={CX} y={1100}><Appear at={t2 - 0.3} from="slam"><Chip color={C.amber} size={60}>all fail: 2%</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- rule: / 3, bad light / 2
const RuleBody: React.FC = () => {
  const at = useAt();
  const t3 = at.word("3", 1, 2.0), tBad = at.word("bad", 1, 3.2), t2 = at.word("2", 1, 5.4);
  return (
    <>
      <Headline>The rule of thumb</Headline>
      <At x={CX} y={560}><Appear at={t3 - 0.3} from="slam"><Text size={110} color={C.amber}>shots = people ÷ 3</Text></Appear></At>
      <At x={360} y={860}><Appear at={tBad - 0.2} from="pop"><Icon name="CloudMoon" size={170} color={C.muted} /></Appear></At>
      <At x={660} y={860}><Appear at={t2 - 0.2} from="pop"><Text size={96} color={C.mint}>÷ 2</Text></Appear></At>
      <At x={CX} y={1060}><Appear at={tBad} from="up"><Text size={52} color={C.muted}>bad light: more blinking</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- payoff: 98%
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t98 = at.word("98%", 1, 2.4);
  return (
    <>
      <At x={CX} y={300}><Text size={64} color={C.ink}>15 people · 5 shots</Text></At>
      <Group y={640} checks={15} frame={C.mint} />
      <At x={CX} y={1060}><Appear at={t98 - 0.3} from="slam"><Text size={150} color={C.amber} glow>98%</Text></Appear></At>
      <Sfx name="pack/flash" at={0.1} volume={0.35} />
      <Sfx name="pack/win" at={t98} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tOne = at.word("one", 1, 1.4);
  return (
    <>
      <Group y={640} shut={[8]} />
      <At x={CX} y={1060}><Appear at={tOne - 0.3} from="pop"><Text size={64} color={C.coral}>trusted one shot?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="shut"><ShutBody /></Span>
    <Span from="one"><OneBody /></Span>
    <Span from="all"><AllBody /></Span>
    <Span from="coin"><CoinBody /></Span>
    <Span from="five"><FiveBody /></Span>
    <Span from="rule"><RuleBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
