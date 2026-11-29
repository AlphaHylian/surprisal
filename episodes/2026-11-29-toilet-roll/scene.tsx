// "Why your toilet roll runs out faster than it looks": paper length goes with the ring's area (R² − r²).
// claim hook -> the roll is lying -> 12 cm roll, 4 cm tube -> side view, each wrap is a circle -> 38 cm vs 13 cm
// -> re-hook: how much in each half? -> paper = ring area -> 6² − 2² = 32 -> 4² − 2² = 12 -> 37.5% left -> CTA quarter thickness?
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const PX = 56;             // pixels per centimetre
const CX = 540, CY = 760;  // roll centre on the canvas
const TUBE = 2, FULL = 6;  // radii in cm

/** The roll seen from the side: paper ring from the tube out to `r` (cm), optional ghost of the full roll. */
const Roll: React.FC<{ r: number; ghost?: boolean; paper?: string; wraps?: boolean; hiOuter?: number; hiInner?: number; split?: number }> =
  ({ r, ghost = false, paper = C.ink, wraps = true, hiOuter = 0, hiInner = 0, split }) => {
    const S = FULL * PX + 20, size = S * 2;
    const rings: number[] = [];
    for (let k = TUBE + 0.25; k < r - 0.05; k += 0.25) rings.push(k);
    return (
      <div style={{ position: "absolute", left: CX - S, top: CY - S, width: size, height: size }}>
        <svg width={size} height={size} viewBox={`${-S} ${-S} ${size} ${size}`}>
          {ghost && <circle r={FULL * PX} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="18 14" />}
          <circle r={r * PX} fill={paper} />
          {split !== undefined && (
            <>
              <circle r={r * PX} fill={C.amber} opacity={split} />
              <circle r={4 * PX} fill={C.mint} opacity={split} />
            </>
          )}
          {wraps && rings.map((k) => <circle key={k} r={k * PX} fill="none" stroke="#0E172633" strokeWidth={2} />)}
          {hiOuter > 0 && <circle r={(r - 0.06) * PX} fill="none" stroke={C.amber} strokeWidth={14} pathLength={1} strokeDasharray={`${hiOuter} 1`} transform="rotate(-90)" />}
          {hiInner > 0 && <circle r={(TUBE + 0.08) * PX} fill="none" stroke={C.mint} strokeWidth={14} pathLength={1} strokeDasharray={`${hiInner} 1`} transform="rotate(-90)" />}
          <circle r={TUBE * PX} fill="#B98A55" />
          <circle r={TUBE * PX - 10} fill={C.bg} />
        </svg>
      </div>
    );
  };

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tUsed = at.word("used", 1, 2.2);
  return (
    <>
      <Riser to={tUsed} volume={0.45} />
      <HookText y={270} size={96}>{"Looks half gone.\n**62.5%** used."}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.06 }]]}>
        <Roll r={4} ghost />
        <At x={CX} y={CY}><Appear at={tUsed - 0.1} from="slam"><Chip color={C.coral} size={54}>37.5% left</Chip></Appear></At>
      </Camera>
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tLying = at.word("lying", 1, 2.6);
  return (
    <>
      <Headline>Not using more than usual</Headline>
      <Roll r={4} ghost />
      <At x={CX} y={CY}><Appear at={0.3} from="pop"><Chip color={C.panel} text={C.ink} size={54}>half left?</Chip></Appear></At>
      <Punch at={tLying}>
        <At x={CX} y={1110}><Appear at={tLying - 0.2} from="slam"><Text size={72} color={C.coral}>the roll is lying</Text></Appear></At>
      </Punch>
    </>
  );
};

// ---------------------------------------------------------------- context: 12 cm, 4 cm tube
const ContextBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t12 = at.word("12", 1, 0.8), t4 = at.word("4", 1, 2.6), tSide = at.word("each", 1, 4.6);
  const w = tween(t, t12 - 0.3, t12 + 0.3, 0, FULL * 2 * PX);
  return (
    <>
      <Headline>A full roll</Headline>
      <Roll r={FULL} />
      <div style={{ position: "absolute", left: CX - w / 2, top: CY - FULL * PX - 50, width: w, height: 8, background: C.amber, borderRadius: 4 }} />
      <At x={CX} y={CY - FULL * PX - 90}><Appear at={t12 - 0.1} from="pop"><Text size={60} color={C.amber}>12 cm</Text></Appear></At>
      <At x={CX} y={CY}><Appear at={t4 - 0.2} from="pop"><Text size={38} color={C.ink}>4 cm<br />tube</Text></Appear></At>
      <At x={CX} y={CY + 4 * PX}><Appear at={tSide - 0.3} from="up"><Chip color={C.mint} size={46}>4 cm of paper each side</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- side view: each wrap is a circle
const SideBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tCircle = at.word("circle", 1, 1.8), tAround = at.word("around", 1, 3.6);
  return (
    <>
      <Headline>Every wrap is a circle</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tCircle, { zoom: 1.08 }], [at.dur, { zoom: 1.0 }]]}>
        <Roll r={FULL} hiOuter={tween(t, tCircle - 0.2, tAround + 0.4, 0, 1)} />
      </Camera>
      <Sfx name="pack/pencil" at={tCircle - 0.2} volume={0.35} />
      <At x={CX} y={1135}><Appear at={tAround - 0.3} from="up"><Text size={52} color={C.amber}>length = distance around</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 38 vs 13
const WrapsBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t38 = at.word("38", 1, 1.2), t13 = at.word("13", 1, 3.4), tThree = at.word("three", 1, 4.6);
  const unroll = tween(t, tThree - 0.4, tThree + 0.4, 0, 1);
  const bar = (len: number, color: string, y: number, show: number, label: string) => (
    <div style={{ position: "absolute", left: 120, top: y, opacity: tween(t, show - 0.2, show, 0, 1) }}>
      <div style={{ width: len * 22, height: 46, background: color, borderRadius: 8 }} />
      <div style={{ fontFamily: F.bold, fontSize: 52, color, marginTop: 6 }}>{label}</div>
    </div>
  );
  return (
    <>
      <Headline>Outer vs inner wrap</Headline>
      <div style={{ opacity: 1 - unroll }}>
        <Roll r={FULL} hiOuter={tween(t, 0, t38, 0.0, 1)} hiInner={tween(t, t13 - 0.8, t13, 0, 1)} />
        <At x={CX} y={CY}><Appear at={t13 - 0.2} from="pop"><Text size={60} color={C.mint}>13 cm</Text></Appear></At>
        <At x={CX} y={CY - FULL * PX - 60}><Appear at={t38 - 0.2} from="pop"><Text size={64} color={C.amber}>38 cm</Text></Appear></At>
      </div>
      {bar(38, C.amber, 560, tThree, "outer: 38 cm")}
      {bar(13, C.mint, 760, tThree, "inner: 13 cm")}
      <At x={CX} y={1060}><Appear at={tThree - 0.1} from="slam"><Chip color={C.amber} size={64}>3× longer</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tHalf = at.word("half", 1, 3.6);
  return (
    <>
      <Headline color={C.amber}>How much in each half?</Headline>
      <Roll r={FULL} split={tween(t, tHalf - 0.6, tHalf, 0, 1)} wraps={false} />
      <At x={CX} y={CY - 5 * PX}><Appear at={tHalf - 0.2} from="pop"><Text size={90} color={C.bg}>?</Text></Appear></At>
      <At x={CX} y={CY - 3 * PX}><Appear at={tHalf + 0.1} from="pop"><Text size={80} color={C.bg}>?</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- paper = ring area
const AreaBody: React.FC = () => {
  const at = useAt();
  const tArea = at.word("area", 1, 3.0);
  return (
    <>
      <Headline>Same thickness every wrap</Headline>
      <Roll r={FULL} paper={C.amber} />
      <At x={CX} y={CY}><Appear at={tArea - 0.3} from="slam"><Chip color={C.ink} size={50}>paper = ring area</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 6² − 2² = 32
const SquaresBody: React.FC = () => {
  const at = useAt();
  const tSq = at.word("6", 1, 3.0), t2 = at.word("2", 1, 4.4), t32 = at.word("32", 1, 5.6);
  return (
    <>
      <Headline>Area goes with radius²</Headline>
      <Roll r={FULL} paper={C.amber} />
      <At x={CX} y={CY}><Appear at={tSq - 0.25} from="pop"><div style={{ display: "flex", gap: 14, fontFamily: F.mono, fontSize: 80, color: C.bg, background: C.ink, padding: "12px 26px", borderRadius: 16, whiteSpace: "nowrap" }}>
        <Appear at={tSq - 0.2} from="pop"><span>6²</span></Appear>
        <Appear at={t2 - 0.2} from="pop"><span>− 2²</span></Appear>
        <Appear at={t32 - 0.2} from="slam"><span style={{ color: "#B5651D" }}>= 32</span></Appear>
      </div></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 4² − 2² = 12
const HalfBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t4 = at.word("4", 1, 1.0), t12 = at.word("12", 1, 2.6);
  const r = tween(t, 0.1, t4 + 0.2, FULL, 4);
  return (
    <>
      <Headline>Half the thickness</Headline>
      <Roll r={r} ghost paper={C.amber} />
      <At x={CX} y={CY}><Appear at={t4 - 0.25} from="pop"><div style={{ display: "flex", gap: 14, fontFamily: F.mono, fontSize: 80, color: C.bg, background: C.ink, padding: "12px 26px", borderRadius: 16, whiteSpace: "nowrap" }}>
        <span>4² − 2²</span>
        <Appear at={t12 - 0.2} from="slam"><span style={{ color: C.coral }}>= 12</span></Appear>
      </div></Appear></At>
      <Sfx name="pack/paper-rip" at={0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t375 = at.word("37.5%", 1, 2.0), tOuter = at.word("outer", 1, 3.6);
  const fill = tween(t, 0.1, t375, 0, 12 / 32);
  return (
    <>
      <At x={CX} y={380}><Text size={110} color={C.ink}>12 <span style={{ color: C.muted, fontSize: 80 }}>of</span> 32</Text></At>
      <At x={CX} y={600}><div style={{ width: 860, height: 110, borderRadius: 20, background: C.panel, border: `4px solid ${C.dim}`, overflow: "hidden" }}>
        <div style={{ width: 860 * fill, height: "100%", background: C.amber }} /></div></At>
      <At x={CX} y={780}><Appear at={t375 - 0.3} from="slam"><Text size={120} color={C.amber} glow>37.5% left</Text></Appear></At>
      <At x={CX} y={1000}><Appear at={tOuter - 0.4} from="up"><Chip color={C.coral} size={54}>the long outer wraps went first</Chip></Appear></At>
      <Sfx name="pack/correct" at={t375} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tQ = at.word("quarter", 1, 1.6), tLeft = at.word("left", 1, 4.2);
  const r = tween(t, 0.1, tQ + 0.3, FULL, 3);
  return (
    <>
      <Headline>Your turn</Headline>
      <Roll r={r} ghost />
      <At x={CX} y={CY}><Appear at={tQ - 0.2} from="pop"><Chip color={C.mint} size={44}>¼ thickness</Chip></Appear></At>
      <At x={CX} y={1095}><Appear at={tLeft - 0.4} from="up"><Text size={64} color={C.amber}>how much paper is left?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="side"><SideBody /></Span>
    <Span from="wraps"><WrapsBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="area"><AreaBody /></Span>
    <Span from="squares"><SquaresBody /></Span>
    <Span from="half"><HalfBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
