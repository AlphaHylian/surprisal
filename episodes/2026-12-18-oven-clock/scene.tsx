// "Why Europe's oven clocks lost 6 minutes in 2018"
// claim hook (oven 11:54 vs real 12:00) -> rule out: clocks fine, electricity slow -> no quartz, counts power
// -> 50 swings = 1 s -> every power station spins in step, overload slows them -> 2018: grid sags to 49.996
// -> re-hook: 0.004 -> 6 min? -> 7 s a day -> 50 days: 346 s -> fix: 50.01, 20 days, April
// -> payoff: a shortage counted 50 times a second -> CTA: 49.99 for a day? (about 17 s)
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A digital clock display. */
const Display: React.FC<{ time: string; color?: string; label?: string; w?: number; size?: number }> = ({ time, color = C.amber, label, w = 380, size = 120 }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    <div style={{ width: w, padding: "22px 0", borderRadius: 26, background: "#05080F", border: `6px solid ${C.dim}`, textAlign: "center" }}>
      <span style={{ fontFamily: F.mono, fontSize: size, color, textShadow: `0 0 24px ${color}`, letterSpacing: 4 }}>{time}</span>
    </div>
    {label && <Text size={44} color={C.muted}>{label}</Text>}
  </div>
);

/** A scrolling sine wave; `hz` swings across the 800 px width, phase moving with time. */
const Wave: React.FC<{ hz: number; t: number; color?: string; w?: number; h?: number; speed?: number }> = ({ hz, t, color = C.mint, w = 820, h = 220, speed = 1 }) => {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 6) {
    const y = h / 2 - (h / 2 - 10) * Math.sin((x / w) * hz * 2 * Math.PI - t * 6 * speed);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke={C.dim} strokeWidth={3} />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSix = at.word("6", 1, 1.8);
  const mm = Math.round(tween(t, 0, tSix, 59, 54));
  return (
    <>
      <Riser to={tSix} volume={0.45} />
      <HookText y={260} size={96}>{"2018: oven clocks\nlost **6 minutes**"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.05, x: 540, y: 720 }]]}>
        <At x={CX} y={620}><Display time={`11:${mm}`} color={C.coral} label="your oven" /></At>
        <At x={CX} y={930}><Display time="12:00" color={C.mint} label="real time" w={320} size={96} /></At>
      </Camera>
      <Shake at={tSix}><At x={880} y={540}><Appear at={tSix - 0.1} from="slam"><Chip color={C.amber} size={56}>−6 min</Chip></Appear></At></Shake>
      <Sfx name="pack/clock" at={0} dur={1.5} volume={0.22} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tTouch = at.word("touched", 1, 0.5), tFine = at.word("fine", 1, 1.8), tSlow = at.word("slow", 1, 3.0);
  const rows: [string, string, number][] = [["Hand", "nobody touched them", tTouch], ["Clock", "the clocks were fine", tFine]];
  return (
    <>
      <Headline>Not the clocks</Headline>
      {rows.map(([icon, s, tt], i) => (
        <At key={s} x={CX} y={520 + i * 170}><Appear at={tt - 0.25} from="left">
          <div style={{ display: "flex", alignItems: "center", gap: 26, width: 700 }}>
            <Icon name={icon} size={90} color={C.mint} />
            <Text size={56} color={C.ink}>{s}</Text>
          </div>
        </Appear></At>
      ))}
      <Shake at={tSlow}><At x={CX} y={1010}><Appear at={tSlow - 0.6} from="slam">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Icon name="Zap" size={110} color={C.amber} glow />
          <Text size={72} color={C.amber}>the power was slow</Text>
        </div>
      </Appear></At></Shake>
    </>
  );
};

// ---------------------------------------------------------------- no quartz, counts power
const ContextBody: React.FC = () => {
  const at = useAt();
  const tQuartz = at.word("quartz", 1, 1.0), tCount = at.word("counting", 1, 3.4);
  return (
    <>
      <Headline>No quartz inside</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="pop"><Icon name="Microwave" size={260} color={C.ink} /></Appear></At>
      <At x={CX} y={820}><Appear at={tQuartz - 0.2} from="fade">
        <Text size={60} color={C.coral} style={{ textDecoration: "line-through" }}>quartz crystal</Text>
      </Appear></At>
      <At x={CX} y={980}><Appear at={tCount - 0.3} from="up">
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Icon name="Plug" size={90} color={C.mint} />
          <Text size={62} color={C.mint}>counts the power</Text>
        </div>
      </Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 50 swings = 1 second
const SwingBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t50 = at.word("50", 1, 1.8), tCount = at.word("count", 1, 3.6), tAdd = at.word("add", 1, 5.0);
  return (
    <>
      <Headline>50 swings = 1 second</Headline>
      <At x={CX} y={560}><Wave hz={5} t={t} /></At>
      <At x={CX} y={780}><Appear at={tCount - 0.3} from="pop">
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <Counter from={0} to={50} t0={tCount} t1={tAdd} size={110} color={C.mint} />
          <Text size={56} color={C.muted}>swings</Text>
        </div>
      </Appear></At>
      <Punch at={tAdd + 0.1}><At x={CX} y={960}><Appear at={tAdd - 0.1} from="slam"><Chip size={70}>+1 second</Chip></Appear></At></Punch>
      <At x={CX} y={400}><Appear at={t50 - 0.2} from="fade"><Text size={48} color={C.mint}>50 times a second</Text></Appear></At>
      <Sfx name="pack/ding-short" at={tAdd} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- every power station spins in step
const SpinBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tStep = at.word("step", 1, 3.0), tMore = at.word("more", 1, 4.2), tSlow = at.word("slow", 1, 6.4);
  // rotation angle: integrate speed (deg/s), slowing after "more"
  const slowK = tween(t, tMore, tSlow + 0.3, 1, 0.55);
  const ang = t < tMore ? t * 360 : tMore * 360 + (t - tMore) * 360 * (1 + slowK) / 2;
  return (
    <>
      <Headline>{t < tMore ? "Every power station, in step" : "Overload: all slow down"}</Headline>
      {[0, 1, 2].map((i) => (
        <At key={i} x={220 + i * 320} y={640}><Appear at={0.1 + i * 0.2} from="pop">
          <div style={{ transform: `rotate(${ang}deg)` }}><Icon name="Fan" size={220} color={t < tMore ? C.mint : C.amber} /></div>
        </Appear></At>
      ))}
      <At x={CX} y={900}><Appear at={tStep - 0.2} from="up"><Text size={60} color={C.ink}>all at 50</Text></Appear></At>
      <At x={CX} y={1040}><Appear at={tMore - 0.1} from="up"><Text size={56} color={C.coral}>use more than they make</Text></Appear></At>
      <Sfx name="pack/power-up" at={0.1} volume={0.2} />
      <Sfx name="pack/intermod" at={tMore} dur={2.0} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- 2018: 49.996
const ShortBody: React.FC = () => {
  const at = useAt();
  const tJan = at.word("January", 1, 0.8), tCorner = at.word("corner", 1, 2.4), tSag = at.word("sagged", 1, 6.4);
  const t499 = at.word("49.996", 1, tSag + 0.6);
  return (
    <>
      <Headline>January 2018</Headline>
      <At x={CX} y={480}><Appear at={tCorner - 0.2} from="pop">
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Icon name="MapPin" size={80} color={C.coral} />
          <Text size={54} color={C.ink}>Kosovo / Serbia area</Text>
        </div>
      </Appear></At>
      <At x={CX} y={590}><Appear at={tCorner + 1.2} from="fade"><Text size={46} color={C.muted}>used more than it made</Text></Appear></At>
      <Shake at={t499 + 0.4}><At x={CX} y={820}>
        <Counter from={50} to={49.996} t0={tSag - 0.2} t1={t499 + 0.4} decimals={3} size={150} color={C.amber} suffix="" />
      </At></Shake>
      <At x={CX} y={970}><Text size={50} color={C.muted}>swings a second</Text></At>
      <Sfx name="pack/wrong" at={t499 + 0.4} volume={0.25} />
      <Sfx name="pack/click-soft" at={tJan} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tSix = at.word("6", 1, 3.0);
  return (
    <>
      <Headline>4 thousandths → 6 minutes?</Headline>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.15, x: 540, y: 680 }]]}>
        <At x={CX} y={620}><Text size={190} color={C.amber} glow font={F.mono}>0.004</Text></At>
      </Camera>
      <At x={CX} y={900}><Appear at={tSix - 0.3} from="pop"><Text size={140} color={C.ink}>?</Text></Appear></At>
      <Sfx name="pack/hmm" at={tSix} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 7 s a day, 50 days, 346 s
const CountBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tLonger = at.word("longer", 1, 3.6), t7 = at.word("7", 1, 5.2);
  const tAdd = at.beat("add"), tDays = at.word("days", 1, tAdd + 2.4), t346 = at.word("346", 1, tAdd + 3.4), tSix = at.word("6", 1, tAdd + 5.4);
  return (
    <>
      <Headline>{t < tAdd ? "Each second takes longer" : "50 days of it"}</Headline>
      {t < tAdd ? (
        <>
          <At x={CX} y={520}><Wave hz={5} t={t} color={C.mint} h={170} /></At>
          <At x={CX} y={720}><Appear at={tLonger - 0.4} from="fade"><Wave hz={4.6} t={t} color={C.amber} h={170} speed={0.92} /></Appear></At>
          <Punch at={t7}><At x={CX} y={1000}><Appear at={t7 - 0.2} from="slam"><Chip color={C.coral} text={C.ink} size={70}>−7 seconds a day</Chip></Appear></At></Punch>
        </>
      ) : (
        <>
          <At x={CX} y={480}><Appear at={tAdd + 0.05} from="pop">
            <Counter from={0} to={50} t0={tAdd + 0.6} t1={t346} size={80} color={C.muted} prefix="day " sfx={false} />
          </Appear></At>
          <At x={CX} y={700}><Appear at={tAdd + 0.3} from="up">
            <Counter from={0} to={346} t0={tAdd + 0.6} t1={t346} size={170} color={C.amber} suffix=" s" />
          </Appear></At>
          <At x={CX} y={950}><Appear at={tSix - 0.4} from="slam"><Text size={90} color={C.ink}>≈ <span style={{ color: C.amber }}>6 minutes</span></Text></Appear></At>
        </>
      )}
      <Sfx name="pack/ding" at={t346} volume={0.3} />
      <Sfx name="pack/hit-low" at={t7} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- fix: 50.01, 20 days, April
const FixBody: React.FC = () => {
  const at = useAt();
  const t5001 = at.word("50.01", 1, 1.8), t20 = at.word("20", 1, 4.0), tApril = t20 + 0.9;
  return (
    <>
      <Headline>Give it back</Headline>
      <At x={CX} y={480}><Appear at={t5001 - 0.4} from="pop"><Chip color={C.mint} size={80}>50.01</Chip></Appear></At>
      <At x={CX} y={700}><Appear at={t5001 + 0.3} from="up">
        <Counter from={346} to={0} t0={t5001 + 0.5} t1={t20 + 0.5} size={120} color={C.amber} suffix=" s behind" />
      </Appear></At>
      <At x={CX} y={880}><Appear at={t20 - 0.3} from="up"><Text size={64} color={C.ink}>in 20 days</Text></Appear></At>
      <At x={CX} y={1050}><Appear at={tApril - 0.3} from="slam"><Display time="12:00" color={C.mint} w={300} size={80} /></Appear></At>
      <Sfx name="pack/rewind-tape" at={t5001 + 0.5} volume={0.25} />
      <Sfx name="pack/ding-short" at={tApril} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tCounted = at.word("counted", 1, 3.4);
  return (
    <>
      <Headline color={C.amber}>Nobody broke your clock</Headline>
      <At x={CX} y={560}><Display time="11:54" color={C.coral} /></At>
      <At x={CX} y={820}><Wave hz={5} t={t} h={150} w={700} /></At>
      <At x={CX} y={1040}><Appear at={tCounted - 0.3} from="up"><Text size={62} color={C.ink}>counted <span style={{ color: C.amber }}>50 times a second</span></Text></Appear></At>
      <Sfx name="pack/notify-idea" at={tCounted} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const t4999 = at.word("49.99", 1, 1.4), tDay = at.word("day", 1, 2.6), tHow = at.word("how", 1, 3.0);
  return (
    <>
      <At x={CX} y={470}><Appear at={t4999 - 0.3} from="pop"><Chip color={C.coral} text={C.ink} size={80}>49.99</Chip></Appear></At>
      <At x={CX} y={650}><Appear at={tDay - 0.3} from="up"><Text size={70} color={C.ink}>for 1 day</Text></Appear></At>
      <Shake at={tHow + 0.5}><At x={CX} y={880}><Appear at={tHow} from="slam"><Text size={140} color={C.amber} glow>? seconds</Text></Appear></At></Shake>
      <Sfx name="pack/hmm" at={tHow + 0.4} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="swing"><SwingBody /></Span>
    <Span from="spin"><SpinBody /></Span>
    <Span from="short"><ShortBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="count" to="add"><CountBody /></Span>
    <Span from="fix"><FixBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
