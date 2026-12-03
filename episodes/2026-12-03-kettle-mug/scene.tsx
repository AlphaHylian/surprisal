// "Full kettle or one mug? One costs 7x more": energy = litres x 4.18 kJ x 80 degrees.
// versus hook -> every drop costs the same -> 4.18 kJ/L/degree, 80 degrees -> mug 84 kJ, 28 s -> full 569 kJ, 3:10, ~7x
// -> re-hook (only pennies?) -> 4 mugs a day, 1.45 L wasted each -> 197 kWh, 52 pounds a year -> payoff: boil the mug -> CTA subscribe
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A kettle drawn with its water level: fill 0..1 of 1.7 L. */
const Kettle: React.FC<{ fill: number; w?: number; steam?: boolean; color?: string }> = ({ fill, w = 320, steam = false, color = C.ink }) => {
  const t = useT();
  const h = w * 1.1;
  return (
    <div style={{ position: "relative", width: w * 1.45, height: h * 1.25 }}>
      {/* handle */}
      <div style={{ position: "absolute", right: 0, top: h * 0.22, width: w * 0.42, height: h * 0.6, border: `${w * 0.05}px solid ${color}`,
        borderLeft: "none", borderRadius: `0 ${w * 0.2}px ${w * 0.2}px 0` }} />
      {/* spout */}
      <div style={{ position: "absolute", left: 0, top: h * 0.3, width: w * 0.3, height: w * 0.1, background: color, transform: "rotate(-30deg)",
        transformOrigin: "right center", borderRadius: 8 }} />
      {/* body */}
      <div style={{ position: "absolute", left: w * 0.2, top: h * 0.2, width: w, height: h, borderRadius: `${w * 0.12}px ${w * 0.12}px ${w * 0.08}px ${w * 0.08}px`,
        border: `${w * 0.035}px solid ${color}`, background: C.panel, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.max(0, Math.min(1, fill)) * 92}%`,
          background: `linear-gradient(180deg, ${C.mint}cc, ${C.mint}66)` }} />
        {/* min line */}
        <div style={{ position: "absolute", left: w * 0.06, width: w * 0.18, bottom: "14%", height: 4, background: C.muted }} />
      </div>
      {/* lid */}
      <div style={{ position: "absolute", left: w * 0.45, top: h * 0.1, width: w * 0.5, height: h * 0.1, borderRadius: "40px 40px 0 0", background: color }} />
      {steam && [0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: -w * 0.1 + i * 26, top: h * 0.05 - ((t * 120 + i * 40) % 120), width: 22, height: 22,
          borderRadius: "50%", background: `${C.ink}55`, opacity: 1 - ((t * 120 + i * 40) % 120) / 120 }} />
      ))}
    </div>
  );
};

/** A mug with a fill level. */
const Mug: React.FC<{ w?: number; fill?: number; color?: string }> = ({ w = 200, fill = 0.85, color = C.ink }) => (
  <div style={{ position: "relative", width: w * 1.35, height: w * 1.1 }}>
    <div style={{ position: "absolute", right: 0, top: w * 0.2, width: w * 0.4, height: w * 0.55, border: `${w * 0.07}px solid ${color}`,
      borderLeft: "none", borderRadius: `0 ${w * 0.2}px ${w * 0.2}px 0` }} />
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: w * 1.1, border: `${w * 0.06}px solid ${color}`, borderTop: "none",
      borderRadius: `0 0 ${w * 0.16}px ${w * 0.16}px`, background: C.panel, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: `linear-gradient(180deg, ${C.amber}cc, ${C.amber}77)` }} />
    </div>
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={270} size={108}>{"Full kettle vs\n**1 mug**"}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.07 }]]}>
        <At x={330} y={800}><Appear at={0} from="left"><Kettle fill={1} w={280} steam /></Appear></At>
        <At x={820} y={840}><Appear at={0} from="right"><Mug w={190} /></Appear></At>
        <At x={CX} y={1100}><Appear at={0.4} from="pop"><Chip color={C.coral} size={56}>one costs 7×</Chip></Appear></At>
      </Camera>
      <Sfx name="pack/pop-bubble" at={0.2} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- every drop costs the same
const RuleoutBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tDrop = at.word("drop", 1, 1.6), tNever = at.word("never", 1, 3.4);
  return (
    <>
      <Headline>Every drop costs</Headline>
      <At x={CX} y={590}><Kettle fill={1} w={300} /></At>
      {[0, 1, 2, 3, 4].map((i) => (
        <At key={i} x={260 + i * 140} y={920 - Math.max(0, tween(t, tDrop + i * 0.12, tDrop + i * 0.12 + 0.3, 30, 0))}>
          <Appear at={tDrop - 0.2 + i * 0.12} from="drop"><Icon name="Droplet" size={90} color={i < 1 ? C.amber : C.coral} /></Appear>
        </At>
      ))}
      <At x={CX} y={1080}><Appear at={tNever - 0.2} from="up"><Text size={52} color={C.coral}>even the ones you never pour</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 4.18 kJ per litre per degree
const ContextBody: React.FC = () => {
  const at = useAt();
  const tK = at.word("4.18", 1, 1.0), t80 = at.word("80", 1, 3.6);
  return (
    <>
      <Headline>The cost of heat</Headline>
      <At x={CX} y={520}><Appear at={tK - 0.3} from="slam"><Text size={120} color={C.amber} glow>4.18 kJ</Text></Appear></At>
      <At x={CX} y={660}><Appear at={tK} from="up"><Text size={52} color={C.muted}>per litre, per degree</Text></Appear></At>
      <At x={CX} y={920}><Appear at={t80 - 1.0} from="up">
        <div style={{ display: "flex", gap: 40, alignItems: "center", whiteSpace: "nowrap" }}>
          <Icon name="Thermometer" size={140} color={C.coral} />
          <Text size={70} font={F.mono} color={C.ink}>20° → 100°</Text>
        </div>
      </Appear></At>
      <At x={CX} y={1090}><Appear at={t80 - 0.2} from="pop"><Chip color={C.mint} size={56}>80 degrees</Chip></Appear></At>
      <Sfx name="pack/ding" at={t80} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- one mug
const MugBody: React.FC = () => {
  const at = useAt();
  const t84 = at.word("84", 1, 2.0), t28 = at.word("28", 1, 4.4);
  return (
    <>
      <Headline>One mug: 250 ml</Headline>
      <At x={CX} y={560}><Mug w={220} /></At>
      <At x={CX} y={860}><Appear at={t84 - 0.4} from="pop"><Counter from={0} to={84} t0={t84 - 0.4} t1={t84} size={110} color={C.ink} suffix=" kJ" /></Appear></At>
      <At x={CX} y={1060}><Appear at={t28 - 0.3} from="slam">
        <div style={{ display: "flex", gap: 24, alignItems: "center", whiteSpace: "nowrap" }}>
          <Icon name="Timer" size={90} color={C.mint} /><Text size={96} color={C.mint}>28 s</Text>
        </div>
      </Appear></At>
      <Sfx name="pack/ding-short" at={t28} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- full kettle
const FullBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t569 = at.word("569", 1, 2.2), tMin = at.word("minutes", 1, 3.4), t7 = at.word("7", 1, 5.6);
  const fill = tween(t, 0.1, 1.4, 0.15, 1);
  return (
    <>
      <Headline>Full kettle: 1.7 L</Headline>
      <>
        <At x={300} y={640}><Kettle fill={fill} w={230} steam={t > tMin} /></At>
        <At x={760} y={560}><Appear at={t569 - 0.4} from="pop"><Counter from={84} to={569} t0={t569 - 0.4} t1={t569 + 0.1} size={96} color={C.ink} suffix=" kJ" /></Appear></At>
        <At x={760} y={720}><Appear at={tMin - 0.5} from="up">
          <div style={{ display: "flex", gap: 16, alignItems: "center", whiteSpace: "nowrap" }}>
            <Icon name="Timer" size={70} color={C.coral} /><Text size={76} color={C.coral}>3:10</Text>
          </div>
        </Appear></At>
        <Punch at={t7}><At x={CX} y={1000}><Appear at={t7 - 0.3} from="slam"><Text size={150} color={C.amber} glow>6.8×</Text></Appear></At></Punch>
      </>
      <Sfx name="pack/clock-fast" at={tMin - 0.3} volume={0.2} dur={1.2} />
      <Sfx name="pack/hit-low" at={t7} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const t = useT();
  const rot = Math.sin(t * 6) * 8;
  return (
    <>
      <At x={CX} y={620} rotate={rot}><Icon name="Coins" size={240} color={C.amber} /></At>
      <At x={CX} y={920}><Appear at={0.1} from="pop"><Text size={84} color={C.ink}>only pennies?</Text></Appear></At>
      <Sfx name="pack/cash-ting" at={0.15} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- four mugs a day, 1.45 L wasted
const YearBody: React.FC = () => {
  const at = useAt();
  const tFour = at.word("Four", 1, 0.3), tL = at.word("1.45", 1, 3.0);
  return (
    <>
      <Headline>Four mugs a day</Headline>
      {[0, 1, 2, 3].map((i) => (
        <At key={i} x={210 + i * 220} y={540}><Appear at={tFour - 0.2 + i * 0.2} from="drop"><Mug w={130} /></Appear></At>
      ))}
      <At x={CX} y={880}><Appear at={tL - 0.4} from="slam"><Text size={120} color={C.coral} glow>+1.45 L</Text></Appear></At>
      <At x={CX} y={1040}><Appear at={tL} from="up"><Text size={52} color={C.muted}>heated, never drunk</Text></Appear></At>
      {[0, 1, 2, 3].map((i) => <Sfx key={i} name="pack/pop" at={tFour + i * 0.2} volume={0.25} />)}
    </>
  );
};

// ---------------------------------------------------------------- 197 kWh, 52 pounds
const CostBody: React.FC = () => {
  const at = useAt();
  const tK = at.word("197", 1, 1.6), tP = at.word("52", 1, 4.4), tCool = at.word("cools", 1, 6.0);
  return (
    <>
      <Headline>Over a year</Headline>
      <At x={CX} y={520}><Appear at={tK - 0.4} from="pop"><Counter from={0} to={197} t0={tK - 0.4} t1={tK + 0.1} size={110} color={C.ink} suffix=" kWh" /></Appear></At>
      <At x={CX} y={650}><Appear at={tK + 0.6} from="up"><Text size={46} color={C.muted}>UK cap: 26.32p a unit</Text></Appear></At>
      <Punch at={tP}><At x={CX} y={860}><Appear at={tP - 0.3} from="slam"><Text size={170} color={C.amber} glow>£52</Text></Appear></At></Punch>
      <At x={CX} y={1060}><Appear at={tCool - 0.3} from="up">
        <div style={{ display: "flex", gap: 20, alignItems: "center", whiteSpace: "nowrap" }}>
          <Icon name="Snowflake" size={70} color={C.mint} /><Text size={54} color={C.mint}>just cools back down</Text>
        </div>
      </Appear></At>
      <Sfx name="pack/cash-register" at={tP} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tPour = at.word("pour", 1, 1.2), tTea = at.word("Tea", 1, 4.6);
  const fill = tween(t, tPour, tPour + 0.8, 0, 0.2);
  return (
    <>
      <Headline>Boil the mug, not the kettle</Headline>
      <At x={330} y={640}><Kettle fill={fill} w={240} steam={t > tTea - 0.5} /></At>
      <At x={820} y={660}><Mug w={170} fill={tween(t, tPour, tPour + 0.8, 0.85, 0)} /></At>
      <Punch at={tTea}><At x={CX} y={1040}><Appear at={tTea - 0.3} from="slam">
        <div style={{ display: "flex", gap: 30, alignItems: "baseline", whiteSpace: "nowrap" }}>
          <Text size={110} color={C.mint} glow>28 s</Text><Text size={64} color={C.muted}>not 3 min</Text>
        </div>
      </Appear></At></Punch>
      <Sfx name="pack/pop-bubble" at={tPour} volume={0.3} />
      <Sfx name="pack/correct" at={tTea} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => (
  <>
    <At x={330} y={700}><Kettle fill={1} w={240} /></At>
    <At x={800} y={740}><Mug w={160} /></At>
    <At x={CX} y={1060}><Appear at={0.3} from="pop"><Text size={58} color={C.muted}>filled it to the top?</Text></Appear></At>
  </>
);

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="mug"><MugBody /></Span>
    <Span from="full"><FullBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="year"><YearBody /></Span>
    <Span from="cost"><CostBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
