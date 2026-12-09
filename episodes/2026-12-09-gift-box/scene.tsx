// "Cube box or flat box: one needs a third less paper": wrapping sheets and surface area.
// versus hook -> both 8 L, paper only covers the outside -> flat 88 x 54 = 4,752 -> cube 80 x 40 = 3,200
// -> re-hook: where did the paper go? -> top + bottom 4,000 vs cube's 6 faces 2,400 -> squash: top grows, cube least outside
// -> payoff 3,200 vs 4,752, a third less of your roll -> CTA subscribe if you'd have grabbed the flat one
import React from "react";
import { Appear, At, C, Chip, Counter, F, Headline, HookText, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const PX = 7; // px per cm for paper sheets

/** A gift box drawn in a simple oblique view: front face w x h, depth d (all px), with a ribbon. */
const Box: React.FC<{ w: number; h: number; d: number; color?: string; glow?: boolean }> = ({ w, h, d, color = C.coral, glow }) => {
  const k = d * 0.5; // oblique offset
  const ribbon = C.amber;
  return (
    <div style={{ position: "relative", width: w + k, height: h + k, filter: glow ? `drop-shadow(0 0 18px ${C.amber})` : undefined }}>
      {/* top */}
      <div style={{ position: "absolute", left: 0, top: 0, width: w + k, height: k, clipPath: `polygon(${k}px 0, ${w + k}px 0, ${w}px ${k}px, 0 ${k}px)`, background: `color-mix(in srgb, ${color} 75%, white)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w + k, height: k, clipPath: `polygon(${k / 2 + w / 2 - 8}px 0, ${k / 2 + w / 2 + 8}px 0, ${k / 2 + w / 2 + 8 - k / 2}px ${k}px, ${k / 2 + w / 2 - 8 - k / 2}px ${k}px)`, background: ribbon }} />
      {/* side */}
      <div style={{ position: "absolute", left: w, top: 0, width: k, height: h + k, clipPath: `polygon(0 ${k}px, ${k}px 0, ${k}px ${h}px, 0 ${h + k}px)`, background: `color-mix(in srgb, ${color} 70%, black)` }} />
      {/* front */}
      <div style={{ position: "absolute", left: 0, top: k, width: w, height: h, background: color }} />
      <div style={{ position: "absolute", left: w / 2 - 8, top: k, width: 16, height: h, background: ribbon }} />
    </div>
  );
};

/** A paper sheet w x h cm, drawn to scale, with optional side labels. */
const Sheet: React.FC<{ w: number; h: number; color?: string; wl?: React.ReactNode; hl?: React.ReactNode; scale?: number; children?: React.ReactNode }> =
  ({ w, h, color = C.mint, wl, hl, scale = 1, children }) => (
    <div style={{ position: "relative", width: w * PX * scale, height: h * PX * scale }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 8, background: `repeating-linear-gradient(45deg, ${color}40 0 22px, ${color}22 22px 44px)`, border: `4px solid ${color}` }} />
      {wl && <div style={{ position: "absolute", left: 0, right: 0, top: -64, textAlign: "center", fontFamily: F.bold, fontSize: 46, color: C.ink }}>{wl}</div>}
      {hl && <div style={{ position: "absolute", top: 0, bottom: 0, left: -110, width: 96, display: "flex", alignItems: "center", justifyContent: "flex-end", fontFamily: F.bold, fontSize: 46, color: C.ink }}>{hl}</div>}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );

const FlatBox: React.FC<{ s?: number; glow?: boolean }> = ({ s = 1, glow }) => <Box w={250 * s} h={22 * s} d={200 * s} color={C.coral} glow={glow} />;
const CubeBox: React.FC<{ s?: number; glow?: boolean }> = ({ s = 1, glow }) => <Box w={130 * s} h={130 * s} d={130 * s} color={C.mint} glow={glow} />;

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={250} size={84}>{"Cube vs flat: **⅓ less paper**"}</HookText>
      <At x={300} y={540}><Appear at={0} from="left"><FlatBox s={1.2} /></Appear></At>
      <At x={790} y={520}><Appear at={0} from="right"><CubeBox s={1.25} /></Appear></At>
      <At x={300} y={800}><Appear at={0.15} from="up"><Sheet w={88} h={54} color={C.coral} scale={0.7}><Text size={50} color={C.ink}>4,752</Text></Sheet></Appear></At>
      <At x={790} y={780}><Appear at={0.3} from="up"><Sheet w={80} h={40} color={C.mint} scale={0.7}><Text size={50} color={C.ink}>3,200</Text></Sheet></Appear></At>
      <At x={CX} y={1010}><Appear at={0.4} from="fade"><Text size={46} color={C.muted}>cm² of paper, same gift</Text></Appear></At>
      <Sfx name="pack/paper-slide" at={0.15} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- same 8 L, paper covers the outside
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t8 = at.word("8", 1, 1.0), tSame = at.word("same", 3, 3.4), tOut = at.word("outside", 1, 5.4);
  const glow = useT() > tOut - 0.3;
  return (
    <>
      <Headline at={0.3}>Both hold 8 liters</Headline>
      <At x={300} y={600}><Appear at={0.05} from="left"><FlatBox s={1.2} glow={glow} /></Appear></At>
      <At x={790} y={570}><Appear at={0.05} from="right"><CubeBox s={1.25} glow={glow} /></Appear></At>
      <At x={300} y={790}><Appear at={t8 - 0.3} from="pop"><Chip color={C.ink} size={50}>8 L</Chip></Appear></At>
      <At x={790} y={790}><Appear at={t8 - 0.2} from="pop"><Chip color={C.ink} size={50}>8 L</Chip></Appear></At>
      <At x={CX} y={960}><Appear at={tSame - 0.3} out={tOut - 0.4} from="pop"><Text size={60} color={C.muted}>same paper?</Text></Appear></At>
      <At x={CX} y={980}><Appear at={tOut - 0.3} from="slam"><Chip color={C.amber} size={58}>paper covers the outside</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- flat box sheet
const FlatBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t50 = at.word("50", 1, 1.0), t88 = at.word("88", 1, 4.0), t54 = at.word("54", 1, 5.6), tArea = at.word("4,752", 1, 7.0);
  const w = tween(t, 0.4, t88, 8, 88), h = tween(t, t88, t54, 8, 54);
  return (
    <>
      <Headline>The flat box</Headline>
      <At x={CX} y={400}><Appear at={0.05} from="down"><FlatBox s={1.3} /></Appear></At>
      <At x={CX} y={530}><Appear at={t50 - 0.3} from="fade"><Text size={44} color={C.muted}>50 × 40 × 4 cm</Text></Appear></At>
      <At x={CX + 40} y={860}><Appear at={0.3} from="fade">
        <Sheet w={w} h={h} color={C.coral} wl={t > t88 - 0.2 ? "88 around" : ""} hl={t > t54 - 0.2 ? "54" : ""}>
          {t > tArea - 0.8 && <Counter from={0} to={4752} t0={tArea - 0.8} t1={tArea} size={90} color={C.ink} comma />}
        </Sheet></Appear></At>
      <Sfx name="pack/paper-slide" at={t88 - 0.6} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- cube sheet
const CubeBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t80 = at.word("80", 1, 2.4), t40 = at.word("40", 1, 3.8), tArea = at.word("3,200", 1, 5.0);
  const w = tween(t, 0.4, t80, 8, 80), h = tween(t, t80, t40, 8, 40);
  return (
    <>
      <Headline>The cube</Headline>
      <At x={CX} y={420}><Appear at={0.05} from="down"><CubeBox s={1.3} /></Appear></At>
      <At x={CX} y={600}><Appear at={0.4} from="fade"><Text size={44} color={C.muted}>20 × 20 × 20 cm</Text></Appear></At>
      <At x={CX + 40} y={900}><Appear at={0.3} from="fade">
        <Sheet w={w} h={h} color={C.mint} wl={t > t80 - 0.2 ? "80 around" : ""} hl={t > t40 - 0.2 ? "40" : ""}>
          {t > tArea - 0.8 && <Counter from={0} to={3200} t0={tArea - 0.8} t1={tArea} size={90} color={C.amber} comma />}
        </Sheet></Appear></At>
      <Sfx name="pack/paper-slide" at={t80 - 0.6} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook: where did it go?
const RehookBody: React.FC = () => {
  const at = useAt();
  const tThird = at.word("third", 1, 1.8), tGo = at.word("go", 1, 4.0);
  return (
    <>
      <Headline>Where did it go?</Headline>
      <At x={CX} y={700}>
        <div style={{ position: "relative", width: 88 * PX, height: 54 * PX }}>
          <div style={{ position: "absolute", left: 0, top: 0 }}><Sheet w={88} h={54} color={C.coral} /></div>
          <div style={{ position: "absolute", left: 0, bottom: 0 }}><Appear at={0.1} from="up"><Sheet w={80} h={40} color={C.mint} /></Appear></div>
        </div>
      </At>
      <Punch at={tThird}><At x={CX} y={1040}><Appear at={tThird - 0.3} from="slam"><Text size={80} color={C.amber}>−33%</Text></Appear></At></Punch>
      <At x={CX} y={420}><Appear at={tGo - 0.4} from="pop"><Text size={120} color={C.coral}>?</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- top + bottom vs 6 faces
const FacesBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTop = at.word("top", 1, 0.8), t4000 = at.word("4,000", 1, 3.4), t6 = at.word("6", 1, 4.6), t2400 = at.word("2,400", 1, 6.4);
  const bar = (v: number, t0: number, t1: number, col: string) => (
    <div style={{ width: tween(t, t0, t1, 0, v / 5), height: 80, borderRadius: 12, background: col }} />
  );
  return (
    <>
      <Headline>Top and bottom</Headline>
      <At x={CX} y={480}><Appear at={tTop - 0.3} from="pop"><div style={{ display: "flex", gap: 30 }}>
        {["top", "bottom"].map((s) => (
          <div key={s} style={{ width: 50 * 5.4, height: 40 * 5.4, borderRadius: 8, background: `${C.amber}55`, border: `4px solid ${C.amber}`,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.bold, fontSize: 44, color: C.ink }}><span>{s}</span><span style={{ fontSize: 60, color: C.amber }}>2,000</span></div>
        ))}</div></Appear></At>
      <At x={CX} y={780}><Appear at={t4000 - 0.6} from="fade"><div style={{ width: 820, display: "flex", flexDirection: "column", gap: 10 }}>
        <Text size={44} color={C.coral} style={{ textAlign: "left" }}>flat, just 2 faces: 4,000</Text>{bar(4000, t4000 - 0.6, t4000, C.coral)}</div></Appear></At>
      <At x={CX} y={1010}><Appear at={t6 - 0.3} from="fade"><div style={{ width: 820, display: "flex", flexDirection: "column", gap: 10 }}>
        <Text size={44} color={C.mint} style={{ textAlign: "left" }}>cube, all 6 faces: 2,400</Text>{bar(2400, t2400 - 0.6, t2400, C.mint)}</div></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- squash it
const SquashBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSq = at.word("flatter", 1, 1.0), tGrow = at.word("growing", 1, 3.6), tCube = at.word("cube", 1, 6.4);
  // height in cm goes 20 -> 4 while volume stays 8,000; then back to 20
  const hcm = t < tCube - 0.6 ? tween(t, tSq - 0.3, tGrow + 0.3, 20, 4) : tween(t, tCube - 0.6, tCube, 4, 20);
  const side = Math.sqrt(8000 / hcm);
  const top = Math.round(side * side);
  const s = 6.5;
  return (
    <>
      <Headline>Squash it flatter</Headline>
      <At x={CX - 30} y={580}><Box w={side * s} h={hcm * s} d={side * s} color={hcm > 15 ? C.mint : C.coral} /></At>
      <At x={CX} y={880}><Text size={50} color={C.muted}>inside: 8,000 cm³</Text></At>
      <Punch at={tGrow}><At x={CX} y={980}><Text size={64} color={top > 900 ? C.coral : C.amber}>top: {top.toLocaleString("en-US")} cm²</Text></At></Punch>
      <At x={CX} y={1090}><Appear at={tCube - 0.2} from="pop"><Chip color={C.mint} size={50}>least outside: the cube</Chip></Appear></At>
      <Sfx name="pack/paper-crumple" at={tSq - 0.3} volume={0.25} dur={1.2} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tChunky = at.word("chunky", 1, 2.4), tRoll = at.word("roll", 1, 4.4);
  return (
    <>
      <Headline>3,200 vs 4,752</Headline>
      <At x={300} y={520}><Appear at={0.05} from="left"><FlatBox s={0.8} /></Appear></At>
      <At x={790} y={500}><Appear at={0.05} from="right"><CubeBox s={0.85} glow /></Appear></At>
      <At x={300} y={780}><Appear at={0.2} from="up"><Sheet w={88} h={54} color={C.coral} scale={0.55}><Text size={48} color={C.ink}>4,752</Text></Sheet></Appear></At>
      <At x={790} y={760}><Appear at={0.35} from="up"><Sheet w={80} h={40} color={C.mint} scale={0.55}><Text size={48} color={C.ink}>3,200</Text></Sheet></Appear></At>
      <Shake at={tChunky}><At x={CX} y={1040}><Appear at={tRoll - 0.5} from="slam"><Chip color={C.amber} size={58}>⅓ less of your roll</Chip></Appear></At></Shake>
      <Sfx name="pack/correct" at={tRoll} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tFlat = at.word("flat", 1, 1.6);
  return (
    <>
      <Headline>Grab the flat one?</Headline>
      <At x={CX} y={640}><Appear at={0.1} from="up"><FlatBox s={1.2} /></Appear></At>
      <At x={CX} y={900}><Appear at={tFlat - 0.3} from="pop"><Text size={50} color={C.muted}>subscribe if you would have</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="flat"><FlatBody /></Span>
    <Span from="cube"><CubeBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="faces"><FacesBody /></Span>
    <Span from="squash"><SquashBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
