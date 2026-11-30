// "Late for your flight? Don't sprint on the walkway": a burst of speed buys extra metres, and a metre is
// worth (1 / the speed you'd do there) seconds. versus hook -> rule out the belt -> 1.4 / +0.5 / 3 m/s for 20 s
// -> floor 60 m, saved 23 -> belt 70 m, saved 17 -> re-hook -> same 32 extra metres, /1.4 vs /1.9 -> rule
// -> tie your shoe on the belt -> payoff +6 s -> CTA subscribe.
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const LX0 = 90, LX1 = 990, LW = LX1 - LX0, LH = 150;

/** One corridor lane seen from above. `belt` draws moving chevrons. `runner` is 0..1 along the lane.
 *  `seg` highlights [a, b] (0..1) in amber, e.g. the extra metres. */
const Lane: React.FC<{ y: number; belt?: boolean; runner?: number; label?: string; seg?: [number, number]; segColor?: string; stopped?: boolean }> =
  ({ y, belt = false, runner, label, seg, segColor = C.amber, stopped = false }) => {
    const t = useT();
    const shift = belt ? (t * 60) % 80 : 0;
    const chevrons: number[] = [];
    if (belt) for (let x = -80; x < LW + 80; x += 80) chevrons.push(x + shift);
    return (
      <>
        <div style={{ position: "absolute", left: LX0, top: y - LH / 2, width: LW, height: LH, borderRadius: 24, overflow: "hidden",
          background: belt ? "#1E3B3A" : C.panel, border: `4px solid ${belt ? C.mint : C.dim}` }}>
          {chevrons.map((x) => (
            <div key={x} style={{ position: "absolute", left: x, top: LH / 2 - 34, fontFamily: F.bold, fontSize: 64, color: C.mint, opacity: 0.45 }}>›</div>
          ))}
          {seg && <div style={{ position: "absolute", left: seg[0] * LW, width: (seg[1] - seg[0]) * LW, top: 0, bottom: 0, background: segColor, opacity: 0.55 }} />}
        </div>
        {label && <div style={{ position: "absolute", left: LX0 + 10, top: y - LH / 2 - 62, fontFamily: F.bold, fontSize: 44, color: belt ? C.mint : C.ink }}>{label}</div>}
        {runner !== undefined && (
          <div style={{ position: "absolute", left: LX0 + runner * (LW - 110), top: y - 60, width: 110, height: 120, display: "flex", justifyContent: "center", alignItems: "center",
            transform: stopped ? "none" : `translateY(${Math.sin(t * 22) * 5}px)` }}>
            <Icon name={stopped ? "PersonStanding" : "Footprints"} size={100} color={C.amber} stroke={2.4} />
          </div>
        )}
      </>
    );
  };

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tFloor = at.word("floor", 1, 2.4);
  const r = tween(t, 0, at.dur + 0.5, 0.05, 0.6);
  return (
    <>
      <Riser to={tFloor} volume={0.45} />
      <HookText y={290} size={100}>{"Sprint on the **walkway**\nor on the **floor**?"}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.05 }]]}>
        <Lane y={680} belt runner={r} label="walkway" />
        <Lane y={960} runner={r * 0.8} label="floor" />
        <At x={540} y={820}><Appear at={tFloor - 0.15} from="slam"><Text size={64} color={C.amber}>one is 6 s faster</Text></Appear></At>
      </Camera>
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tFast = at.word("fast", 1, 1.6), tSlower = at.word("slower", 1, 2.8);
  return (
    <>
      <Headline>You'd pick the belt</Headline>
      <Lane y={700} belt runner={tween(t, 0, at.dur, 0.1, 0.8)} />
      <At x={540} y={900}><Appear at={tFast - 0.3} from="pop"><Chip color={C.mint} size={52}>already fast here</Chip></Appear></At>
      <Punch at={tSlower}>
        <At x={540} y={1060}><Appear at={tSlower - 0.2} from="slam"><Text size={78} color={C.coral}>the slower choice</Text></Appear></At>
      </Punch>
    </>
  );
};

// ---------------------------------------------------------------- context
const ContextBody: React.FC = () => {
  const at = useAt();
  const tWalk = at.word("1.4", 1, 0.8), tBelt = at.word("half", 1, 2.6), tSprint = at.word("sprint", 1, 3.8), t20 = at.word("20", 1, 6.0), t3 = at.word("3", 1, 4.4);
  return (
    <>
      <Headline>Your numbers</Headline>
      <At x={540} y={470}><Appear at={tWalk - 0.2} from="left"><Chip color={C.panel} text={C.ink} size={66}>walk: 1.4 m/s</Chip></Appear></At>
      <At x={540} y={670}><Appear at={tBelt - 0.2} from="right"><Chip color={C.mint} size={66}>belt: +0.5 m/s</Chip></Appear></At>
      <At x={540} y={870}><Appear at={Math.max(tSprint, t3 - 0.6) - 0.2} from="left"><Chip color={C.amber} size={66}>one sprint: 3 m/s</Chip></Appear></At>
      <At x={540} y={1040}><Appear at={t20 - 0.2} from="pop"><Text size={72} color={C.amber}>for 20 s</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- floor
const FloorBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t60 = at.word("60", 1, 2.0), t43 = at.word("43", 1, 3.8), t23 = at.word("23", 1, 5.2);
  return (
    <>
      <Headline>Sprint on the floor</Headline>
      <Lane y={560} runner={tween(t, 0.2, t60 + 0.2, 0, 1)} />
      <At x={540} y={760}><Counter from={0} to={60} t0={0.2} t1={t60 + 0.2} size={110} color={C.ink} suffix=" m" /></At>
      <At x={540} y={920}><Appear at={t43 - 0.25} from="up"><Text size={60} color={C.muted}>walking it: 43 s</Text></Appear></At>
      <At x={540} y={1040}><Appear at={t23 - 0.2} from="slam"><Chip color={C.amber} size={62}>saved 23 s</Chip></Appear></At>
      <Sfx name="pack/ding" at={t23} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- belt
const BeltBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t35 = at.word("3.5", 1, 1.8), t70 = at.word("70", 1, 2.8), t37 = at.word("37", 1, 4.6), t17 = at.word("17", 1, 6.0);
  return (
    <>
      <Headline>Sprint on the belt</Headline>
      <Lane y={500} belt runner={tween(t, 0.2, t70 + 0.4, 0, 1)} />
      <At x={540} y={660}><Appear at={t35 - 0.3} from="pop"><Text size={58} color={C.mint} font={F.mono}>3 + 0.5 = 3.5 m/s</Text></Appear></At>
      <At x={540} y={790}><Counter from={0} to={70} t0={0.3} t1={t70 + 0.3} size={100} color={C.ink} suffix=" m" /></At>
      <At x={540} y={930}><Appear at={t37 - 0.25} from="up"><Text size={56} color={C.muted}>walking it at 1.9: 37 s</Text></Appear></At>
      <At x={540} y={1040}><Appear at={t17 - 0.2} from="slam"><Chip color={C.coral} size={62}>saved only 17 s</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tLess = at.word("less", 1, 1.2), tWhere = at.word("Where", 1, 2.4);
  const bar = (label: string, val: string, w: number, color: string, y: number, show: number) => (
    <div style={{ position: "absolute", left: 130, top: y, opacity: tween(t, show - 0.2, show, 0, 1) }}>
      <div style={{ fontFamily: F.bold, fontSize: 44, color: C.muted, marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: w * tween(t, show - 0.2, show + 0.4, 0, 1), height: 64, background: color, borderRadius: 10 }} />
        <div style={{ fontFamily: F.bold, fontSize: 56, color }}>{val}</div>
      </div>
    </div>
  );
  return (
    <>
      <Headline color={C.amber}>More meters, less time?</Headline>
      {bar("floor: meters", "60", 480, C.ink, 420, 0.1)}
      {bar("belt: meters", "70", 560, C.mint, 570, 0.3)}
      {bar("floor: time back", "23 s", 552, C.amber, 760, tLess)}
      {bar("belt: time back", "17 s", 408, C.coral, 910, tLess + 0.2)}
      <At x={540} y={1110}><Appear at={tWhere - 0.2} from="pop" sfx="pack/suspense-sting" volume={0.35}><Text size={110} color={C.amber} glow>?</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- same 32 extra metres
const ExtraBody: React.FC = () => {
  const at = useAt();
  const t32 = at.word("32", 1, 1.8), tFloor = at.word("floor", 1, 3.6), t23 = at.word("23", 1, 5.0), tBelt = at.word("belt", 1, 6.4), t17 = at.word("17", 1, 8.4);
  return (
    <>
      <Headline>Same 32 extra meters</Headline>
      <Appear at={0.1} from="fade"><Lane y={520} label="floor" seg={[0.3, 0.83]} runner={0.84} /></Appear>
      <Appear at={0.3} from="fade"><Lane y={860} belt label="belt" seg={[0.3, 0.76]} runner={0.77} /></Appear>
      <At x={540} y={520}><Appear at={t32 - 0.2} from="pop"><Text size={60} color={C.bg}>+32 m</Text></Appear></At>
      <At x={540} y={860}><Appear at={t32} from="pop"><Text size={60} color={C.bg}>+32 m</Text></Appear></At>
      <At x={540} y={680}><Appear at={Math.max(tFloor, t23 - 1.2) - 0.2} from="up"><Text size={58} color={C.amber} font={F.mono}>32 ÷ 1.4 = 23 s</Text></Appear></At>
      <At x={540} y={1030}><Appear at={Math.max(tBelt, t17 - 1.2) - 0.2} from="up"><Text size={58} color={C.coral} font={F.mono}>32 ÷ 1.9 = 17 s</Text></Appear></At>
      <Sfx name="pack/ding" at={t23} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- the rule
const RuleBody: React.FC = () => {
  const at = useAt();
  const tSlow = at.word("slowest", 1, 2.0), tSpend = at.word("spend", 1, 3.2);
  return (
    <>
      <At x={540} y={420}><Appear at={0.05} from="pop"><Text size={84} color={C.ink}>A meter is worth most</Text></Appear></At>
      <At x={540} y={540}><Appear at={tSlow - 0.4} from="pop"><Text size={84} color={C.amber}>where you're slowest</Text></Appear></At>
      <At x={540} y={790}><Appear at={tSlow - 0.2} from="pop"><Icon name="Snail" size={240} color={C.amber} glow stroke={1.8} /></Appear></At>
      <At x={540} y={1060}><Appear at={tSpend - 0.2} from="up"><Chip color={C.mint} size={60}>spend your effort there</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- shoe
const ShoeBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tShoe = at.word("shoe", 1, 2.4), tBelt = at.word("belt", 1, 3.6), tCarry = at.word("carrying", 1, 5.0);
  const x = tween(t, 0, at.dur, 0.05, 0.75);
  return (
    <>
      <Headline>It works backwards too</Headline>
      <Lane y={650} belt runner={x} stopped={t > tShoe} />
      <At x={540} y={460}><Appear at={tShoe - 0.3} from="pop"><Chip color={C.panel} text={C.ink} size={56}>tie your shoe</Chip></Appear></At>
      <At x={540} y={880}><Appear at={tBelt - 0.2} from="slam"><Chip color={C.mint} size={64}>on the belt</Chip></Appear></At>
      <At x={540} y={1060}><Appear at={tCarry - 0.4} from="up"><Text size={60} color={C.amber}>it keeps carrying you</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tRest = at.word("rest", 1, 1.4), t6 = at.word("6", 1, 3.0);
  return (
    <>
      <At x={540} y={430}><Appear at={0.05} from="left"><Chip color={C.amber} size={76}>sprint: floor</Chip></Appear></At>
      <At x={540} y={620}><Appear at={tRest - 0.2} from="right"><Chip color={C.mint} size={76}>rest: belt</Chip></Appear></At>
      <Punch at={t6}>
        <At x={540} y={900}><Appear at={t6 - 0.25} from="slam"><Text size={200} color={C.amber} glow>+6 s</Text></Appear></At>
      </Punch>
      <Sfx name="pack/correct" at={t6} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  return (
    <>
      <Lane y={650} belt runner={tween(t, 0, at.dur, 0.2, 0.7)} label="walkway" />
      <At x={540} y={900}><Appear at={0.3} from="up"><Text size={54} color={C.muted}>would you have sprinted here?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="floor"><FloorBody /></Span>
    <Span from="belt"><BeltBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="extra"><ExtraBody /></Span>
    <Span from="rule"><RuleBody /></Span>
    <Span from="shoe"><ShoeBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
