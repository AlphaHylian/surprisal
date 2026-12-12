// "Fold paper 42 times and it reaches the Moon"
// claim hook -> rule out: no giant paper, each fold doubles -> 0.1 mm sheet -> 7 folds 128 layers ~1 cm
// -> 10 folds 10 cm, 20 folds 105 m -> 30 folds 107 km, edge of space -> 42 folds 440,000 km, past the Moon
// -> re-hook: why does your sheet jam at 7 or 8? -> the bend eats paper -> Gallivan 2002, 12 folds, 1,200 m
// -> 42 folds need a strip over 100,000 light-years -> comment: how many folds to the Sun?
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

const Sheet: React.FC<{ w?: number; h?: number; rot?: number }> = ({ w = 300, h = 400, rot = -6 }) => (
  <div style={{ width: w, height: h, background: C.ink, borderRadius: 8, transform: `rotate(${rot}deg)`, boxShadow: "0 12px 40px #0009",
    backgroundImage: `repeating-linear-gradient(180deg, transparent 0 38px, ${C.muted}55 38px 41px)` }} />
);

const Folds: React.FC<{ n: number; t0: number; t1: number; from?: number }> = ({ n, t0, t1, from = 0 }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
    <Counter from={from} to={n} t0={t0} t1={t1} size={120} color={C.amber} />
    <Text size={60} color={C.ink}>folds</Text>
  </div>
);

/** A step: fold count at top, thickness below, a landmark icon in the middle. */
const Step: React.FC<{ n: number; from: number; value: React.ReactNode; icon: string; iconColor?: string; tN: number; tV: number; vAt?: number }> = ({ n, from, value, icon, iconColor = C.mint, tN, tV, vAt }) => (
  <>
    <At x={CX} y={380}><Appear at={0} from="pop"><Folds n={n} from={from} t0={0} t1={Math.max(0.3, tN)} /></Appear></At>
    <Punch at={tV}><At x={CX} y={700}><Appear at={Math.max(0.05, tV - 0.6)} from="drop"><Icon name={icon} size={260} color={iconColor} glow /></Appear></At></Punch>
    <At x={CX} y={1010}><Appear at={vAt ?? Math.max(0.05, tV - 0.2)} from="up">{value}</Appear></At>
  </>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tMoon = at.word("Moon", 1, 2.0);
  return (
    <>
      <Riser to={tMoon} volume={0.45} />
      <HookText y={260} size={92}>{"42 folds =\n**the Moon**"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.06 }]]}>
        <At x={330} y={820}><Appear at={0} from="pop"><Sheet w={250} h={330} /></Appear></At>
        <At x={760} y={700}><Appear at={0} from="pop"><Icon name="Moon" size={260} color={C.amber} glow /></Appear></At>
        <At x={540} y={1080}><Appear at={0.1} from="fade"><Text size={50} color={C.muted} font={F.mono}>0.1 mm × 2⁴²</Text></Appear></At>
      </Camera>
      <Sfx name="pack/ding" at={tMoon} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTrick = at.word("trick", 1, 1.2), tDoubles = at.word("doubles", 1, 3.0);
  const fold = tween(t, tDoubles - 0.3, tDoubles + 0.5, 0, 1);
  return (
    <>
      <Headline>No trick</Headline>
      <At x={CX} y={500}><Appear at={0.05} from="left"><Chip color={C.panel} text={C.ink} size={60}>giant paper</Chip></Appear></At>
      <At x={CX} y={500}><Appear at={tTrick - 0.4} from="slam"><div style={{ width: 460, height: 12, background: C.coral, borderRadius: 6, transform: "rotate(-4deg)" }} /></Appear></At>
      <At x={CX} y={830}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
          <div style={{ width: 420, height: 34, background: C.ink, borderRadius: 4 }} />
          <div style={{ width: 420, height: 34, background: C.mint, borderRadius: 4, opacity: fold, transform: `translateY(${(1 - fold) * -40}px)` }} />
        </div>
      </At>
      <Punch at={tDoubles + 0.4}><At x={CX} y={1060}><Appear at={tDoubles} from="pop"><Chip color={C.amber} size={64}>× 2 every fold</Chip></Appear></At></Punch>
      <Sfx name="pack/paper-slide" at={tDoubles - 0.2} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- 0.1 mm
const ContextBody: React.FC = () => {
  const at = useAt();
  const tTenth = at.word("tenth", 1, 1.0);
  return (
    <>
      <Headline>Your sheet</Headline>
      <At x={CX} y={680}><Appear at={0} from="pop"><Sheet w={330} h={440} rot={0} /></Appear></At>
      <Punch at={tTenth}><At x={CX} y={1040}><Appear at={tTenth - 0.3} from="slam"><Text size={110} font={F.mono} color={C.amber} glow>0.1 mm</Text></Appear></At></Punch>
      <Sfx name="pack/ding-short" at={tTenth} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 7 folds, 128 layers
const SevenBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t128 = at.word("128", 1, 1.6), tNote = at.word("notebook", 1, 4.0);
  const layers = Math.round(tween(t, 0.2, t128, 1, 128));
  return (
    <>
      <At x={CX} y={360}><Appear at={0} from="pop"><Folds n={7} t0={0} t1={t128 - 0.2} /></Appear></At>
      <At x={CX} y={720}>
        <div style={{ display: "flex", flexDirection: "column-reverse", width: 520, height: 400, justifyContent: "flex-start" }}>
          {Array.from({ length: layers }, (_, i) => <div key={i} style={{ width: 520, height: 3.1, background: i % 2 ? C.ink : "#D9D4C7" }} />)}
        </div>
      </At>
      <At x={CX} y={1010}><Appear at={t128 - 0.3} from="up"><Text size={72} font={F.bold} color={C.ink}>{`${layers} layers`}</Text></Appear></At>
      <At x={CX} y={1110}><Appear at={tNote - 0.4} from="pop"><Chip color={C.mint} size={50}>≈ 1 cm, a notebook</Chip></Appear></At>
      <Sfx name="pack/counting-digital" at={0.2} volume={0.18} dur={Math.max(0.4, t128 - 0.3)} />
      <Sfx name="pack/ding" at={t128} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 10, 20 folds
const TwentyBody: React.FC = () => {
  const at = useAt();
  const t20 = at.word("20", 1, 2.0), t105 = at.word("105", 1, 3.0);
  return (
    <>
      <At x={CX} y={380}><Appear at={0} from="pop"><Folds n={20} from={10} t0={t20 - 0.4} t1={t20 + 0.2} /></Appear></At>
      <At x={CX} y={560}><Appear at={0.2} out={t20 - 0.3} from="up"><Text size={72} font={F.mono} color={C.ink}>10 cm</Text></Appear></At>
      <At x={CX} y={760}><Appear at={0.3} out={t105 - 0.6} from="pop"><Icon name="Ruler" size={260} color={C.ink} /></Appear></At>
      <Punch at={t105}><At x={CX} y={760}><Appear at={t105 - 0.5} from="drop"><Icon name="Building2" size={300} color={C.mint} glow /></Appear></At></Punch>
      <At x={CX} y={1050}><Appear at={t105 - 0.2} from="up"><Text size={100} font={F.mono} color={C.amber} glow>105 m</Text></Appear></At>
      <Sfx name="pack/whoosh-short" at={t20 - 0.3} volume={0.3} />
      <Sfx name="pack/ding" at={t105} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 30 folds, space
const ThirtyBody: React.FC = () => {
  const at = useAt();
  const t107 = at.word("107", 1, 1.0), tSpace = at.word("space", 1, 3.0);
  return (
    <>
      <Step n={30} from={20} tN={0.6} tV={t107} icon="Rocket" iconColor={C.mint}
        value={<Text size={100} font={F.mono} color={C.amber} glow>107 km</Text>} />
      <At x={CX} y={1120}><Appear at={tSpace - 0.3} from="pop"><Chip color={C.mint} size={48}>edge of space: 100 km</Chip></Appear></At>
      <Sfx name="pack/whoosh-short" at={t107 - 0.5} volume={0.3} />
      <Sfx name="pack/ding-short" at={tSpace} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 42 folds, the Moon
const MoonBody: React.FC = () => {
  const at = useAt();
  const t440 = at.word("440,000", 1, 1.2), tMoon = at.word("Moon", 1, 3.0);
  return (
    <>
      <Step n={42} from={30} tN={0.6} tV={tMoon} vAt={0.15} icon="Moon" iconColor={C.amber}
        value={<Counter from={107} to={440000} t0={0.3} t1={t440 + 0.4} size={96} color={C.amber} suffix=" km" />} />
      <Sfx name="pack/counting-digital" at={0.3} volume={0.18} dur={Math.max(0.4, t440)} />
      <Sfx name="pack/boom-short" at={tMoon} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tJam = at.word("jam", 1, 1.0), t8 = at.word("8", 1, 2.2);
  return (
    <>
      <Headline>So why does yours stop?</Headline>
      <Shake at={tJam}><At x={CX} y={720}><Appear at={0} from="pop"><Sheet w={300} h={300} rot={8} /></Appear></At></Shake>
      <Punch at={t8}><At x={CX} y={1060}><Appear at={t8 - 0.4} from="slam"><Text size={110} color={C.coral} font={F.bold}>7 or 8?</Text></Appear></At></Punch>
      <Sfx name="pack/wrong" at={tJam} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- the bend eats paper
const BendBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tWraps = at.word("wraps", 1, 1.0), tEats = at.word("eats", 1, 3.4), tMore = at.word("More", 1, 4.6);
  const shown = Math.round(tween(t, tWraps, tMore + 0.8, 1, 8));
  return (
    <>
      <Headline>The bend eats paper</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tEats, { zoom: 1 }], [tEats + 0.7, { zoom: 1.5, x: 780, y: 720 }]]}>
        {Array.from({ length: shown }, (_, i) => {
          const r = 40 + i * 26;
          const col = i === shown - 1 && t > tEats ? C.amber : i % 2 ? C.ink : "#D9D4C7";
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: 140, top: 720 - r - 6, width: 640, height: 12, background: col }} />
              <div style={{ position: "absolute", left: 140, top: 720 + r - 6, width: 640, height: 12, background: col }} />
              <div style={{ position: "absolute", left: 780 - r, top: 720 - r - 6, width: 2 * r + 12, height: 2 * r + 12, borderRadius: "50%",
                border: `12px solid ${col}`, clipPath: "inset(0 0 0 50%)", boxSizing: "border-box" }} />
            </React.Fragment>
          );
        })}
      </Camera>
      <At x={CX} y={1110}><Appear at={tEats - 0.2} from="pop"><Chip color={C.amber} size={52}>outer layers need more length</Chip></Appear></At>
      <Sfx name="pack/paper-slide" at={tWraps} volume={0.3} />
      <Sfx name="pack/ding-short" at={tEats} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- Gallivan
const GallivanBody: React.FC = () => {
  const at = useAt();
  const t12 = at.word("12", 1, 4.0), t1200 = at.word("1,200", 1, 6.0);
  return (
    <>
      <At x={CX} y={330}><Appear at={0.05} from="pop"><Text size={64} color={C.ink} font={F.bold}>Britney Gallivan, 2002</Text></Appear></At>
      <At x={CX} y={460}><Appear at={0.4} from="up"><Text size={44} color={C.muted} font={F.mono}>L = πt/6 · (2ⁿ+4)(2ⁿ−1)</Text></Appear></At>
      <Punch at={t12}><At x={CX} y={700}><Appear at={0.5} from="drop"><Icon name="Scroll" size={260} color={C.mint} glow /></Appear></At></Punch>
      <At x={CX} y={920}><Appear at={t12 - 0.1} from="pop"><Chip color={C.mint} size={60}>12 folds</Chip></Appear></At>
      <Punch at={t1200}><At x={CX} y={1080}><Appear at={t1200 - 0.4} from="slam"><Text size={88} font={F.mono} color={C.amber} glow>1,200 m strip</Text></Appear></At></Punch>
      <Sfx name="pack/notify-idea" at={0.3} volume={0.25} />
      <Sfx name="pack/ding" at={t1200} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tYears = at.word("light-years", 1, 3.4), tMilky = at.word("Milky", 1, 5.0);
  return (
    <>
      <At x={CX} y={330}><Appear at={0.05} from="pop"><Text size={64} color={C.ink} font={F.bold}>42 folds of your sheet</Text></Appear></At>
      <Camera keys={[[0, { zoom: 1.2 }], [at.dur, { zoom: 0.9 }]]}>
        <At x={CX} y={680}><Appear at={0.2} from="pop"><Icon name="Orbit" size={320} color={C.mint} glow /></Appear></At>
      </Camera>
      <Punch at={tYears}><At x={CX} y={980}><Appear at={tYears - 0.5} from="slam"><Text size={78} font={F.mono} color={C.amber} glow>100,000+ light-years</Text></Appear></At></Punch>
      <At x={CX} y={1100}><Appear at={tMilky} from="up"><Chip color={C.mint} size={48}>wider than the Milky Way</Chip></Appear></At>
      <Sfx name="pack/whoosh-short" at={tYears - 0.5} volume={0.3} />
      <Sfx name="pack/boom-short" at={tMilky} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tSun = at.word("Sun", 1, 1.4);
  return (
    <>
      <At x={CX} y={650}><Appear at={0} from="pop"><Icon name="Sun" size={300} color={C.amber} glow /></Appear></At>
      <At x={CX} y={980}><Appear at={tSun} from="up"><Text size={80} font={F.bold} color={C.ink}>? folds</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="seven"><SevenBody /></Span>
    <Span from="twenty"><TwentyBody /></Span>
    <Span from="thirty"><ThirtyBody /></Span>
    <Span from="moon"><MoonBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="bend"><BendBody /></Span>
    <Span from="gallivan"><GallivanBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
